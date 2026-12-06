// Helpers for daily-practice reminders (Web Push).
// Pure functions live here so they can be tested without a browser.

// Public half of the VAPID key pair. The private half stays on the server only.
export const VAPID_PUBLIC_KEY: string = import.meta.env["VITE_VAPID_PUBLIC_KEY"] ?? "";

// Convert a URL-safe base64 VAPID public key into the bytes PushManager expects.
export function urlBase64ToUint8Array(base64: string): Uint8Array {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normalized);
  const bytes = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) bytes[i] = raw.charCodeAt(i);
  return bytes;
}

// iPhone and iPad only allow web push after the app is added to the home screen.
export function needsHomeScreenInstall(userAgent: string, standalone: boolean): boolean {
  const isIos = /iPad|iPhone|iPod/.test(userAgent);
  return isIos && !standalone;
}

export type PushSupport = "ok" | "unsupported" | "install-first";

export function pushSupport(env: {
  hasServiceWorker: boolean;
  hasPushManager: boolean;
  hasNotification: boolean;
  userAgent: string;
  standalone: boolean;
}): PushSupport {
  if (!env.hasServiceWorker || !env.hasPushManager || !env.hasNotification) {
    return needsHomeScreenInstall(env.userAgent, env.standalone) ? "install-first" : "unsupported";
  }
  if (needsHomeScreenInstall(env.userAgent, env.standalone)) return "install-first";
  return "ok";
}

// Pull the three fields the server needs out of a browser push subscription.
export function subscriptionFields(
  sub: PushSubscriptionJSON | null | undefined,
): { endpoint: string; p256dh: string; auth: string } | null {
  const p256dh = sub?.keys?.["p256dh"];
  const auth = sub?.keys?.["auth"];
  if (!sub?.endpoint || !p256dh || !auth) return null;
  return { endpoint: sub.endpoint, p256dh, auth };
}

// The device's time zone, so reminders fire at the person's local time.
export function deviceTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
  } catch {
    return "UTC";
  }
}
