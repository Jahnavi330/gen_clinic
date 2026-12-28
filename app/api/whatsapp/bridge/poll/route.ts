import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { toWhatsAppDigits } from "@/lib/validation";
import { buildMinimalAppointmentConfirmedMessage } from "@/lib/whatsapp/templates";
import { verifyBridgeSecret } from "@/lib/whatsapp/bridge-auth";
import {
  authorizeLiveRecipient,
  getClinicSettings,
  getWhatsAppRecipientMode,
  logWhatsAppAudit,
  resolveActiveWhatsAppProvider,
} from "@/lib/whatsapp/provider";

export async function POST(request: Request) {
  const auth = verifyBridgeSecret(request);
  if (!auth.ok) return auth.response;

  try {
    let limit = 10;
    try {
      const body = (await request.json()) as { limit?: number };
      if (typeof body.limit === "number" && body.limit > 0 && body.limit <= 25) {
        limit = body.limit;
      }
    } catch {
      // default limit
    }

    const supabase = createServerSupabaseClient();
    const nowIso = new Date().toISOString();

    // 1. Read & clear any pending admin command (connect / reconnect / logout)
    const { data: stateRow } = await supabase
      .from("whatsapp_bridge_state")
      .select("pending_command")
      .eq("id", "primary")
      .maybeSingle();

    const command = stateRow?.pending_command || "";
    if (command) {
      await supabase
        .from("whatsapp_bridge_state")
        .update({ pending_command: null })
        .eq("id", "primary");
    }

    // 2. Only dispatch live jobs when whatsmeow is the active live provider
    const settings = await getClinicSettings(supabase);
    const activeProvider = resolveActiveWhatsAppProvider(settings.whatsapp_provider);
    if (activeProvider !== "whatsmeow") {
      return NextResponse.json({
        success: true,
        jobs: [],
        command,
      });
    }

    // 3. Fetch due non-simulated jobs for provider='whatsmeow'
    const { data: dueJobs, error: fetchErr } = await supabase
      .from("notification_jobs")
      .select("id, event_id, event_type, booking_id, recipient_phone, recipient_name, message_body, attempts, max_attempts")
      .eq("provider", "whatsmeow")
      .eq("is_simulated", false)
      .is("superseded_at", null)
      .in("status", ["queued", "failed"])
      .lte("scheduled_for", nowIso)
      .lte("next_retry_at", nowIso)
      .order("created_at", { ascending: true })
      .limit(limit);

    if (fetchErr) {
      console.error("[Bridge Poll Error]", fetchErr);
      return NextResponse.json(
        { success: false, message: "Failed to poll notification jobs." },
        { status: 500 }
      );
    }

    const eligible = (dueJobs ?? []).filter(
      (j) => (j.attempts ?? 0) < (j.max_attempts ?? 3)
    );

    const claimedJobs = [];
    for (const job of eligible) {
      // Enforce recipient mode (test allowlist vs production booking/consent) at poll time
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
            locked_at: null,
          })
          .eq("id", job.id)
          .in("status", ["queued", "failed"]);
        logWhatsAppAudit({
          action: "poll_skip",
          mode: authCheck.mode,
          eventType: job.event_type,
          recipientPhone: job.recipient_phone,
          bookingId: job.booking_id,
          status: "skipped",
          reason: authCheck.reason,
        });
        continue;
      }

      // Enforce opt-out at poll time
      const digits = toWhatsAppDigits(job.recipient_phone);
      const { data: convo } = await supabase
        .from("whatsapp_conversations")
        .select("opted_out")
        .eq("phone_key", digits)
        .maybeSingle();

      if (convo?.opted_out) {
        await supabase
          .from("notification_jobs")
          .update({
            status: "skipped",
            error_message: "Patient opted out of WhatsApp messages.",
            locked_at: null,
          })
          .eq("id", job.id)
          .in("status", ["queued", "failed"]);
        logWhatsAppAudit({
          action: "poll_skip",
          mode: authCheck.mode,
          eventType: job.event_type,
          recipientPhone: digits,
          bookingId: job.booking_id,
          status: "skipped",
          reason: "Patient opted out",
        });
        continue;
      }

      // Enforce per-recipient dispatch rate limit
      const rate = checkRateLimit(`wa-poll-dispatch:${digits}`, 6, 60_000);
      if (!rate.allowed) {
        continue;
      }

      // Optimistic lock: only claim if still queued/failed
      const { data: locked } = await supabase
        .from("notification_jobs")
        .update({
          status: "processing",
          locked_at: nowIso,
          locked_by: "whatsmeow-bridge",
          attempts: (job.attempts ?? 0) + 1,
        })
        .eq("id", job.id)
        .in("status", ["queued", "failed"])
        .select("id, event_id, event_type, booking_id, recipient_phone, recipient_name, message_body")
        .maybeSingle();

      if (locked) {
        const safeMessageBody =
          authCheck.isVerified === false
            ? buildMinimalAppointmentConfirmedMessage({})
            : locked.message_body;
        const safeRecipientName =
          authCheck.isVerified === false ? null : locked.recipient_name;

        claimedJobs.push({
          ...locked,
          message_body: safeMessageBody,
          recipient_name: safeRecipientName,
          booking_id: locked.booking_id ?? authCheck.resolvedBookingId ?? "",
          authorized: true,
        });
        logWhatsAppAudit({
          action: "poll_claim",
          mode: authCheck.mode,
          eventType: job.event_type,
          recipientPhone: digits,
          bookingId: locked.booking_id ?? authCheck.resolvedBookingId,
          status: "processing",
        });
      }
    }

    return NextResponse.json({
      success: true,
      recipient_mode: getWhatsAppRecipientMode(),
      jobs: claimedJobs,
      command,
    });
  } catch (err) {
    console.error("[Bridge Poll Exception]", err);
    return NextResponse.json(
      { success: false, message: "Internal error during poll." },
      { status: 500 }
    );
  }
}
