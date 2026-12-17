import { checkSlotAvailability } from "@/lib/bookings/availability";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { jsonWithSession, requireAdminApi } from "@/lib/supabase/admin-api";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BookingRecord } from "@/lib/types/database";
import {
  BOOKING_TIME_SLOTS,
  INPUT_LIMITS,
  isValidUuid,
  sanitizeText,
} from "@/lib/validation";
import {
  enqueueWhatsAppNotification,
  getClinicSettings,
} from "@/lib/whatsapp/provider";
import { scheduleAppointmentReminders } from "@/lib/whatsapp/reminders";
import { buildAppointmentConfirmedMessage } from "@/lib/whatsapp/templates";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi(request, { checkCsrf: true });
  if (!auth.ok) return auth.response;

  const ip = getClientIp(request);
  const rate = checkRateLimit(`booking-confirm:${auth.user.id}:${ip}`, 20, 60_000);
  if (!rate.allowed) {
    return jsonWithSession(
      {
        success: false,
        message: "Too many confirmation requests. Please wait a moment.",
      },
      auth.refreshedSession,
      429
    );
  }

  try {
    const { id } = await context.params;
    if (!isValidUuid(id)) {
      return jsonWithSession(
        { success: false, message: "Invalid booking ID." },
        auth.refreshedSession,
        400
      );
    }

    let body: {
      admin_notes?: unknown;
      confirmed_date?: unknown;
      confirmed_time?: unknown;
      doctor_id?: unknown;
      doctor_name?: unknown;
      force_override?: unknown;
    } = {};
    try {
      const text = await request.text();
      if (text) {
        body = JSON.parse(text) as typeof body;
      }
    } catch {
      return jsonWithSession(
        { success: false, message: "Invalid JSON payload." },
        auth.refreshedSession,
        400
      );
    }

    const supabase = createServerSupabaseClient();

    const { data: existingBooking, error: fetchErr } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !existingBooking) {
      return jsonWithSession(
        { success: false, message: "Booking not found." },
        auth.refreshedSession,
        404
      );
    }

    const existing = existingBooking as BookingRecord;
    if (existing.status === "confirmed") {
      return jsonWithSession(
        {
          success: false,
          message: "This booking is already confirmed.",
        },
        auth.refreshedSession,
        409
      );
    }

    const targetDate =
      typeof body.confirmed_date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.confirmed_date.trim())
        ? body.confirmed_date.trim()
        : existing.preferred_date;

    const targetTime =
      typeof body.confirmed_time === "string" &&
      (BOOKING_TIME_SLOTS as readonly string[]).includes(body.confirmed_time.trim())
        ? body.confirmed_time.trim()
        : existing.preferred_time;

    const doctorId =
      typeof body.doctor_id === "string" && isValidUuid(body.doctor_id.trim())
        ? body.doctor_id.trim()
        : existing.doctor_id ?? null;

    let doctorName =
      typeof body.doctor_name === "string"
        ? sanitizeText(body.doctor_name, 100) || null
        : existing.doctor_name ?? null;

    if (doctorId && !doctorName) {
      const { data: docRow } = await supabase
        .from("doctors")
        .select("name")
        .eq("id", doctorId)
        .maybeSingle();
      if (docRow?.name) {
        doctorName = docRow.name;
      }
    }

    // Server-side slot conflict detection
    const availability = await checkSlotAvailability(supabase, {
      date: targetDate,
      time: targetTime,
      doctorId,
      excludeBookingId: id,
    });

    if (availability.hasConflict) {
      return jsonWithSession(
        {
          success: false,
          conflict: true,
          message: `Slot conflict detected: ${targetDate} (${targetTime}) already has ${availability.confirmedCount} confirmed appointment(s) (capacity: ${availability.capacity}). Please choose an available slot or reschedule the conflicting appointment.`,
          conflictingBookings: availability.conflictingBookings,
          availableSlots: availability.availableSlots,
        },
        auth.refreshedSession,
        409
      );
    }

    const adminIdentity = auth.user.email || auth.user.id;
    const nowIso = new Date().toISOString();

    const bookingUpdates: Record<string, string | null> = {
      status: "confirmed",
      confirmed_at: nowIso,
      confirmed_by: adminIdentity,
      confirmed_date: targetDate,
      confirmed_time: targetTime,
      doctor_id: doctorId,
      doctor_name: doctorName,
      updated_at: nowIso,
    };

    if (body.admin_notes !== undefined) {
      const adminNotes =
        body.admin_notes === null
          ? ""
          : sanitizeText(body.admin_notes, INPUT_LIMITS.notesMax);
      bookingUpdates.admin_notes = adminNotes || null;
    }

    const { data: confirmedBooking, error: confirmErr } = await supabase
      .from("bookings")
      .update(bookingUpdates)
      .eq("id", id)
      .select("*")
      .single();

    if (confirmErr || !confirmedBooking) {
      console.error("[Admin Booking Confirm Error]", confirmErr);
      return jsonWithSession(
        { success: false, message: "Booking could not be confirmed." },
        auth.refreshedSession,
        500
      );
    }

    const slotChanged =
      targetDate !== existing.preferred_date ||
      targetTime !== existing.preferred_time;

    await supabase.from("booking_history").insert({
      booking_id: id,
      action: "confirmed",
      previous_status: existing.status,
      new_status: "confirmed",
      previous_date: existing.preferred_date,
      previous_time: existing.preferred_time,
      new_date: targetDate,
      new_time: targetTime,
      previous_doctor: existing.doctor_name ?? null,
      new_doctor: doctorName,
      reason: slotChanged
        ? "Confirmed with adjusted slot by admin"
        : "Confirmed as requested by admin",
      changed_by: adminIdentity,
    });

    // Queue WhatsApp confirmation if patient opted in (or has a phone number with whatsapp_consent)
    const recipientPhone = existing.whatsapp_number || existing.phone;
    const canSendWhatsApp = Boolean(existing.whatsapp_consent && recipientPhone);

    if (canSendWhatsApp && recipientPhone) {
      try {
        const settings = await getClinicSettings(supabase);
        const msgBody = buildAppointmentConfirmedMessage({
          patientName: existing.full_name,
          clinicName: settings.clinic_name,
          confirmedDate: targetDate,
          confirmedTime: targetTime,
          doctorName,
          arrivalMinutesBefore: settings.arrival_minutes_before,
          slotChangedFromRequested: slotChanged,
          requestedDate: existing.preferred_date,
          requestedTime: existing.preferred_time,
        });

        await enqueueWhatsAppNotification(supabase, {
          eventType: "APPOINTMENT_CONFIRMED",
          idempotencyKey: `confirmed:${id}:${targetDate}:${targetTime}`,
          bookingId: id,
          leadId: existing.lead_id,
          recipientPhone,
          recipientName: existing.full_name,
          messageBody: msgBody,
          sentBy: "admin",
          supersedePreviousForBooking: true,
          dbProvider: settings.whatsapp_provider,
        });

        await scheduleAppointmentReminders(supabase, {
          bookingId: id,
          leadId: existing.lead_id,
          patientName: existing.full_name,
          recipientPhone,
          appointmentDate: targetDate,
          appointmentTime: targetTime,
          doctorName,
          settings,
        });
      } catch (waErr) {
        console.error("[Admin Booking Confirm] WhatsApp queue error:", waErr);
      }
    }

    const { data: latestBooking } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", id)
      .single();

    return jsonWithSession(
      {
        success: true,
        data: latestBooking ?? confirmedBooking,
      },
      auth.refreshedSession
    );
  } catch (error) {
    console.error("[Admin Booking Confirm Exception]", error);
    return jsonWithSession(
      { success: false, message: "Unable to confirm booking." },
      auth.refreshedSession,
      500
    );
  }
}
