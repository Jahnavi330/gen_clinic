import type { SupabaseClient } from "@supabase/supabase-js";
import { checkRateLimit } from "@/lib/rate-limit";
import type {
  ActiveWhatsAppProvider,
  AppointmentEventType,
  ClinicSettingsRecord,
  NotificationJobRecord,
  WhatsAppMessageStatus,
} from "@/lib/types/database";
import { normalizeIndianPhone, toWhatsAppDigits } from "@/lib/validation";
import { buildMinimalAppointmentConfirmedMessage } from "@/lib/whatsapp/templates";

export type WhatsAppRecipientMode = "test" | "production";

export async function getClinicSettings(
  supabase: SupabaseClient
): Promise<ClinicSettingsRecord> {
  const { data } = await supabase
    .from("clinic_settings")
    .select("*")
    .eq("id", "default")
    .maybeSingle();

  if (data) {
    return data as ClinicSettingsRecord;
  }

  return {
    id: "default",
    clinic_name: "GenClinic Dental & Aesthetic Clinic",
    timezone: "Asia/Kolkata",
    arrival_minutes_before: 10,
    slot_duration_minutes: 60,
    default_slot_capacity: 1,
    whatsapp_provider: "mock",
    whatsapp_ai_enabled: true,
    whatsapp_reminders_enabled: false,
    reminder_24h_enabled: true,
    reminder_1h_enabled: true,
    updated_at: new Date().toISOString(),
  };
}

export function isWhatsAppLiveEnabled(): boolean {
  return (
    process.env.WHATSAPP_LIVE_ENABLED?.trim().toLowerCase() === "true" ||
    process.env.WHATSAPP_MODE?.trim().toLowerCase() === "live"
  );
}

export function resolveActiveWhatsAppProvider(
  dbProvider?: ActiveWhatsAppProvider | null
): ActiveWhatsAppProvider {
  const envProvider = process.env.WHATSAPP_PROVIDER?.trim().toLowerCase();
  const liveEnabled = isWhatsAppLiveEnabled();

  const candidate = (envProvider || dbProvider || "mock") as ActiveWhatsAppProvider;

  if (!liveEnabled && candidate !== "mock") {
    return "mock";
  }
  if (candidate === "whatsmeow" || candidate === "meta") {
    return candidate;
  }
  return "mock";
}

function isValidPhoneDigits(digits: string): boolean {
  return /^\d{10,15}$/.test(digits);
}

export function parseWhatsAppTestAllowlist(rawAllowlist?: string): string[] {
  const source = (rawAllowlist ?? process.env.WHATSAPP_TEST_ALLOWLIST)?.trim() ?? "";
  if (!source) {
    return [];
  }

  const unique = new Set<string>();
  for (const item of source.split(",")) {
    const trimmed = item.trim();
    if (!trimmed) continue;
    const digits = toWhatsAppDigits(trimmed);
    if (isValidPhoneDigits(digits)) {
      unique.add(digits);
    }
  }
  return Array.from(unique);
}

export function isRecipientAllowedForLiveSend(
  phone: string,
  rawAllowlistOverride?: string
): {
  allowed: boolean;
  reason?: string;
} {
  const digits = toWhatsAppDigits(phone);
  if (!isValidPhoneDigits(digits)) {
    return {
      allowed: false,
      reason: "Invalid recipient phone number for live WhatsApp send.",
    };
  }

  const rawAllowlist = (rawAllowlistOverride ?? process.env.WHATSAPP_TEST_ALLOWLIST)?.trim();
  if (!rawAllowlist) {
    return {
      allowed: false,
      reason: "WHATSAPP_TEST_ALLOWLIST is missing or empty; blocking live send during restricted testing.",
    };
  }

  const allowedDigits = parseWhatsAppTestAllowlist(rawAllowlist);
  if (allowedDigits.length === 0) {
    return {
      allowed: false,
      reason: "WHATSAPP_TEST_ALLOWLIST contains no valid phone numbers; blocking live send during restricted testing.",
    };
  }

  if (allowedDigits.includes(digits)) {
    return { allowed: true };
  }
  return {
    allowed: false,
    reason: `Recipient ${maskPhoneForAudit(digits)} is not in WHATSAPP_TEST_ALLOWLIST.`,
  };
}

