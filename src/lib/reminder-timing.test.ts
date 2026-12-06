import { describe, expect, it } from "vitest";
import { clockMinutes, isDue, localTime } from "./reminder-timing";

describe("localTime", () => {
  it("gives the date and minutes in the person's time zone", () => {
    // 2026-12-06 18:30 UTC is 19:30 in Lagos (UTC+1) and 10:30 in Los Angeles (UTC-8).
    const now = new Date("2026-12-06T18:30:00Z");
    expect(localTime(now, "Africa/Lagos")).toEqual({ date: "2026-12-06", minutes: 19 * 60 + 30 });
    expect(localTime(now, "America/Los_Angeles")).toEqual({
      date: "2026-12-06",
      minutes: 10 * 60 + 30,
    });
  });

  it("rolls the date over at local midnight", () => {
    // 2026-12-06 23:10 UTC is already 2026-12-07 in Lagos.
    const local = localTime(new Date("2026-12-06T23:10:00Z"), "Africa/Lagos");
    expect(local?.date).toBe("2026-12-07");
    expect(local?.minutes).toBe(10);
  });

  it("returns null for an unknown time zone", () => {
    expect(localTime(new Date(), "Not/AZone")).toBeNull();
  });
});

describe("clockMinutes", () => {
  it("reads both HH:MM and HH:MM:SS", () => {
    expect(clockMinutes("19:00")).toBe(1140);
    expect(clockMinutes("07:30:00")).toBe(450);
  });
});

describe("isDue", () => {
  it("is due at the set time and for 14 minutes after", () => {
    expect(isDue("19:00:00", 19 * 60)).toBe(true);
    expect(isDue("19:00:00", 19 * 60 + 14)).toBe(true);
  });

  it("is not due at 15 minutes after, or before the set time", () => {
    expect(isDue("19:00:00", 19 * 60 + 15)).toBe(false);
    expect(isDue("19:00:00", 18 * 60 + 59)).toBe(false);
  });

  it("handles a reminder set just after midnight", () => {
    expect(isDue("00:05:00", 0)).toBe(false);
    expect(isDue("23:55:00", 0)).toBe(true);
  });
});
