import { opts, type Dim, type Layer2Q, type LikertItem } from "./types";

export const MONEY_DIMS: Dim[] = [
  { key: "saver", label: "Saver", short: "Saver", description: "Finds security in building reserves." },
  { key: "spender", label: "Spender", short: "Spender", description: "Enjoys using money for experiences and things now." },
  { key: "giver", label: "Giver", short: "Giver", description: "Finds joy in generosity toward others." },
  { key: "planner", label: "Planner", short: "Planner", description: "Likes budgets, systems and goals." },
  { key: "avoider", label: "Avoider", short: "Avoider", description: "Prefers not to think about money details." },
  { key: "investor", label: "Investor", short: "Investor", description: "Sees money as a tool to grow over time." },
];

const RAW: [string, string][] = [
  ["saver", "I feel calmer when a good chunk of money is set aside."],
  ["saver", "I'd rather go without than dip into savings."],
  ["saver", "I look for the cheapest option before buying."],
  ["saver", "Unexpected money usually goes straight into savings."],
  ["spender", "Buying something nice lifts my mood."],
  ["spender", "Life is short; I'd rather enjoy money than hoard it."],
  ["spender", "I sometimes buy things on impulse."],
  ["spender", "I'm happy to pay more for a better experience."],
  ["giver", "Being generous is one of my favourite uses of money."],
  ["giver", "I find it hard to say no when someone asks for help."],
  ["giver", "I give regularly, even when money is tight."],
  ["giver", "I'd rather treat others than treat myself."],
  ["planner", "I keep track of where my money goes each month."],
  ["planner", "I like having written financial goals."],
  ["planner", "Unplanned expenses stress me out."],
  ["planner", "I enjoy making or refining a budget."],
  ["avoider", "I put off opening bills or bank statements."],
  ["avoider", "Money conversations make me want to change the subject."],
  ["avoider", "I'm not sure exactly how much is in my accounts."],
  ["avoider", "I'd prefer someone else handled the finances."],
  ["investor", "I think a lot about growing money over the long term."],
  ["investor", "I'm comfortable taking calculated financial risks."],
  ["investor", "I'd rather invest than let money sit in an account."],
  ["investor", "I read or learn about building wealth or businesses."],
];
// interleave dimensions so items don't cluster
export const MONEY_ITEMS: LikertItem[] = RAW.map(([dim, text], i) => ({ id: `m${i + 1}`, dim, text })).sort(
  (a, b) => (+a.id.slice(1) - 1) % 4 - ((+b.id.slice(1) - 1) % 4) || +a.id.slice(1) - +b.id.slice(1),
);

export const MONEY_L2: Layer2Q[] = [
  { id: "ms1", dim: "saver", text: "What are you saving for, at heart?", options: opts("Emergency security", "A specific goal", "Future freedom") },
  { id: "ms2", dim: "saver", text: "How does spending on yourself feel?", options: opts("A bit guilty", "Fine if planned", "Rarely worth it") },
  { id: "mp1", dim: "spender", text: "Where does money tend to go?", options: opts("Experiences and travel", "Things for home or self", "Food and outings") },
  { id: "mp2", dim: "spender", text: "What usually triggers spending?", options: opts("Celebrating", "Stress relief", "A good deal") },
  { id: "mg1", dim: "giver", text: "Who do you most love giving to?", options: opts("Church or faith causes", "Extended family", "Friends in need", "Charities and causes") },
  { id: "mg2", dim: "giver", text: "How do you prefer to give?", options: opts("Planned, regular giving", "Spontaneous as needs arise") },
  { id: "ml1", dim: "planner", text: "Your planning style?", options: opts("Detailed budget categories", "Big-picture goals", "Apps and automation") },
  { id: "ml2", dim: "planner", text: "When plans break, you…", options: opts("Adjust quickly", "Feel anxious", "Re-plan from scratch") },
  { id: "ma1", dim: "avoider", text: "What makes money hard to face?", options: opts("It feels overwhelming", "Past money pain", "It just isn't interesting") },
  { id: "ma2", dim: "avoider", text: "What would help most?", options: opts("Partner leads, I'm kept informed", "One simple weekly check", "Learning together") },
  { id: "mi1", dim: "investor", text: "What draws you most?", options: opts("Markets and funds", "Business ventures", "Property or land") },
  { id: "mi2", dim: "investor", text: "Your risk comfort?", options: opts("Cautious and steady", "Moderate", "Bold for bigger upside") },
];
