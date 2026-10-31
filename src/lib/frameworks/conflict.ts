import { opts, type Dim, type Layer2Q, type LikertItem } from "./types";

export const CONFLICT_DIMS: Dim[] = [
  { key: "competing", label: "Competing", short: "Competing", description: "Stands firm to reach a good outcome." },
  { key: "collaborating", label: "Collaborating", short: "Collaborating", description: "Works it through until both win." },
  { key: "compromising", label: "Compromising", short: "Compromising", description: "Meets in the middle to move forward." },
  { key: "avoiding", label: "Avoiding", short: "Avoiding", description: "Steps back to keep the peace or cool off." },
  { key: "accommodating", label: "Accommodating", short: "Accommodating", description: "Yields to protect the relationship." },
];

const RAW: [string, string][] = [
  ["competing", "When I'm sure I'm right, I keep pressing my point."],
  ["collaborating", "I want us to keep talking until we both feel heard."],
  ["compromising", "I'm happy to meet halfway to settle things."],
  ["avoiding", "I often need to step away before I can talk."],
  ["accommodating", "I'll often give in to keep the peace."],
  ["competing", "It's hard for me to drop a disagreement before it's settled my way."],
  ["collaborating", "I try to uncover what's really driving a disagreement."],
  ["compromising", "Giving a little to get a little feels fair to me."],
  ["avoiding", "I'd rather let small issues go than raise them."],
  ["accommodating", "My partner's feelings matter more to me than being right."],
  ["competing", "I argue firmly for what I believe is best."],
  ["collaborating", "I look for solutions that fully meet both our needs."],
  ["compromising", "A quick, fair middle ground beats a long debate."],
  ["avoiding", "Tense conversations make me shut down."],
  ["accommodating", "I go along with their preference even when I disagree."],
  ["competing", "I'd rather win an argument than let it go."],
  ["collaborating", "I'm willing to take time to solve things properly."],
  ["compromising", "I suggest trade-offs when we're stuck."],
  ["avoiding", "I tend to postpone hard discussions."],
  ["accommodating", "I apologise first even when it isn't my fault."],
];
export const CONFLICT_ITEMS: LikertItem[] = RAW.map(([dim, text], i) => ({ id: `c${i + 1}`, dim, text }));

export const CONFLICT_L2: Layer2Q[] = [
  { id: "cr1", text: "After a disagreement, what helps you reconnect first?", options: opts("Talking it through", "A little space, then talk", "A hug or touch", "Gentle humour") },
  { id: "cr2", text: "How long do you usually need before you're ready to resolve?", options: opts("Right away", "About an hour", "Until the next day") },
  { id: "cr3", text: "What tells you 'we're okay' again?", options: opts("Hearing 'we're good'", "Things feeling normal again", "Praying or reflecting together") },
  { id: "cr4", text: "If one of you needs a break, what should happen?", options: opts("Agree on a time to come back", "A short check-in text", "Stay close, talk later") },
];
