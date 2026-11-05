import { describe, expect, it } from "vitest";
import { GRADUATION } from "./index";

const ORDER = ["dating", "courting", "engaged", "married"];

describe("GRADUATION", () => {
  it("each stage graduates to the next one in order", () => {
    for (const [stage, g] of Object.entries(GRADUATION)) {
      const i = ORDER.indexOf(stage);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(g.next).toBe(ORDER[i + 1]);
      expect(g.nextLabel.length).toBeGreaterThan(0);
    }
  });

  it("married has no further stage to graduate to", () => {
    expect(GRADUATION["married"]).toBeUndefined();
  });

  it("every checklist has at least one item", () => {
    for (const g of Object.values(GRADUATION)) expect(g.checklist.length).toBeGreaterThan(0);
  });
});
