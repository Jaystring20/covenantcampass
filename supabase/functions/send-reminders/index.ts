// Sends daily-practice reminders. Called every 15 minutes by pg_cron (see
// supabase/setup/schedule-reminders.sql). Only requests carrying the CRON_SECRET are served.
import { createClient } from "npm:@supabase/supabase-js@2";
import { buildPushPayload, type PushSubscription } from "npm:@block65/webcrypto-web-push@2.0.0";
import { isDue, localTime } from "../../../src/lib/reminder-timing.ts";

type Settings = {
  user_id: string;
  remind_at: string;
  timezone: string;
  last_reminded_on: string | null;
};

Deno.serve(async (req) => {
  const expected = Deno.env.get("CRON_SECRET");
  if (!expected || req.headers.get("x-cron-secret") !== expected) {
    return new Response("forbidden", { status: 403 });
  }

  const admin = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );
  const vapid = {
    subject: Deno.env.get("VAPID_SUBJECT")!,
    publicKey: Deno.env.get("VAPID_PUBLIC_KEY")!,
    privateKey: Deno.env.get("VAPID_PRIVATE_KEY")!,
  };

  const now = new Date();
  const { data: settings, error } = await admin
    .from("reminder_settings")
    .select("user_id, remind_at, timezone, last_reminded_on")
    .eq("enabled", true);
  if (error) return Response.json({ error: error.message }, { status: 500 });

  const report = { due: 0, sent: 0, skippedCheckedIn: 0, removed: 0, failed: 0 };

  for (const s of (settings ?? []) as Settings[]) {
    const local = localTime(now, s.timezone);
    if (!local || !isDue(s.remind_at, local.minutes)) continue;
    if (s.last_reminded_on === local.date) continue;
    report.due++;

    // Anyone who has already done a habit today gets no reminder.
    const { count } = await admin
      .from("practice_checkins")
      .select("id", { count: "exact", head: true })
      .eq("user_id", s.user_id)
      .eq("check_date", local.date);
    if (count && count > 0) {
      report.skippedCheckedIn++;
      await admin
        .from("reminder_settings")
        .update({ last_reminded_on: local.date })
        .eq("user_id", s.user_id);
      continue;
    }

    const { data: subs } = await admin
      .from("push_subscriptions")
      .select("endpoint, p256dh, auth")
      .eq("user_id", s.user_id);

    for (const row of subs ?? []) {
      const subscription: PushSubscription = {
        endpoint: row.endpoint,
        expirationTime: null,
        keys: { p256dh: row.p256dh, auth: row.auth },
      };
      try {
        const payload = await buildPushPayload(
          {
            data: {
              title: "Covenant Compass",
              body: "Your daily practice is ready.",
              url: "/practice",
            },
            options: { ttl: 60 * 60 * 3, urgency: "normal" },
          },
          subscription,
          vapid,
        );
        const res = await fetch(row.endpoint, payload);
        if (res.ok) {
          report.sent++;
        } else if (res.status === 404 || res.status === 410) {
          // The browser has dropped this subscription. Remove it so we stop trying.
          await admin.from("push_subscriptions").delete().eq("endpoint", row.endpoint);
          report.removed++;
        } else {
          report.failed++;
        }
      } catch {
        report.failed++;
      }
    }

    await admin
      .from("reminder_settings")
      .update({ last_reminded_on: local.date })
      .eq("user_id", s.user_id);
  }

  return Response.json({ ok: true, at: now.toISOString(), ...report });
});
