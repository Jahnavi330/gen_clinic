import { NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { normalizeIndianPhone, toWhatsAppDigits } from "@/lib/validation";
import {
  handleAIReceptionistMessage,
  type BotState,
} from "@/lib/whatsapp/ai-receptionist";
import { verifyBridgeSecret } from "@/lib/whatsapp/bridge-auth";
import { verifyPatientWhatsAppConsent } from "@/lib/whatsapp/consent";
import {
  authorizeLiveRecipient,
  enqueueWhatsAppNotification,
  getClinicSettings,
  getWhatsAppRecipientMode,
  logWhatsAppAudit,
  resolveActiveWhatsAppProvider,
} from "@/lib/whatsapp/provider";
import {
  buildAppointmentConfirmedMessage,
  buildAppointmentRequestedMessage,
} from "@/lib/whatsapp/templates";

export async function POST(request: Request) {
  const auth = verifyBridgeSecret(request);
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json()) as {
      from_phone?: string;
      push_name?: string;
      whatsapp_message_id?: string;
      text?: string;
      timestamp?: string;
    };

    const rawPhone = body.from_phone?.trim() || "";
    const text = body.text?.trim() || "";
    const waMsgId = body.whatsapp_message_id?.trim() || "";

    if (!rawPhone || !text || !waMsgId) {
      return NextResponse.json(
        { success: false, message: "from_phone, whatsapp_message_id, and text are required." },
        { status: 400 }
      );
    }

    const supabase = createServerSupabaseClient();
    const digits = toWhatsAppDigits(rawPhone);
    const normalizedPhone = normalizeIndianPhone(digits);
    const nowIso = body.timestamp || new Date().toISOString();

    // 1. Deduplicate by whatsapp_message_id
    const { data: existingMsg } = await supabase
      .from("whatsapp_messages")
      .select("id")
      .eq("whatsapp_message_id", waMsgId)
      .maybeSingle();

    if (existingMsg) {
      return NextResponse.json({ success: true, duplicate: true });
    }

    // 2. Associate with existing booking or lead
    const { data: booking } = await supabase
      .from("bookings")
      .select("id, lead_id, full_name")
      .or(`phone.eq.${normalizedPhone},whatsapp_number.eq.${normalizedPhone}`)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    const patientName = booking?.full_name || body.push_name?.trim() || null;

    // 3. Log inbound message
    await supabase.from("whatsapp_messages").insert({
      booking_id: booking?.id ?? null,
      lead_id: booking?.lead_id ?? null,
      patient_name: patientName,
      patient_phone: digits,
      direction: "inbound",
      message_type: "text",
      message_body: text,
      whatsapp_message_id: waMsgId,
      status: "delivered",
      sender_type: "patient",
      is_read: false,
      is_simulated: false,
      message_provider: "whatsmeow",
      delivered_at: nowIso,
    });

    // 4. Load or create conversation state
    const { data: existingConvo } = await supabase
      .from("whatsapp_conversations")
      .select("*")
      .eq("phone_key", digits)
      .maybeSingle();

    const settings = await getClinicSettings(supabase);
    const activeProvider = resolveActiveWhatsAppProvider(settings.whatsapp_provider);
    const recipientMode = getWhatsAppRecipientMode();

    // Patient-initiated WhatsApp consent verification via unique expiring booking reference
    const verification = await verifyPatientWhatsAppConsent(supabase, {
      senderPhone: digits,
      messageText: text,
    });
    if (verification.matched) {
      if (verification.verified) {
        const verifyAuth = await authorizeLiveRecipient(supabase, {
          phone: digits,
          bookingId: verification.bookingId,
        });
        const canReply = activeProvider === "whatsmeow" && verifyAuth.allowed;
        const confirmText = `Thank you, ${verification.patientName}! Your WhatsApp number is now verified for ${settings.clinic_name} appointment updates.`;

        await supabase.from("whatsapp_messages").insert({
          booking_id: verification.bookingId,
          patient_name: verification.patientName,
          patient_phone: digits,
          direction: "outbound",
          message_type: "text",
          message_body: confirmText,
          status: canReply ? "queued" : "skipped",
          sender_type: "system",
          is_read: true,
          is_simulated: false,
          message_provider: activeProvider,
        });

        // Enqueue the appropriate appointment acknowledgement based on current booking status
        if (verification.bookingStatus === "confirmed") {
          const ackBody = buildAppointmentConfirmedMessage({
            patientName: verification.patientName,
            clinicName: settings.clinic_name,
            confirmedDate: verification.confirmedDate || verification.preferredDate,
            confirmedTime: verification.confirmedTime || verification.preferredTime,
            doctorName: verification.doctorName,
            arrivalMinutesBefore: settings.arrival_minutes_before,
          });
          await enqueueWhatsAppNotification(supabase, {
            eventType: "APPOINTMENT_CONFIRMED",
            idempotencyKey: `confirmed-post-verify:${verification.bookingId}`,
            bookingId: verification.bookingId,
            leadId: verification.leadId,
            recipientPhone: digits,
            recipientName: verification.patientName,
            messageBody: ackBody,
            dbProvider: settings.whatsapp_provider,
          });
        } else if (verification.bookingStatus === "pending") {
          const ackBody = buildAppointmentRequestedMessage({
            patientName: verification.patientName,
            clinicName: settings.clinic_name,
            requestedDate: verification.preferredDate,
            requestedTime: verification.preferredTime,
          });
          await enqueueWhatsAppNotification(supabase, {
            eventType: "APPOINTMENT_REQUESTED",
            idempotencyKey: `requested:${verification.bookingId}`,
            bookingId: verification.bookingId,
            leadId: verification.leadId,
            recipientPhone: digits,
            recipientName: verification.patientName,
            messageBody: ackBody,
            dbProvider: settings.whatsapp_provider,
          });
        }

        logWhatsAppAudit({
          action: "consent_verified",
          mode: recipientMode,
          recipientPhone: digits,
          bookingId: verification.bookingId,
          status: canReply ? "queued" : "skipped",
        });

        return NextResponse.json({
          success: true,
          reply_text: canReply ? confirmText : "",
          authorized: canReply,
          consent_verified: true,
        });
      }

      logWhatsAppAudit({
        action: "consent_verification_failed",
        mode: recipientMode,
        recipientPhone: digits,
        bookingId: booking?.id ?? null,
        status: "skipped",
        reason: verification.reason,
      });

      return NextResponse.json({
        success: true,
        reply_text: "",
        authorized: false,
        consent_verified: false,
      });
    }

    const authCheck = await authorizeLiveRecipient(supabase, {
      phone: digits,
      bookingId: booking?.id ?? null,
    });
    const canDispatchLiveReply = activeProvider === "whatsmeow" && authCheck.allowed;

    const lower = text.toLowerCase();
    // Opt-out / Opt-in handling
    if (lower === "stop" || lower === "unsubscribe" || lower === "opt out") {
      await supabase.from("whatsapp_conversations").upsert(
        {
          phone_key: digits,
          patient_phone: digits,
          patient_name: patientName,
          booking_id: booking?.id ?? existingConvo?.booking_id ?? null,
          lead_id: booking?.lead_id ?? existingConvo?.lead_id ?? null,
          opted_out: true,
          last_message_at: nowIso,
        },
        { onConflict: "phone_key" }
      );

      // Supersede any pending notification jobs for this patient
      await supabase
        .from("notification_jobs")
        .update({ superseded_at: nowIso })
        .eq("recipient_phone", digits)
        .in("status", ["queued", "failed"])
        .is("superseded_at", null);

      const replyText =
        "You have been opted out of automated WhatsApp messages from GenClinic. Reply START anytime to re-enable notifications.";
      await supabase.from("whatsapp_messages").insert({
        patient_name: patientName,
        patient_phone: digits,
        direction: "outbound",
        message_type: "text",
        message_body: replyText,
        status: canDispatchLiveReply ? "queued" : "skipped",
        sender_type: "system",
        is_read: true,
        is_simulated: false,
        message_provider: activeProvider,
        error_message: canDispatchLiveReply
          ? null
          : authCheck.reason ?? "Live WhatsApp sending is disabled.",
      });
      logWhatsAppAudit({
        action: "inbound_opt_out",
        mode: authCheck.mode,
        recipientPhone: digits,
        bookingId: booking?.id ?? null,
        status: canDispatchLiveReply ? "queued" : "skipped",
        reason: authCheck.reason,
      });
      return NextResponse.json({
        success: true,
        reply_text: canDispatchLiveReply ? replyText : "",
        authorized: canDispatchLiveReply,
      });
    }

    let isOptedOut = Boolean(existingConvo?.opted_out);
    if (lower === "start" || lower === "subscribe") {
      isOptedOut = false;
      await supabase.from("whatsapp_conversations").upsert(
        {
          phone_key: digits,
          patient_phone: digits,
          patient_name: patientName,
          opted_out: false,
          last_message_at: nowIso,
        },
        { onConflict: "phone_key" }
      );
    }

    // Do not automatically reply to unauthorized / unrelated personal WhatsApp conversations
    if (!authCheck.allowed) {
      logWhatsAppAudit({
        action: "inbound_no_autoreply",
        mode: authCheck.mode,
        recipientPhone: digits,
        bookingId: booking?.id ?? null,
        status: "skipped",
        reason: authCheck.reason,
      });
      return NextResponse.json({
        success: true,
        reply_text: "",
        authorized: false,
      });
    }

    const aiEnabledGlobally =
      process.env.WHATSAPP_AI_ENABLED?.trim().toLowerCase() !== "false";

    const convoAiEnabled =
      existingConvo?.ai_enabled !== undefined ? existingConvo.ai_enabled : true;
    const isHumanHandoff = Boolean(existingConvo?.human_handoff);

    if (
      isOptedOut ||
      !aiEnabledGlobally ||
      !settings.whatsapp_ai_enabled ||
      !convoAiEnabled ||
      isHumanHandoff
    ) {
      await supabase.from("whatsapp_conversations").upsert(
        {
          phone_key: digits,
          patient_phone: digits,
          patient_name: patientName,
          booking_id: booking?.id ?? existingConvo?.booking_id ?? null,
          lead_id: booking?.lead_id ?? existingConvo?.lead_id ?? null,
          last_message_at: nowIso,
        },
        { onConflict: "phone_key" }
      );
      return NextResponse.json({ success: true, reply_text: "", authorized: false });
    }

    const rate = checkRateLimit(`wa-inbound-reply:${digits}`, 8, 60_000);
    if (!rate.allowed) {
      logWhatsAppAudit({
        action: "inbound_rate_limited",
        mode: authCheck.mode,
        recipientPhone: digits,
        bookingId: booking?.id ?? null,
        status: "skipped",
        reason: `Per-recipient inbound rate limit exceeded (retry after ${rate.retryAfterSeconds}s)`,
      });
      return NextResponse.json({ success: true, reply_text: "", authorized: false });
    }

    // 5. Run AI Receptionist
    const result = await handleAIReceptionistMessage(supabase, {
      phoneDigits: digits,
      patientName,
      messageText: text,
      botState: (existingConvo?.bot_state as BotState) || { step: "idle" },
    });

    await supabase.from("whatsapp_conversations").upsert(
      {
        phone_key: digits,
        patient_phone: digits,
        patient_name: patientName,
        booking_id: result.bookingCreatedId ?? booking?.id ?? existingConvo?.booking_id ?? null,
        lead_id: booking?.lead_id ?? existingConvo?.lead_id ?? null,
        ai_enabled: result.handoffTriggered ? false : true,
        human_handoff: result.handoffTriggered ? true : false,
        handoff_reason: result.handoffReason ?? existingConvo?.handoff_reason ?? null,
        bot_state: result.newBotState,
        last_message_at: nowIso,
      },
      { onConflict: "phone_key" }
    );

    if (!result.replyText) {
      return NextResponse.json({ success: true, reply_text: "" });
    }

    const { data: replyRow } = await supabase
      .from("whatsapp_messages")
      .insert({
        booking_id: result.bookingCreatedId ?? booking?.id ?? null,
        lead_id: booking?.lead_id ?? null,
        patient_name: patientName,
        patient_phone: digits,
        direction: "outbound",
        message_type: "text",
        message_body: result.replyText,
        status: canDispatchLiveReply ? "queued" : "skipped",
        sender_type: "ai",
        event_type: "AI_REPLY",
        is_read: true,
        is_simulated: false,
        message_provider: activeProvider,
        error_message: canDispatchLiveReply
          ? null
          : authCheck.reason ?? "Live WhatsApp sending is disabled.",
      })
      .select("id")
      .single();

    return NextResponse.json({
      success: true,
      reply_text: canDispatchLiveReply ? result.replyText : "",
      message_id: canDispatchLiveReply ? (replyRow?.id ?? "") : "",
      authorized: canDispatchLiveReply,
    });
  } catch (err) {
    console.error("[Bridge Inbound Exception]", err);
    return NextResponse.json(
      { success: false, message: "Internal error processing inbound message." },
      { status: 500 }
    );
  }
}
