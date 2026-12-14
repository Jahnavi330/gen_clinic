import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { jsonWithSession, requireAdminApi } from "@/lib/supabase/admin-api";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import type { BookingRecord } from "@/lib/types/database";
import { INPUT_LIMITS, isValidUuid, sanitizeText } from "@/lib/validation";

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

    let body: { admin_notes?: unknown } = {};
    try {
      const text = await request.text();
      if (text) {
        body = JSON.parse(text) as { admin_notes?: unknown };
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

    const adminIdentity = auth.user.email || auth.user.id;
    const nowIso = new Date().toISOString();

    const bookingUpdates: Record<string, string | null> = {
      status: "confirmed",
      confirmed_at: nowIso,
      confirmed_by: adminIdentity,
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

    return jsonWithSession(
      {
        success: true,
        data: confirmedBooking,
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
