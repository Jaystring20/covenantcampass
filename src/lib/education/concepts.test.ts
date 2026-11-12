import { describe, expect, it } from "vitest";
import { CONCEPT_CARDS } from "./concepts";
import { MODULE_IDS } from "../frameworks";

describe("concept cards", () => {
  it("every card has a title, summary, takeaway, practice steps and reflection questions", () => {
    for (const c of CONCEPT_CARDS) {
      expect(c.title.length).toBeGreaterThan(3);
      expect(c.summary.length).toBeGreaterThan(40);
      expect(c.takeaway.length).toBeGreaterThan(10);
      expect(c.practice.length).toBeGreaterThanOrEqual(2);
      expect(c.reflect.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("card ids are unique", () => {
    const ids = CONCEPT_CARDS.map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("related modules point at real assessments", () => {
    for (const c of CONCEPT_CARDS) {
      if (c.relatedModule) expect(MODULE_IDS).toContain(c.relatedModule);
    }
  });
});
