// How a couple space can end. A peaceful ending after finding incompatibility is a success:
// it protects both people's peace and progress, so it is recorded as an outcome, not a failure.

export type Outcome = "ended_clarity" | "ended_mutual" | "ended_other";

export const OUTCOMES: { id: Outcome; label: string; hint: string }[] = [
  {
    id: "ended_clarity",
    label: "We found we aren't compatible",
    hint: "We were honest with each other and it ended peacefully. That is a successful courtship.",
  },
  {
    id: "ended_mutual",
    label: "We both chose to stop",
    hint: "We agreed to end things together.",
  },
  {
    id: "ended_other",
    label: "Something else",
    hint: "The reason doesn't fit either of the other two.",
  },
];

export function outcomeLabel(outcome: string): string {
  return OUTCOMES.find((o) => o.id === outcome)?.label ?? outcome;
}
