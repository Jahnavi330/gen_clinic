import crypto from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { toWhatsAppDigits } from "@/lib/validation";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000;

export function generateBookingVerificationCode(): string {
  return `GC-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;
}

export function getVerificationExpiryIso(now = new Date()): string {
  return new Date(now.getTime() + VERIFICATION_TTL_MS).toISOString();
}

export function extractVerificationCode(text: string): string | null {
  const match = text.match(/^\s*CONFIRM\s+(GC-[A-F0-9]{8})\s*$/i);
  return match ? match[1].toUpperCase() : null;
}

export function getClinicWhatsAppPhone(override?: string): string | null {
  const raw = (override ?? process.env.WHATSAPP_CLINIC_PHONE)?.trim() ?? "";
  if (!raw) return null;
  const digits = toWhatsAppDigits(raw);
  return /^\d{10,15}$/.test(digits) ? digits : null;
}

export function buildWhatsAppVerificationLink(params: {
  clinicPhone: string;
  verificationCode: string;
}): string | null {
  const clinicDigits = toWhatsAppDigits(params.clinicPhone);
  if (!/^\d{10,15}$/.test(clinicDigits)) {
    return null;
  }
  const text = encodeURIComponent(`CONFIRM ${params.verificationCode}`);
  return `https://wa.me/${clinicDigits}?text=${text}`;
}

export type ConsentVerificationResult =
  | { matched: false }
  | {
      matched: true;
      verified: true;
      bookingId: string;
      leadId: string | null;
      patientName: string;
      bookingStatus: string;
      preferredDate: string;
      preferredTime: string;
      confirmedDate: string | null;
      confirmedTime: string | null;
      doctorName: string | null;
      senderDigits: string;
    }
  | {
      matched: true;
      verified: false;
      expired?: boolean;
      replay?: boolean;
      senderMismatch?: boolean;
      dbError?: boolean;
      reason: string;
    };

export async function verifyPatientWhatsAppConsent(
  supabase: SupabaseClient,
  params: {
    senderPhone: string;
    messageText: string;
    now?: Date;
  }
): Promise<ConsentVerificationResult> {
  const code = extractVerificationCode(params.messageText);
  if (!code) {
    return { matched: false };
  }

  const senderDigits = toWhatsAppDigits(params.senderPhone);
  if (!/^\d{10,15}$/.test(senderDigits)) {
    return {
      matched: true,
      verified: false,
      senderMismatch: true,
      reason: "Invalid sender phone number.",
    };
  }

  const { data: booking, error: fetchErr } = await supabase
    .from("bookings")
    .select(
      "id, lead_id, full_name, phone, whatsapp_number, whatsapp_consent, whatsapp_verification_code, whatsapp_verification_expires_at, whatsapp_verified_at, status, preferred_date, preferred_time, confirmed_date, confirmed_time, doctor_name"
    )
    .eq("whatsapp_verification_code", code)
    .maybeSingle();

  if (fetchErr) {
    return {
      matched: true,
      verified: false,
      dbError: true,
      reason: "Database error while looking up booking verification reference.",
    };
  }

  if (!booking) {
    return {
      matched: true,
      verified: false,
      reason: "Invalid booking verification reference.",
    };
  }

  if (booking.status === "cancelled") {
    return {
      matched: true,
      verified: false,
      reason: "Cannot verify WhatsApp consent for a cancelled booking.",
    };
  }

  if (booking.whatsapp_verified_at) {
    return {
      matched: true,
      verified: false,
      replay: true,
      reason: "This booking verification reference has already been used.",
    };
  }

  const now = params.now ?? new Date();
  if (!booking.whatsapp_verification_expires_at) {
    return {
      matched: true,
      verified: false,
      expired: true,
      reason: "Booking verification reference is missing an expiry timestamp.",
    };
  }

  const expiresAt = new Date(booking.whatsapp_verification_expires_at as string);
  if (Number.isNaN(expiresAt.getTime()) || expiresAt.getTime() <= now.getTime()) {
    return {
      matched: true,
      verified: false,
      expired: true,
      reason: "This booking verification reference has expired.",
    };
  }

  const expectedDigits = [
    toWhatsAppDigits((booking.whatsapp_number as string) || ""),
    toWhatsAppDigits((booking.phone as string) || ""),
  ].filter(Boolean);

  if (!expectedDigits.includes(senderDigits)) {
    return {
      matched: true,
      verified: false,
      senderMismatch: true,
      reason: "Incoming WhatsApp number does not match the booking phone number.",
    };
  }

  const nowIso = now.toISOString();
  // Atomic conditional update: only succeeds if not yet verified, not cancelled, and code matches
  const { data: updatedRows, error: updateErr } = await supabase
    .from("bookings")
    .update({
      whatsapp_consent: true,
      whatsapp_verified_at: nowIso,
      whatsapp_verified_phone: senderDigits,
      whatsapp_number: senderDigits,
    })
    .eq("id", booking.id)
    .eq("whatsapp_verification_code", code)
    .is("whatsapp_verified_at", null)
    .neq("status", "cancelled")
    .select("id");

  if (updateErr) {
    return {
      matched: true,
      verified: false,
      dbError: true,
      reason: "Database error while saving WhatsApp consent verification.",
    };
  }

  if (!Array.isArray(updatedRows) || updatedRows.length !== 1) {
    return {
      matched: true,
      verified: false,
      replay: true,
      reason: "This booking verification reference has already been used or is no longer eligible.",
    };
  }

  // Preserve existing opt-out state: do not reset opted_out if patient previously opted out
  const { data: existingConvo, error: convoFetchErr } = await supabase
    .from("whatsapp_conversations")
    .select("opted_out")
    .eq("phone_key", senderDigits)
    .maybeSingle();

  if (convoFetchErr) {
    return {
      matched: true,
      verified: false,
      dbError: true,
      reason: "Database error while checking conversation opt-out state.",
    };
  }

  const { error: convoUpsertErr } = await supabase.from("whatsapp_conversations").upsert(
    {
      phone_key: senderDigits,
      patient_phone: senderDigits,
      patient_name: (booking.full_name as string) ?? null,
      booking_id: booking.id as string,
      opted_out: Boolean(existingConvo?.opted_out),
      last_message_at: nowIso,
    },
    { onConflict: "phone_key" }
  );

  if (convoUpsertErr) {
    return {
      matched: true,
      verified: false,
      dbError: true,
      reason: "Database error while updating conversation state.",
    };
  }

  return {
    matched: true,
    verified: true,
    bookingId: booking.id as string,
    leadId: (booking.lead_id as string) ?? null,
    patientName: (booking.full_name as string) || "Patient",
    bookingStatus: (booking.status as string) || "pending",
    preferredDate: (booking.preferred_date as string) || "",
    preferredTime: (booking.preferred_time as string) || "",
    confirmedDate: (booking.confirmed_date as string) ?? null,
    confirmedTime: (booking.confirmed_time as string) ?? null,
    doctorName: (booking.doctor_name as string) ?? null,
    senderDigits,
  };
}
