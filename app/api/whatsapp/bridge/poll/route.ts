import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { verifyBridgeSecret } from "@/lib/whatsapp/bridge-auth";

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

    // 2. Fetch due jobs for provider='whatsmeow'
    const { data: dueJobs, error: fetchErr } = await supabase
      .from("notification_jobs")
      .select("id, event_id, event_type, booking_id, recipient_phone, recipient_name, message_body, attempts, max_attempts")
      .eq("provider", "whatsmeow")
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
        claimedJobs.push(locked);
      }
    }

    return NextResponse.json({
      success: true,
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