export function getWhatsAppRecipientMode(rawOverride?: string): WhatsAppRecipientMode {
  const raw = (rawOverride ?? process.env.WHATSAPP_RECIPIENT_MODE)?.trim().toLowerCase();
  if (raw === "production") {
    return "production";
  }
  return "test";
}

export function maskPhoneForAudit(phone: string): string {
  const digits = toWhatsAppDigits(phone);
  if (digits.length <= 4) {
    return "****";
  }
  return `${digits.slice(0, 2)}******${digits.slice(-4)}`;
}

export function sanitizeAuditReason(reason?: string | null): string | null {
  if (!reason) return null;
  return reason.replace(/\+?\d[\d\s()-]{8,16}\d/g, (match) => {
    const digits = toWhatsAppDigits(match);
    if (digits.length >= 10 && digits.length <= 15) {
      return maskPhoneForAudit(digits);
    }
    return match;
  });
}

export function logWhatsAppAudit(event: {
  action: string;
  mode: WhatsAppRecipientMode;
  eventType?: string;
  recipientPhone?: string;
  bookingId?: string | null;
  status: string;
  reason?: string;
}): void {
  console.info(
    "[WhatsApp Audit]",
    JSON.stringify({
      ts: new Date().toISOString(),
      action: event.action,
      mode: event.mode,
      eventType: event.eventType ?? null,
      recipientMasked: event.recipientPhone ? maskPhoneForAudit(event.recipientPhone) : null,
      bookingId: event.bookingId ?? null,
      status: event.status,
      reason: sanitizeAuditReason(event.reason),
    })
  );
}

