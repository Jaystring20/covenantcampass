import { describe, expect, it } from "vitest";
import { OUTCOMES, outcomeLabel } from "./relationship";

describe("relationship outcomes", () => {
  it("every outcome has a label and a hint", () => {
    for (const o of OUTCOMES) {
      expect(o.label.length).toBeGreaterThan(3);
      expect(o.hint.length).toBeGreaterThan(10);
    }
  });

  it("outcome ids are unique", () => {
    const ids = OUTCOMES.map((o) => o.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("falls back to the raw value for an unknown outcome", () => {
    expect(outcomeLabel("ended_clarity")).toBe("We found we aren't compatible");
    expect(outcomeLabel("something_new")).toBe("something_new");
  });
});
