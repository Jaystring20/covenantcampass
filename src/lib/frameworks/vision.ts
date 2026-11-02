export type VisionAnswers = {
  fields: Record<string, string>;
  strengths: string[];
  strengthNote?: string;
};

export const VISION_FIELDS: { id: string; label: string; hint: string }[] = [
  { id: "calling", label: "My sense of purpose and calling", hint: "What do you believe God has placed you here to do?" },
  { id: "five_years", label: "My life in five years", hint: "Faith, work, family, health, where you live." },
  { id: "goals", label: "My top three goals this year", hint: "Be concrete — what will be different by December?" },
  { id: "non_negotiables", label: "My non-negotiables in a spouse and marriage", hint: "Things you will not compromise on." },
  { id: "growth", label: "Where I'm still growing", hint: "Honest areas you are working on." },
];

export const STRENGTH_OPTIONS = [
  "Faithful in prayer", "Patient", "Generous", "Honest", "Disciplined", "Great listener",
  "Encourager", "Wise with money", "Hard-working", "Humble", "Joyful", "Servant-hearted",
  "Calm under pressure", "Forgiving", "Creative", "Leads well", "Keeps promises", "Hospitable",
];
export const STRENGTH_MIN = 3;
export const STRENGTH_MAX = 5;

export function visionComplete(a: VisionAnswers | undefined): boolean {
  if (!a) return false;
  const filled = VISION_FIELDS.filter((f) => (a.fields?.[f.id] ?? "").trim().length > 0).length;
  const n = a.strengths?.length ?? 0;
  return filled >= 3 && n >= STRENGTH_MIN && n <= STRENGTH_MAX;
}