export async function findAuthorizedConsentedBookingForPhone(
  supabase: SupabaseClient,
  phone: string,
  bookingId?: string | null
): Promise<{
  authorized: boolean;
  bookingId: string | null;
  status: string | null;
  reason?: string;
}> {
  const digits = toWhatsAppDigits(phone);
  if (!isValidPhoneDigits(digits)) {
    return {
      authorized: false,
      bookingId: null,
      status: null,
      reason: "Invalid recipient phone number.",
    };
  }

  if (bookingId) {
    const { data: bookingRow, error: bookingErr } = await supabase
      .from("bookings")
      .select("id, phone, whatsapp_number, whatsapp_consent, whatsapp_verified_at, whatsapp_verified_phone, status")
      .eq("id", bookingId)
      .maybeSingle();

    if (bookingErr || !bookingRow) {
      return {
        authorized: false,
        bookingId: null,
        status: null,
        reason: bookingErr ? "Database error while verifying booking." : "Referenced booking was not found.",
      };
    }

    if (!bookingRow.whatsapp_consent) {
      return {
        authorized: false,
        bookingId: bookingRow.id as string,
        status: (bookingRow.status as string) ?? null,
        reason: "Patient has not consented to WhatsApp notifications for this booking.",
      };
    }

    const verifiedDigits = toWhatsAppDigits((bookingRow.whatsapp_verified_phone as string) || "");
    const hasValidVerifiedAt = Boolean(
      bookingRow.whatsapp_verified_at &&
        !Number.isNaN(new Date(bookingRow.whatsapp_verified_at as string).getTime())
    );
    const isVerified = Boolean(hasValidVerifiedAt && verifiedDigits && verifiedDigits === digits);

    if (!isVerified) {
      if (bookingRow.status !== "confirmed") {
        return {
          authorized: false,
          bookingId: bookingRow.id as string,
          status: (bookingRow.status as string) ?? null,
          reason: "Unverified recipients can only receive confirmation for a confirmed booking.",
        };
      }
      const consentedDigits = toWhatsAppDigits(
        (bookingRow.whatsapp_number as string) || (bookingRow.phone as string) || ""
      );
      if (!consentedDigits || consentedDigits !== digits) {
        return {
          authorized: false,
          bookingId: bookingRow.id as string,
          status: (bookingRow.status as string) ?? null,
          reason: "Destination phone does not match the consented WhatsApp number on this booking.",
        };
      }
      return {
        authorized: true,
        bookingId: bookingRow.id as string,
        status: (bookingRow.status as string) ?? null,
        reason: "unverified_consented",
      };
    }

    return {
      authorized: true,
      bookingId: bookingRow.id as string,
      status: (bookingRow.status as string) ?? null,
    };
  }

  const normalized = normalizeIndianPhone(digits);
  const { data: candidates, error: candidatesErr } = await supabase
    .from("bookings")
    .select("id, phone, whatsapp_number, whatsapp_consent, whatsapp_verified_at, whatsapp_verified_phone, status")
    .eq("whatsapp_consent", true)
    .neq("status", "cancelled")
    .or(
      `whatsapp_verified_phone.eq.${digits},phone.eq.${normalized},whatsapp_number.eq.${normalized},phone.eq.${digits},whatsapp_number.eq.${digits}`
    )
    .order("created_at", { ascending: false })
    .limit(20);

  if (candidatesErr) {
    return {
      authorized: false,
      bookingId: null,
      status: null,
      reason: "Database error while checking authorized bookings.",
    };
  }

  const match = (candidates ?? []).find((row) => {
    if (!row.whatsapp_consent || !row.whatsapp_verified_at || row.status === "cancelled") {
      return false;
    }
    const verifiedDigits = toWhatsAppDigits((row.whatsapp_verified_phone as string) || "");
    return Boolean(verifiedDigits && verifiedDigits === digits);
  });

  if (!match) {
    return {
      authorized: false,
      bookingId: null,
      status: null,
      reason: "Recipient has no genuine booking with explicit WhatsApp consent.",
    };
  }

  return {
    authorized: true,
    bookingId: match.id as string,
    status: (match.status as string) ?? null,
  };
}

export async function authorizeLiveRecipient(
  supabase: SupabaseClient,
  params: {
    phone: string;
    bookingId?: string | null;
    eventType?: string;
    modeOverride?: string;
    allowlistOverride?: string;
  }
): Promise<{
  allowed: boolean;
  mode: WhatsAppRecipientMode;
  resolvedBookingId: string | null;
  isVerified?: boolean;
  reason?: string;
}> {
  const mode = getWhatsAppRecipientMode(params.modeOverride);
  const digits = toWhatsAppDigits(params.phone);

  if (!isValidPhoneDigits(digits)) {
    return {
      allowed: false,
      mode,
      resolvedBookingId: params.bookingId ?? null,
      reason: "Invalid recipient phone number for live WhatsApp send.",
    };
  }

  if (mode === "test") {
    const allowCheck = isRecipientAllowedForLiveSend(digits, params.allowlistOverride);
    return {
      allowed: allowCheck.allowed,
      mode,
      resolvedBookingId: params.bookingId ?? null,
      reason: allowCheck.reason,
    };
  }

  const bookingCheck = await findAuthorizedConsentedBookingForPhone(
    supabase,
    digits,
    params.bookingId
  );
  if (!bookingCheck.authorized) {
    return {
      allowed: false,
      mode,
      resolvedBookingId: bookingCheck.bookingId,
      reason: bookingCheck.reason,
    };
  }

  if (
    bookingCheck.reason === "unverified_consented" &&
    (!params.bookingId || params.eventType !== "APPOINTMENT_CONFIRMED")
  ) {
    return {
      allowed: false,
      mode,
      resolvedBookingId: bookingCheck.bookingId,
      isVerified: false,
      reason: "Patient has not completed WhatsApp consent verification for sensitive appointment updates.",
    };
  }

  if (
    bookingCheck.status === "cancelled" &&
    params.eventType !== "APPOINTMENT_CANCELLED"
  ) {
    return {
      allowed: false,
      mode,
      resolvedBookingId: bookingCheck.bookingId,
      reason: "Booking is cancelled; blocking non-cancellation WhatsApp message.",
    };
  }

  return {
    allowed: true,
    mode,
    resolvedBookingId: bookingCheck.bookingId,
    isVerified: bookingCheck.reason !== "unverified_consented",
  };
}

