import { describe, expect, it } from "vitest";
import {
  DAILY_PRACTICES,
  currentStreak,
  levelFor,
  shiftDay,
  weekStart,
  WEEKLY_REVIEW,
} from "./practice";

describe("practice definitions", () => {
  it("every practice has a title and a detail", () => {
    for (const p of [...DAILY_PRACTICES, WEEKLY_REVIEW]) {
      expect(p.title.length).toBeGreaterThan(3);
      expect(p.detail.length).toBeGreaterThan(10);
    }
  });

  it("practice keys are unique", () => {
    const keys = [...DAILY_PRACTICES.map((p) => p.key), WEEKLY_REVIEW.key];
    expect(new Set(keys).size).toBe(keys.length);
  });
});

describe("currentStreak", () => {
  it("counts consecutive days ending today", () => {
    expect(currentStreak(["2026-11-10", "2026-11-11", "2026-11-12"], "2026-11-12")).toBe(3);
  });

  it("keeps the streak alive until the day is over", () => {
    expect(currentStreak(["2026-11-10", "2026-11-11"], "2026-11-12")).toBe(2);
  });

  it("breaks after a missed day", () => {
    expect(currentStreak(["2026-11-08", "2026-11-10", "2026-11-11"], "2026-11-12")).toBe(2);
  });

  it("is zero with no check-ins", () => {
    expect(currentStreak([], "2026-11-12")).toBe(0);
  });
});

describe("levelFor", () => {
  it("starts at level 1 and rises every 10 check-ins", () => {
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(9).level).toBe(1);
    expect(levelFor(10).level).toBe(2);
    expect(levelFor(10).intoLevel).toBe(0);
    expect(levelFor(15).progress).toBe(0.5);
  });
});

describe("dates", () => {
  it("weekStart returns the Monday of the week", () => {
    expect(weekStart("2026-11-12")).toBe("2026-11-09"); // Thursday -> Monday
    expect(weekStart("2026-11-09")).toBe("2026-11-09"); // Monday stays
    expect(weekStart("2026-11-15")).toBe("2026-11-09"); // Sunday -> same Monday
  });

  it("shiftDay moves across month ends", () => {
    expect(shiftDay("2026-11-01", -1)).toBe("2026-10-31");
  });
});
