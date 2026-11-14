import { describe, expect, it } from "vitest";
import { NEXT, resolveDark, type ThemeChoice } from "./theme";

describe("resolveDark", () => {
  it("an explicit choice wins over the device setting", () => {
    expect(resolveDark("dark", false)).toBe(true);
    expect(resolveDark("light", true)).toBe(false);
  });

  it("follows the device when the choice is system", () => {
    expect(resolveDark("system", true)).toBe(true);
    expect(resolveDark("system", false)).toBe(false);
  });
});

describe("theme cycle", () => {
  it("visits every choice and returns to the start", () => {
    let c: ThemeChoice = "system";
    const seen = new Set<string>();
    for (let i = 0; i < 3; i++) {
      seen.add(c);
      c = NEXT[c];
    }
    expect(seen.size).toBe(3);
    expect(c).toBe("system");
  });
});