export async function supersedePendingBookingJobs(
  supabase: SupabaseClient,
  bookingId: string
): Promise<void> {
  await supabase
    .from("notification_jobs")
    .update({ superseded_at: new Date().toISOString() })
    .eq("booking_id", bookingId)
    .in("status", ["queued", "failed"])
    .is("superseded_at", null);
}

export async function enqueueWhatsAppNotification(
  supabase: SupabaseClient,
  params: {
    eventType: AppointmentEventType;
    idempotencyKey: string;
    bookingId?: string | null;
    leadId?: string | null;
    recipientPhone: string;
    recipientName?: string | null;
    messageBody: string;
    sentBy?: string;
    scheduledFor?: string;
    supersedePreviousForBooking?: boolean;
    dbProvider?: ActiveWhatsAppProvider | null;
    metadata?: Record<string, unknown>;
  }
): Promise<{
  job: NotificationJobRecord | null;
  status: WhatsAppMessageStatus;
  provider: ActiveWhatsAppProvider;
  simulated: boolean;
}> {
  const provider = resolveActiveWhatsAppProvider(params.dbProvider);
  const recipientMode = getWhatsAppRecipientMode();
  const digits = toWhatsAppDigits(params.recipientPhone);

  if (params.supersedePreviousForBooking && params.bookingId) {
    await supersedePendingBookingJobs(supabase, params.bookingId);
  }

  // Check if recipient opted out
  const { data: convo } = await supabase
    .from("whatsapp_conversations")
    .select("opted_out")
    .eq("phone_key", digits)
    .maybeSingle();

  if (convo?.opted_out) {
    const { data: skippedJob } = await supabase
      .from("notification_jobs")
      .upsert(
        {
          idempotency_key: params.idempotencyKey,
          event_type: params.eventType,
          booking_id: params.bookingId ?? null,
          lead_id: params.leadId ?? null,
          recipient_phone: digits,
          recipient_name: params.recipientName ?? null,
          message_body: params.messageBody,
          provider,
          status: "skipped",
          is_simulated: provider === "mock",
          error_message: "Patient opted out of WhatsApp messages.",
          metadata: params.metadata ?? {},
        },
        { onConflict: "idempotency_key", ignoreDuplicates: true }
      )
      .select("*")
      .maybeSingle();

    logWhatsAppAudit({
      action: "enqueue",
      mode: recipientMode,
      eventType: params.eventType,
      recipientPhone: digits,
      bookingId: params.bookingId ?? null,
      status: "skipped",
      reason: "Patient opted out",
    });

    return {
      job: (skippedJob as NotificationJobRecord) ?? null,
      status: "skipped",
      provider,
      simulated: provider === "mock",
    };
  }

  let effectiveBookingId = params.bookingId ?? null;
  let effectiveMessageBody = params.messageBody;
  let effectiveRecipientName = params.recipientName ?? null;

  // Recipient mode authorization & per-recipient rate limit in live mode
  if (provider !== "mock") {
    const authCheck = await authorizeLiveRecipient(supabase, {
      phone: digits,
      bookingId: params.bookingId,
      eventType: params.eventType,
    });
    if (!authCheck.allowed) {
      const { data: skippedJob } = await supabase
        .from("notification_jobs")
        .upsert(
          {
            idempotency_key: params.idempotencyKey,
            event_type: params.eventType,
            booking_id: params.bookingId ?? null,
            lead_id: params.leadId ?? null,
            recipient_phone: digits,
            recipient_name: params.recipientName ?? null,
            message_body: params.messageBody,
            provider,
            status: "skipped",
            is_simulated: false,
            error_message: authCheck.reason ?? "Blocked by recipient mode policy.",
            metadata: params.metadata ?? {},
          },
          { onConflict: "idempotency_key", ignoreDuplicates: true }
        )
        .select("*")
        .maybeSingle();

      logWhatsAppAudit({
        action: "enqueue",
        mode: authCheck.mode,
        eventType: params.eventType,
        recipientPhone: digits,
        bookingId: params.bookingId ?? null,
        status: "skipped",
        reason: authCheck.reason,
      });

      return {
        job: (skippedJob as NotificationJobRecord) ?? null,
        status: "skipped",
        provider,
        simulated: false,
      };
    }

    effectiveBookingId = params.bookingId ?? authCheck.resolvedBookingId;
    if (authCheck.isVerified === false) {
      effectiveMessageBody = buildMinimalAppointmentConfirmedMessage({});
      effectiveRecipientName = null;
    }

    const rate = checkRateLimit(`wa-recipient-enqueue:${digits}`, 10, 60_000);
    if (!rate.allowed) {
      const reason = `Per-recipient WhatsApp rate limit exceeded (retry after ${rate.retryAfterSeconds}s).`;
      const { data: skippedJob } = await supabase
        .from("notification_jobs")
        .upsert(
          {
            idempotency_key: params.idempotencyKey,
            event_type: params.eventType,
            booking_id: effectiveBookingId,
            lead_id: params.leadId ?? null,
            recipient_phone: digits,
            recipient_name: params.recipientName ?? null,
            message_body: params.messageBody,
            provider,
            status: "skipped",
            is_simulated: false,
            error_message: reason,
            metadata: params.metadata ?? {},
          },
          { onConflict: "idempotency_key", ignoreDuplicates: true }
        )
        .select("*")
        .maybeSingle();

      logWhatsAppAudit({
        action: "enqueue",
        mode: authCheck.mode,
        eventType: params.eventType,
        recipientPhone: digits,
        bookingId: effectiveBookingId,
        status: "skipped",
        reason,
      });

      return {
        job: (skippedJob as NotificationJobRecord) ?? null,
        status: "skipped",
        provider,
        simulated: false,
      };
    }
  }

  const nowIso = new Date().toISOString();
  const isMock = provider === "mock";
  const initialStatus: WhatsAppMessageStatus = isMock ? "simulated" : "queued";

  const { data: jobRow, error: jobErr } = await supabase
    .from("notification_jobs")
    .upsert(
      {
        idempotency_key: params.idempotencyKey,
        event_type: params.eventType,
        booking_id: effectiveBookingId,
        lead_id: params.leadId ?? null,
        recipient_phone: digits,
        recipient_name: effectiveRecipientName,
        message_body: effectiveMessageBody,
        provider,
        status: initialStatus,
        is_simulated: isMock,
        scheduled_for: params.scheduledFor ?? nowIso,
        next_retry_at: params.scheduledFor ?? nowIso,
        sent_at: isMock ? nowIso : null,
        metadata: params.metadata ?? {},
      },
      { onConflict: "idempotency_key", ignoreDuplicates: true }
    )
    .select("*")
    .maybeSingle();

  if (jobErr) {
    console.error("[WhatsApp Outbox] Failed to insert notification_job:", jobErr);
  }

  // Log outbound message into whatsapp_messages for the admin inbox
  const msgWaId = isMock ? `sim_${crypto.randomUUID()}` : null;
  await supabase.from("whatsapp_messages").insert({
    booking_id: effectiveBookingId,
    lead_id: params.leadId ?? null,
    patient_name: effectiveRecipientName,
    patient_phone: digits,
    direction: "outbound",
    message_type: "text",
    message_body: params.messageBody,
    template_name: params.eventType.toLowerCase(),
    whatsapp_message_id: msgWaId,
    status: initialStatus,
    sent_by: params.sentBy ?? "system",
    sender_type: params.sentBy === "admin" ? "admin" : "system",
    event_type: params.eventType,
    is_read: true,
    is_simulated: isMock,
    message_provider: provider,
    simulated_at: isMock ? nowIso : null,
  });

  // Ensure conversation entry exists
  await supabase.from("whatsapp_conversations").upsert(
    {
      phone_key: digits,
      patient_phone: digits,
      patient_name: params.recipientName ?? null,
      booking_id: effectiveBookingId,
      lead_id: params.leadId ?? null,
      last_message_at: nowIso,
    },
    { onConflict: "phone_key" }
  );

  // If booking_id is present, update booking's whatsapp status fields
  if (effectiveBookingId) {
    await supabase
      .from("bookings")
      .update({
        whatsapp_confirmation_status: initialStatus,
        message_provider: provider,
        is_simulated: isMock,
        whatsapp_confirmation_error: null,
      })
      .eq("id", effectiveBookingId);
  }

  logWhatsAppAudit({
    action: "enqueue",
    mode: recipientMode,
    eventType: params.eventType,
    recipientPhone: digits,
    bookingId: effectiveBookingId,
    status: initialStatus,
  });

  // If provider is Meta Cloud API and live, dispatch immediately
  if (provider === "meta" && jobRow) {
    await dispatchViaMetaCloudApi(supabase, jobRow as NotificationJobRecord);
  }

  return {
    job: (jobRow as NotificationJobRecord) ?? null,
    status: initialStatus,
    provider,
    simulated: isMock,
  };
}

