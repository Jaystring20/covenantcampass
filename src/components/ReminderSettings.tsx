import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import {
  VAPID_PUBLIC_KEY,
  deviceTimeZone,
  pushSupport,
  subscriptionFields,
  urlBase64ToUint8Array,
  type PushSupport,
} from "@/lib/push";

type Settings = { enabled: boolean; remind_at: string; timezone: string };

// Reminder time as stored by Postgres ("19:00:00") shown as "19:00" in the input.
function clock(time: string): string {
  return time.slice(0, 5);
}

export function ReminderSettings() {
  const qc = useQueryClient();
  const [support, setSupport] = useState<PushSupport | null>(null);
  const [onThisDevice, setOnThisDevice] = useState(false);
  const [busy, setBusy] = useState(false);

  const { data: settings, isLoading } = useQuery({
    queryKey: ["reminders"],
    queryFn: async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return null;
      const { data, error } = await supabase
        .from("reminder_settings")
        .select("enabled, remind_at, timezone")
        .eq("user_id", user.id)
        .maybeSingle();
      if (error) throw error;
      return (data as Settings | null) ?? null;
    },
  });

  // Check what this browser can do, and whether it already has a subscription.
  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as Navigator & { standalone?: boolean }).standalone === true;
    const result = pushSupport({
      hasServiceWorker: "serviceWorker" in navigator,
      hasPushManager: "PushManager" in window,
      hasNotification: "Notification" in window,
      userAgent: navigator.userAgent,
      standalone,
    });
    setSupport(result);
    if (result !== "ok") return;
    navigator.serviceWorker
      .getRegistration()
      .then((reg) => reg?.pushManager.getSubscription())
      .then((sub) => setOnThisDevice(Boolean(sub)))
      .catch(() => setOnThisDevice(false));
  }, []);

  async function currentUserId(): Promise<string | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return user?.id ?? null;
  }

  async function turnOnHere() {
    setBusy(true);
    try {
      const userId = await currentUserId();
      if (!userId) return;
      if (!VAPID_PUBLIC_KEY) {
        toast.error("Reminders are not set up on this site yet.");
        return;
      }
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.error("Allow notifications in your browser to get reminders.");
        return;
      }
      const reg = await navigator.serviceWorker.getRegistration();
      if (!reg) {
        toast.error("Open the published site to turn on reminders.");
        return;
      }
      const sub =
        (await reg.pushManager.getSubscription()) ??
        (await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) as BufferSource,
        }));
      const fields = subscriptionFields(sub.toJSON());
      if (!fields) throw new Error("This browser did not return a complete subscription.");

      const { error: subError } = await supabase.from("push_subscriptions").upsert(
        {
          user_id: userId,
          endpoint: fields.endpoint,
          p256dh: fields.p256dh,
          auth: fields.auth,
          user_agent: navigator.userAgent.slice(0, 200),
          last_seen_at: new Date().toISOString(),
        },
        { onConflict: "endpoint" },
      );
      if (subError) throw subError;

      const { error: setError } = await supabase.from("reminder_settings").upsert(
        {
          user_id: userId,
          enabled: true,
          remind_at: settings?.remind_at ?? "19:00",
          timezone: deviceTimeZone(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (setError) throw setError;

      setOnThisDevice(true);
      toast.success("Reminders are on for this device.");
      await qc.invalidateQueries({ queryKey: ["reminders"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function turnOffHere() {
    setBusy(true);
    try {
      const userId = await currentUserId();
      if (!userId) return;
      const reg = await navigator.serviceWorker.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      const fields = subscriptionFields(sub?.toJSON());
      if (sub) await sub.unsubscribe();
      if (fields) {
        const { error } = await supabase
          .from("push_subscriptions")
          .delete()
          .eq("endpoint", fields.endpoint);
        if (error) throw error;
      }

      // If no device is left subscribed, switch reminders off for the account.
      const { count, error: countError } = await supabase
        .from("push_subscriptions")
        .select("id", { count: "exact", head: true })
        .eq("user_id", userId);
      if (countError) throw countError;
      if (!count) {
        const { error } = await supabase
          .from("reminder_settings")
          .update({ enabled: false, updated_at: new Date().toISOString() })
          .eq("user_id", userId);
        if (error) throw error;
      }

      setOnThisDevice(false);
      toast.success("Reminders are off for this device.");
      await qc.invalidateQueries({ queryKey: ["reminders"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function changeTime(value: string) {
    const userId = await currentUserId();
    if (!userId || !value) return;
    const { error } = await supabase.from("reminder_settings").upsert(
      {
        user_id: userId,
        enabled: settings?.enabled ?? false,
        remind_at: value,
        timezone: deviceTimeZone(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
    if (error) toast.error(error.message);
    else await qc.invalidateQueries({ queryKey: ["reminders"] });
  }

  return (
    <section className="mt-6 rounded-3xl bg-card p-6 shadow-soft">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">Reminders</p>

      {support === "install-first" && (
        <p className="mt-3 text-sm text-muted-foreground">
          On iPhone, add Covenant Compass to your Home Screen first (Share, then Add to Home
          Screen). Then open it from there to turn on reminders.
        </p>
      )}
      {support === "unsupported" && (
        <p className="mt-3 text-sm text-muted-foreground">
          This browser can't send reminders. Try Chrome, Edge, Firefox or Safari.
        </p>
      )}

      {support === "ok" && (
        <div className="mt-3 space-y-4">
          <p className="text-sm text-muted-foreground">
            Get a gentle nudge for today's practice. Checking off a habit on any device silences the
            reminder on the others.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            {onThisDevice ? (
              <Button variant="outline" onClick={() => void turnOffHere()} disabled={busy}>
                Turn off on this device
              </Button>
            ) : (
              <Button onClick={() => void turnOnHere()} disabled={busy || isLoading}>
                Turn on reminders here
              </Button>
            )}
            <span className="text-sm text-muted-foreground">
              {onThisDevice ? "On for this device" : "Off on this device"}
            </span>
          </div>

          {settings?.enabled && (
            <label className="flex items-center gap-3 text-sm">
              <span className="font-semibold">Remind me at</span>
              <input
                type="time"
                className="rounded-xl border border-input bg-background px-3 py-2"
                defaultValue={clock(settings.remind_at)}
                onBlur={(e) => void changeTime(e.target.value)}
              />
              <span className="text-xs text-muted-foreground">{deviceTimeZone()}</span>
            </label>
          )}
        </div>
      )}
    </section>
  );
}
