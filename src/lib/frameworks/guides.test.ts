import { describe, expect, it } from "vitest";
import { MODULE_IDS } from "./index";
import { ASSESS_GUIDE, VISION_EXAMPLES } from "./guides";
import { VISION_FIELDS } from "./vision";

describe("assessment guidance", () => {
  it("every assessment has at least two steps and an example", () => {
    for (const id of MODULE_IDS) {
      expect(ASSESS_GUIDE[id].how.length).toBeGreaterThanOrEqual(2);
      expect(ASSESS_GUIDE[id].example.length).toBeGreaterThan(10);
    }
  });

  it("every Vision prompt has an example answer", () => {
    for (const f of VISION_FIELDS) expect(VISION_EXAMPLES[f.id]?.length ?? 0).toBeGreaterThan(10);
  });
});