async function dispatchViaMetaCloudApi(
  supabase: SupabaseClient,
  job: NotificationJobRecord
): Promise<void> {
  if (!isWhatsAppLiveEnabled()) {
    await supabase
      .from("notification_jobs")
      .update({
        status: "skipped",
        error_message: "Live WhatsApp sending is disabled.",
      })
      .eq("id", job.id);
    return;
  }

  const authCheck = await authorizeLiveRecipient(supabase, {
    phone: job.recipient_phone,
    bookingId: job.booking_id,
    eventType: job.event_type,
  });
  if (!authCheck.allowed) {
    await supabase
      .from("notification_jobs")
      .update({
        status: "skipped",
        error_message: authCheck.reason ?? "Blocked by recipient mode policy.",
      })
      .eq("id", job.id);
    return;
  }

  const token = process.env.WHATSAPP_TOKEN?.trim();
  const phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID?.trim();
  if (!token || !phoneId) {
    await supabase
      .from("notification_jobs")
      .update({
        status: "failed",
        error_message: "Meta WHATSAPP_TOKEN or WHATSAPP_PHONE_NUMBER_ID is not configured.",
        failed_at: new Date().toISOString(),
      })
      .eq("id", job.id);
    return;
  }

  try {
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${phoneId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: job.recipient_phone,
          type: "text",
          text: { body: job.message_body },
        }),
        signal: AbortSignal.timeout(12000),
      }
    );

    const json = (await res.json()) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!res.ok || !json.messages?.[0]?.id) {
      throw new Error(json.error?.message || `Meta API returned ${res.status}`);
    }

    const waId = json.messages[0].id;
    const nowIso = new Date().toISOString();
    await supabase
      .from("notification_jobs")
      .update({
        status: "sent",
        whatsapp_message_id: waId,
        sent_at: nowIso,
      })
      .eq("id", job.id);

    if (job.booking_id) {
      await supabase
        .from("bookings")
        .update({
          whatsapp_confirmation_status: "sent",
          whatsapp_confirmation_message_id: waId,
          whatsapp_confirmation_sent_at: nowIso,
        })
        .eq("id", job.booking_id);
    }
  } catch (err) {
    await supabase
      .from("notification_jobs")
      .update({
        status: "failed",
        error_message: err instanceof Error ? err.message : "Meta send failed",
        failed_at: new Date().toISOString(),
      })
      .eq("id", job.id);
  }
}
