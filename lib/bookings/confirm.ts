import type { SupabaseClient } from "@supabase/supabase-js";
import { checkSlotAvailability } from "@/lib/bookings/availability";
import type { BookingRecord, WhatsAppMessageStatus } from "@/lib/types/database";
import { toWhatsAppDigits } from "@/lib/validation";
import {
  enqueueWhatsAppNotification,
  getClinicSettings,
} from "@/lib/whatsapp/provider";
import { scheduleAppointmentReminders } from "@/lib/whatsapp/reminders";
import {
  buildAppointmentConfirmedMessage,
  buildMinimalAppointmentConfirmedMessage,
} from "@/lib/whatsapp/templates";

export interface ConfirmBookingInput {
  existing: BookingRecord;
  targetDate: string;
  targetTime: string;
  doctorId: string | null;
  doctorName: string | null;
  adminIdentity: string;
  adminNotes?: string | null;
}

export type ConfirmBookingResult =
  | {
      ok: true;
      data: BookingRecord;
      whatsappStatus: WhatsAppMessageStatus | "not_sent";
    }
  | {
      ok: false;
      status: number;
      message: string;
      conflict?: boolean;
      conflictingBookings?: unknown[];
      availableSlots?: string[];
    };

/**
 * Confirms a booking, checks slot availability, records booking history,
 * and enqueues the APPOINTMENT_CONFIRMED WhatsApp notification + reminders
 * when patient WhatsApp consent is present.
 */
export async function confirmBookingAndNotify(
  supabase: SupabaseClient,
  input: ConfirmBookingInput
): Promise<ConfirmBookingResult> {
  const { existing, targetDate, targetTime, doctorId, adminIdentity } = input;
  let doctorName = input.doctorName;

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

  const availability = await checkSlotAvailability(supabase, {
    date: targetDate,
    time: targetTime,
    doctorId,
    excludeBookingId: existing.id,
  });

  if (availability.hasConflict) {
    return {
      ok: false,
      status: 409,
      conflict: true,
      message: `Slot conflict detected: ${targetDate} (${targetTime}) already has ${availability.confirmedCount} confirmed appointment(s) (capacity: ${availability.capacity}). Please choose an available slot or reschedule the conflicting appointment.`,
      conflictingBookings: availability.conflictingBookings,
      availableSlots: availability.availableSlots,
    };
  }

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

  if (input.adminNotes !== undefined) {
    bookingUpdates.admin_notes = input.adminNotes || null;
  }

  const transitionedToConfirmed = existing.status !== "confirmed";
  const updateQuery = supabase
    .from("bookings")
    .update(bookingUpdates)
    .eq("id", existing.id);

  const { data: confirmedBooking, error: confirmErr } = await (
    transitionedToConfirmed ? updateQuery.neq("status", "confirmed") : updateQuery
  )
    .select("*")
    .maybeSingle();

  if (confirmErr || !confirmedBooking) {
    if (transitionedToConfirmed && !confirmErr && !confirmedBooking) {
      return {
        ok: false,
        status: 409,
        message: "Booking was already confirmed.",
      };
    }
    console.error("[Booking Confirm Error]", confirmErr);
    return {
      ok: false,
      status: 500,
      message: "Booking could not be confirmed.",
    };
  }

  const slotChanged =
    targetDate !== existing.preferred_date ||
    targetTime !== existing.preferred_time;

  await supabase.from("booking_history").insert({
    booking_id: existing.id,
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

  let whatsappStatus: WhatsAppMessageStatus | "not_sent" = "not_sent";
  const recipientPhone = existing.whatsapp_number || existing.phone;
  const canSendWhatsApp = Boolean(
    transitionedToConfirmed && existing.whatsapp_consent && recipientPhone
  );

  if (canSendWhatsApp && recipientPhone) {
    try {
      const settings = await getClinicSettings(supabase);
      const normalizedRecipient = toWhatsAppDigits(recipientPhone);
      const verifiedDigits = toWhatsAppDigits(existing.whatsapp_verified_phone || "");
      const hasValidVerifiedAt = Boolean(
        existing.whatsapp_verified_at &&
          !Number.isNaN(new Date(existing.whatsapp_verified_at).getTime())
      );
      const isVerifiedRecipient = Boolean(
        hasValidVerifiedAt && verifiedDigits && verifiedDigits === normalizedRecipient
      );
      const msgBody = isVerifiedRecipient
        ? buildAppointmentConfirmedMessage({
            patientName: existing.full_name,
            clinicName: settings.clinic_name,
            confirmedDate: targetDate,
            confirmedTime: targetTime,
            doctorName,
            arrivalMinutesBefore: settings.arrival_minutes_before,
            slotChangedFromRequested: slotChanged,
            requestedDate: existing.preferred_date,
            requestedTime: existing.preferred_time,
          })
        : buildMinimalAppointmentConfirmedMessage({
            clinicName: settings.clinic_name,
          });

      const waRes = await enqueueWhatsAppNotification(supabase, {
        eventType: "APPOINTMENT_CONFIRMED",
        idempotencyKey: `confirmed:${existing.id}:${targetDate}:${targetTime}`,
        bookingId: existing.id,
        leadId: existing.lead_id,
        recipientPhone,
        recipientName: isVerifiedRecipient ? existing.full_name : null,
        messageBody: msgBody,
        sentBy: "admin",
        supersedePreviousForBooking: true,
        dbProvider: settings.whatsapp_provider,
      });
      whatsappStatus = waRes.status;

      if (isVerifiedRecipient) {
        await scheduleAppointmentReminders(supabase, {
          bookingId: existing.id,
          leadId: existing.lead_id,
          patientName: existing.full_name,
          recipientPhone,
          appointmentDate: targetDate,
          appointmentTime: targetTime,
          doctorName,
          settings,
        });
      }
    } catch (waErr) {
      console.error("[Booking Confirm] WhatsApp queue error:", waErr);
    }
  }

  const { data: latestBooking } = await supabase
    .from("bookings")
    .select("*")
    .eq("id", existing.id)
    .single();

  return {
    ok: true,
    data: (latestBooking ?? confirmedBooking) as BookingRecord,
    whatsappStatus,
  };
}
