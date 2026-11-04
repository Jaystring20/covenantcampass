import { describe, expect, it } from "vitest";
import { stageModules } from "./index";
describe("stageModules", () => {
  it("dating unlocks 3 foundational assessments", () => expect(stageModules("dating")).toEqual(["wheel", "values", "vision"]));
  it("courtship adds love, apology and conflict", () => expect(stageModules("courting")).toHaveLength(6));
  it("money is only for engaged and married", () => {
    expect(stageModules("courting")).not.toContain("money");
    expect(stageModules("engaged")).toContain("money");
    expect(stageModules("married")).toHaveLength(7);
  });
});
