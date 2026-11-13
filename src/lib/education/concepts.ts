// Original explainer cards. Written for Covenant Compass; they are not reproduced from any published course.
// Each card gives a short orientation before someone starts the matching assessment or conversation.

export type ConceptCard = {
  id: string;
  title: string;
  summary: string;
  practice: string[];
  reflect: string[];
  takeaway: string;
  relatedModule?: "love" | "apology" | "conflict" | "values" | "vision" | "wheel" | "money";
};

export const CONCEPT_CARDS: ConceptCard[] = [
  {
    id: "listening",
    title: "Listening to understand",
    summary:
      "Most arguments are not about the topic. They start when one person feels unheard. Listening to understand means you are trying to grasp what your partner means and feels before you explain your own side.",
    practice: [
      "Put the phone face down and look at your partner while they talk.",
      "Let them finish before you respond, even when you already disagree.",
      "Reflect back what you heard, in your own words, and ask if you got it right.",
      "Name the feeling you noticed, without deciding whether it is justified.",
    ],
    reflect: [
      "When did I last feel fully heard by my partner, and what made it work?",
      "What do I usually do while my partner is still speaking?",
    ],
    takeaway:
      "Feeling understood usually comes before agreeing. Settle the first before arguing the second.",
  },
  {
    id: "respect",
    title: "Respect in everyday choices",
    summary:
      "Respect shows up in small, repeated behaviour rather than in grand gestures. It means honouring your partner's dignity and boundaries, including when you would have chosen differently.",
    practice: [
      "Disagree about the issue, not about the person.",
      "Ask how your partner feels before offering a fix.",
      "Speak about your partner with the same care you would use in their presence.",
      "Treat their 'no' as seriously as their 'yes'.",
    ],
    reflect: [
      "Where in the last week did I dismiss a feeling instead of acknowledging it?",
      "Do I speak about my partner in private in a way I would be comfortable with them hearing?",
    ],
    takeaway: "Respect is built in ordinary moments. Those are the moments a partner remembers.",
  },
  {
    id: "values",
    title: "Values and non-negotiables",
    summary:
      "Values are what matter most to you when you choose how to live. Non-negotiables are what you will not accept in a relationship. Knowing both lets you judge compatibility early, before attachment makes it harder to see clearly.",
    practice: [
      "Write down five things you are willing to sacrifice for, and five you would not trade away.",
      "Separate preferences (nice to have) from non-negotiables (deal-breakers).",
      "Notice which of your values your partner shares, and where you differ.",
    ],
    reflect: [
      "Which of my values have I never said out loud to a partner?",
      "What would I need to see in the first year of a relationship to trust this direction?",
    ],
    takeaway:
      "Clear non-negotiables protect you. They are not a checklist to win, but a boundary to respect.",
    relatedModule: "values",
  },
  {
    id: "love-languages",
    title: "How people receive love",
    summary:
      "People tend to feel most loved through particular kinds of attention. Naming the kinds helps you stop guessing. The five commonly described areas are words of affirmation, quality time, thoughtful gifts, practical help, and physical closeness.",
    practice: [
      "Take the love-language assessment on your own, then compare results with your partner.",
      "Ask your partner which two gestures from the last month made them feel most cared for.",
      "Choose one gesture in their top area this week, and notice their reaction.",
    ],
    reflect: [
      "Which gesture would make me feel most loved, and do I ever ask for it directly?",
      "Am I giving love in the way I would like to receive it, or in the way my partner needs?",
    ],
    takeaway:
      "You can love someone well and still miss them if you speak a different language. Translate on purpose.",
    relatedModule: "love",
  },
  {
    id: "apology",
    title: "What makes an apology land",
    summary:
      "An apology can be sincere and still fail to repair anything, because people need different parts of an apology. Some need the hurt named, some need ownership, some need a change in behaviour, and some need to be asked for forgiveness.",
    practice: [
      "Name the specific hurt, not only the general 'I'm sorry'.",
      "Own your part without adding 'but' or a reason that shifts blame.",
      "Describe one concrete change you will make, and follow through.",
      "Ask whether there is anything else that would help, rather than assuming the job is done.",
    ],
    reflect: [
      "When I am hurt, which part of an apology do I most need?",
      "Do my apologies usually include all the parts my partner needs?",
    ],
    takeaway: "Repair depends on the receiver as much as the giver. Ask what would help.",
    relatedModule: "apology",
  },
  {
    id: "conflict",
    title: "Your conflict style",
    summary:
      "Under pressure, people tend to fall into a familiar pattern: directness, withdrawal, pleasing, or sharp words. None is a fixed personality trait. Seeing your default lets you choose a different response when it matters.",
    practice: [
      "Notice the first sign you are getting tense, such as a tight jaw, a shorter reply, or the urge to leave the room.",
      "Pause for a short, agreed time-out, then return to the topic.",
      "Use 'I' statements that describe your experience rather than your partner's motives.",
      "Agree on a repair step before the conversation ends.",
    ],
    reflect: [
      "What do I typically do in the first two minutes of a disagreement?",
      "What would a repaired conflict look like in our relationship?",
    ],
    takeaway:
      "Disagreement is normal. What matters is whether you can return to each other afterwards.",
    relatedModule: "conflict",
  },
  {
    id: "vision",
    title: "Vision before commitment",
    summary:
      "A vision is a clear, personal picture of the life you are moving toward. Writing one before a relationship deepens gives you a reference point for decisions, and a way to notice whether another person fits that direction.",
    practice: [
      "Describe your life in five years in concrete terms: work, home, community, faith, and rest.",
      "Name the strengths you bring and the ones you hope a partner brings.",
      "Compare your vision with your partner's, and mark where they overlap and where they diverge.",
    ],
    reflect: [
      "Would my vision still make sense if this relationship did not continue?",
      "Where do our visions point in different directions, and can we live with that?",
    ],
    takeaway:
      "A vision keeps you oriented. It is also what lets you say honestly that two people are not heading the same way.",
    relatedModule: "vision",
  },
  {
    id: "courtship-purpose",
    title: "What courtship is for",
    summary:
      "Courtship is a period for testing credibility and compatibility. Its purpose is to learn whether two people can build something healthy, not to guarantee a wedding. A relationship that ends with honest clarity about incompatibility has done its job.",
    practice: [
      "Set a few clear questions to answer during the courtship, such as values, finances, family, and faith.",
      "Check in regularly on whether each question is being answered honestly.",
      "If you find a serious incompatibility, talk about it openly and decide together how to close the chapter well.",
    ],
    reflect: [
      "What would count as a successful courtship for me, even if it did not end in marriage?",
      "What did I learn about myself in my last relationship that I want to carry forward?",
    ],
    takeaway:
      "Ending well protects both people. Clarity is a good outcome, and it deserves to be recorded as one.",
  },
  {
    id: "personal-history",
    title: "Your own relationship history",
    summary:
      "Each relationship teaches you something about yourself, even when it ends. Keeping a private record of what you learned lets you approach the next relationship with more awareness, while still meeting the new person as they are.",
    practice: [
      "After a relationship ends, write three things you learned about yourself and three things you would do differently.",
      "Keep this reflection private. Share it only when you choose, with a person you trust.",
      "Before a new relationship, read your notes and decide which lessons to apply.",
    ],
    reflect: [
      "What pattern have I noticed across my relationships, and is it one I want to change?",
      "What would I need from a partner to feel safe sharing my history with them?",
    ],
    takeaway: "Your history belongs to you. You decide what to share, and when.",
  },
];
