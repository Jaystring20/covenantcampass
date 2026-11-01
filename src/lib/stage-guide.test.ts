import { describe, expect, it } from "vitest";
import { stageGuide } from "./stage-guide";

describe("stageGuide", () => {
  it("returns dating guidance for intentional dating", () => {
    expect(stageGuide("dating").label).toBe("Intentional dating");
  });
  it("falls back to engaged for unknown stages", () => {
    expect(stageGuide("unknown").label).toBe("Engaged");
  });
});
