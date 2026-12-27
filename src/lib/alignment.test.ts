import { describe, it, expect } from "vitest";
import { buildAlignment, gapFlag } from "./alignment";
import { scoreForced, valuePoints, LOVE_DIMS_KEYS } from "./alignment.fixtures";

describe("alignment rules", () => {
  it("gap of 3 or more is a priority conversation", () => {
    expect(gapFlag(3)).toBe("priority");
    expect(gapFlag(2)).toBe("discuss");
    expect(gapFlag(1)).toBe("aligned");
  });

  it("ranking: rank 1 = 5 points, rank 5 = 1 point", () => {
    expect(valuePoints(["A", "B", "C", "D", "E"])).toEqual({ A: 5, B: 4, C: 3, D: 2, E: 1 });
  });

  it("forced-choice adds one point per selection", () => {
    const s = scoreForced(LOVE_DIMS_KEYS, { a: "time", b: "time", c: "words" });
    expect(s.primary).toBe("time");
    expect(s.scores["time"]).toBe(2);
  });

  it("flags Wheel of Life domains that differ by 3+", () => {
    const wheel = (sat: number) => ({
      domains: [{ id: "1", name: "Rest", satisfaction: sat, importance: 5 }],
    });
    const r = buildAlignment(
      { name: "A", answers: { wheel: wheel(8) } },
      { name: "B", answers: { wheel: wheel(5) } },
    );
    expect(r.wheel[0]!.flagged).toBe(true);
    const r2 = buildAlignment(
      { name: "A", answers: { wheel: wheel(8) } },
      { name: "B", answers: { wheel: wheel(6) } },
    );
    expect(r2.wheel[0]!.flagged).toBe(false);
  });

  it("detects Spender/Saver friction", () => {
    const money = (dim: "saver" | "spender") => ({
      likert: Object.fromEntries(
        Array.from({ length: 24 }, (_, i) => [
          `m${i + 1}`,
          (dim === "saver" ? i < 4 : i >= 4 && i < 8) ? 5 : 1,
        ]),
      ),
      layer2: {},
    });
    const r = buildAlignment(
      { name: "A", answers: { money: money("saver") } },
      { name: "B", answers: { money: money("spender") } },
    );
    expect(r.cards.some((c) => c.topic === "Money Personality")).toBe(true);
  });
});

describe("Wheel of Life matching", () => {
  it("pairs a default area by its fixed id even when a partner renamed it", () => {
    const me = {
      name: "A",
      answers: { wheel: { domains: [{ id: "d6", name: "Rest", satisfaction: 8, importance: 5 }] } },
    };
    const them = {
      name: "B",
      answers: {
        wheel: { domains: [{ id: "d6", name: "Sabbath rest", satisfaction: 4, importance: 5 }] },
      },
    };
    const r = buildAlignment(me, them);
    expect(r.wheel).toHaveLength(1);
    expect(r.wheel[0]!.shared).toBe(true);
    expect(r.wheel[0]!.flagged).toBe(true);
  });

  it("keeps a custom area separate unless the names match", () => {
    const me = {
      name: "A",
      answers: {
        wheel: { domains: [{ id: "c1", name: "Hobbies", satisfaction: 7, importance: 5 }] },
      },
    };
    const them = {
      name: "B",
      answers: {
        wheel: { domains: [{ id: "c9", name: "Hobby time", satisfaction: 7, importance: 5 }] },
      },
    };
    expect(buildAlignment(me, them).wheel).toHaveLength(2);
  });
});
