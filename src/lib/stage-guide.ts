export type Stage = "dating" | "courting" | "engaged" | "married";

export type StageGuide = {
  label: string;
  focus: string;
  questions: string[];
  nextStep: string;
};

export const STAGE_GUIDES: Record<Stage, StageGuide> = {
  dating: {
    label: "Intentional dating",
    focus: "Discernment: are our foundations aligned enough to pursue marriage?",
    questions: [
      "What does your walk with God look like day to day, not just on Sundays?",
      "Which of your top values would be a non-negotiable in a spouse?",
      "What are you building toward in the next five years, and where does marriage fit?",
      "Where did our results surprise you, and what would you like to understand better?",
    ],
    nextStep: "If your foundations align, talk openly about a mutual decision to move into courtship, and invite a trusted pastor or mentor in.",
  },
  courting: {
    label: "Courtship",
    focus: "Preparation: can we build a shared life and handle hard things well?",
    questions: [
      "How were money, conflict and forgiveness handled in your family growing up?",
      "Looking at our conflict styles, what would a healthy repair look like for us?",
      "What expectations do we each have about roles, children and extended family?",
      "Which gap from our results should we bring to a pastor or counselor?",
    ],
    nextStep: "Agree on boundaries, address priority gaps with a mentor, and pray together about engagement.",
  },
  engaged: {
    label: "Engaged",
    focus: "Planning: turning shared values into concrete first-year plans.",
    questions: [
      "What would our first-year budget and giving plan look like?",
      "How will we protect rest, romance and faith in our first year?",
      "Which of our money styles will need the most grace, and how?",
      "What traditions do we want to start as a new family?",
    ],
    nextStep: "Turn each priority conversation into a written agreement and review it in premarital counseling.",
  },
  married: {
    label: "Married",
    focus: "Stewardship and renewal: growing what's working and repairing what's drifted.",
    questions: [
      "Which Wheel of Life area has drifted most since we last checked in?",
      "When did you last feel truly loved by me, and what was I doing?",
      "Is there an apology still owed between us?",
      "What is one shared goal we want to pursue in the next 90 days?",
    ],
    nextStep: "Pick one priority area, set a small goal, and check in again in a month.",
  },
};

export function stageGuide(stage: string | null | undefined): StageGuide {
  return STAGE_GUIDES[(stage as Stage)] ?? STAGE_GUIDES.engaged;
}
