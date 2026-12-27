import { describe, expect, it } from "vitest";
import { matchArea, wheelChanges } from "./wheel";

const v = (domains: { id: string; name: string; satisfaction: number; importance: number }[]) => ({
  domains,
});

describe("wheelChanges", () => {
  it("reports satisfaction and importance changes", () => {
    const prev = v([{ id: "d0", name: "Faith", satisfaction: 5, importance: 7 }]);
    const last = v([{ id: "d0", name: "Faith", satisfaction: 8, importance: 9 }]);
    expect(wheelChanges(prev, last)).toEqual(["Faith 5 → 8", "Faith importance 7 → 9"]);
  });

  it("is empty when nothing changed", () => {
    const same = v([{ id: "d1", name: "Finances", satisfaction: 4, importance: 6 }]);
    expect(wheelChanges(same, same)).toEqual([]);
  });

  it("matches a renamed default area by its id", () => {
    const prev = v([{ id: "d4", name: "Health", satisfaction: 3, importance: 5 }]);
    const last = v([{ id: "d4", name: "Physical health", satisfaction: 6, importance: 5 }]);
    expect(wheelChanges(prev, last)).toEqual(["Physical health 3 → 6"]);
  });

  it("skips areas that are new in the latest version", () => {
    const prev = v([{ id: "d0", name: "Faith", satisfaction: 5, importance: 5 }]);
    const last = v([{ id: "c1", name: "Hobbies", satisfaction: 9, importance: 9 }]);
    expect(wheelChanges(prev, last)).toEqual([]);
  });
});

describe("matchArea", () => {
  it("does not match a custom area by id alone", () => {
    const list = [{ id: "c1", name: "Hobbies", satisfaction: 1, importance: 1 }];
    expect(
      matchArea(list, { id: "c1", name: "Pottery", satisfaction: 1, importance: 1 }),
    ).toBeUndefined();
  });
});

describe("wheelToCsv", () => {
  it("writes one row per area per version, with a header", async () => {
    const { wheelToCsv } = await import("./wheel");
    const csv = wheelToCsv([
      {
        at: "2026-01-05T10:00:00Z",
        answers: { domains: [{ id: "d0", name: 'Faith, "hope"', satisfaction: 6, importance: 9 }] },
      },
    ]);
    expect(csv.split("\r\n")[0]).toBe('"Date","Area","Satisfaction (1-10)","Importance (1-10)"');
    expect(csv.split("\r\n")[1]).toBe('"2026-01-05","Faith, ""hope""","6","9"');
  });
});
