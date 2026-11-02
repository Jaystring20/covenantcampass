export type ModuleId = "wheel" | "values" | "love" | "apology" | "money" | "conflict" | "vision";
export type Dim = { key: string; label: string; short: string; description: string };
export type ChoiceOption = { id: string; label: string };
export type Layer2Q = { id: string; dim?: string; text: string; options: ChoiceOption[] };
export type ForcedPair = { id: string; a: { dim: string; text: string }; b: { dim: string; text: string } };
export type LikertItem = { id: string; dim: string; text: string };
export type WheelDomain = { id: string; name: string; satisfaction: number; importance: number };
export type WheelAnswers = { domains: WheelDomain[] };
export type ValuesAnswers = { shortlist: string[]; top5: string[] };
export type ForcedAnswers = { choices: Record<string, string>; dialects: Record<string, string> };
export type LikertAnswers = { likert: Record<string, number>; layer2: Record<string, string> };

export function opts(...labels: string[]) {
  return labels.map((label) => ({ id: label.toLowerCase().replace(/[^a-z0-9]+/g, "_"), label }));
}

export function buildPairs(prefix: string, dims: string[], bank: Record<string, string[]>, rounds: number): ForcedPair[] {
  const combos: [string, string][] = [];
  for (let i = 0; i < dims.length; i++) for (let j = i + 1; j < dims.length; j++) combos.push([dims[i]!, dims[j]!]);
  const used: Record<string, number> = {};
  const next = (d: string) => { const b = bank[d]!; used[d] = (used[d] ?? -1) + 1; return b[used[d] % b.length]!; };
  const pairs: ForcedPair[] = [];
  for (let r = 0; r < rounds; r++) {
    combos.forEach(([x, y], ci) => {
      const [d1, d2] = (ci + r) % 2 ? [y, x] : [x, y];
      pairs.push({ id: `${prefix}${pairs.length + 1}`, a: { dim: d1, text: next(d1) }, b: { dim: d2, text: next(d2) } });
    });
  }
  // shuffle deterministically so the same pairing doesn't repeat back-to-back (7 is coprime to 20 and 30)
  return pairs.map((_, i) => pairs[(i * 7) % pairs.length]!);
}
