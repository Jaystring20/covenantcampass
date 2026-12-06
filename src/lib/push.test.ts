import { describe, expect, it } from "vitest";
import {
  needsHomeScreenInstall,
  pushSupport,
  subscriptionFields,
  urlBase64ToUint8Array,
} from "./push";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15";
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/120";
const DESKTOP = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120";

describe("urlBase64ToUint8Array", () => {
  it("decodes URL-safe base64 without padding", () => {
    // "hello" in base64 is "aGVsbG8=" (padding stripped in the URL-safe form).
    const bytes = urlBase64ToUint8Array("aGVsbG8");
    expect(Array.from(bytes)).toEqual([104, 101, 108, 108, 111]);
  });

  it("accepts the - and _ characters used by VAPID keys", () => {
    // 0xfb 0xff 0xbf encodes to "+/+/" in standard base64 and "-_-_" in URL-safe form.
    const bytes = urlBase64ToUint8Array("-_-_");
    expect(Array.from(bytes)).toEqual([251, 255, 191]);
  });
});

describe("needsHomeScreenInstall", () => {
  it("requires the home-screen install on iPhone when not standalone", () => {
    expect(needsHomeScreenInstall(IPHONE, false)).toBe(true);
  });

  it("does not require it once the app runs standalone", () => {
    expect(needsHomeScreenInstall(IPHONE, true)).toBe(false);
  });

  it("does not require it on Android or desktop", () => {
    expect(needsHomeScreenInstall(ANDROID, false)).toBe(false);
    expect(needsHomeScreenInstall(DESKTOP, false)).toBe(false);
  });
});

describe("pushSupport", () => {
  const base = { hasServiceWorker: true, hasPushManager: true, hasNotification: true };

  it("is ok on Android with every API present", () => {
    expect(pushSupport({ ...base, userAgent: ANDROID, standalone: false })).toBe("ok");
  });

  it("asks iPhone users to install first", () => {
    expect(pushSupport({ ...base, userAgent: IPHONE, standalone: false })).toBe("install-first");
  });

  it("is unsupported when push APIs are missing on a desktop browser", () => {
    expect(
      pushSupport({ ...base, hasPushManager: false, userAgent: DESKTOP, standalone: false }),
    ).toBe("unsupported");
  });
});

describe("subscriptionFields", () => {
  it("extracts endpoint and keys", () => {
    expect(
      subscriptionFields({
        endpoint: "https://push.example/abc",
        keys: { p256dh: "P", auth: "A" },
      }),
    ).toEqual({ endpoint: "https://push.example/abc", p256dh: "P", auth: "A" });
  });

  it("returns null when a key is missing", () => {
    expect(subscriptionFields({ endpoint: "https://push.example/abc" })).toBeNull();
    expect(subscriptionFields(null)).toBeNull();
  });
});
