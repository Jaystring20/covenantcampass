import {
  FORCED_CONFIG,
  LIKERT_CONFIG,
  scoreForced,
  scoreLikert,
  valuePoints,
  dimLabel,
  type ForcedAnswers,
  type LikertAnswers,
  type ValuesAnswers,
  type WheelAnswers,
  type Scored,
  type Layer2Q,
} from "./frameworks";

export type Answers = Partial<Record<string, unknown>>;

/** Gap rule from PRD: 0–1 aligned, 2 worth discussing, 3+ priority conversation. */
export function gapFlag(gap: number): "aligned" | "discuss" | "priority" {
  const g = Math.abs(gap);
  return g >= 3 ? "priority" : g >= 2 ? "discuss" : "aligned";
}

export const MONEY_FRICTION: [string, string, string][] = [
  [
    "saver",
    "spender",
    "One of you finds safety in keeping money; the other finds joy in using it. Try a 'fun money' line for each of you, alongside an agreed savings target.",
  ],
  [
    "planner",
    "avoider",
    "One of you wants detail, the other feels weighed down by it. Try a 15-minute weekly money check-in with a single shared dashboard.",
  ],
  [
    "giver",
    "saver",
    "Generosity and security can pull against each other. Agree a giving percentage up front so neither has to negotiate each gift.",
  ],
  [
    "investor",
    "saver",
    "Growth and safety have different time horizons. Build the emergency fund first, then agree a risk level for investing.",
  ],
  [
    "spender",
    "planner",
    "Spontaneity meets structure. Build a flexible category into the budget that the spender owns outright.",
  ],
];
export const CONFLICT_FRICTION: [string, string, string][] = [
  [
    "competing",
    "avoiding",
    "One pushes forward while the other pulls away — the classic pursue/withdraw loop. Agree a 'pause word' and a specific time to return.",
  ],
  [
    "competing",
    "accommodating",
    "One partner may quietly give in too often. Build in a habit of asking, 'What do you actually want here?'",
  ],
  [
    "collaborating",
    "avoiding",
    "One wants to talk it all out; the other needs space first. Schedule the conversation instead of having it in the heat of the moment.",
  ],
  [
    "competing",
    "competing",
    "Two strong advocates can escalate fast. Take turns summarising each other's view before making your case.",
  ],
  [
    "avoiding",
    "avoiding",
    "Peace now can mean unresolved issues later. Set a monthly check-in to surface small things before they grow.",
  ],
];

function findFriction(table: [string, string, string][], a: string, b: string) {
  return table.find(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

type Person = { name: string; answers: Answers };

export type ConversationCard = {
  topic: string;
  title: string;
  prompt: string;
  bridge: string;
  severity: "discuss" | "priority";
};

function dialectLabels(qs: Layer2Q[], picked: Record<string, string> | undefined, dims: string[]) {
  return qs
    .filter((q) => !q.dim || dims.includes(q.dim))
    .map((q) => ({
      question: q.text,
      dim: q.dim,
      answer: q.options.find((o) => o.id === picked?.[q.id])?.label,
    }))
    .filter((x) => x.answer);
}

export function buildAlignment(me: Person, partner: Person) {
  const cards: ConversationCard[] = [];
  const strengths: string[] = [];

  /* Wheel */
  const wA = (me.answers["wheel"] as WheelAnswers | undefined)?.domains ?? [];
  const wB = (partner.answers["wheel"] as WheelAnswers | undefined)?.domains ?? [];
  // Default areas keep a fixed id (d0..d7), so they still pair up if one partner renames them.
  // Custom areas pair up by name, ignoring case and surrounding spaces.
  const isDefaultArea = (id: string) => /^d\d+$/.test(id);
  const sameArea = (x: { id: string; name: string }, y: { id: string; name: string }) =>
    (isDefaultArea(x.id) && x.id === y.id) ||
    x.name.trim().toLowerCase() === y.name.trim().toLowerCase();
  const pairs: {
    name: string;
    a?: (typeof wA)[number] | undefined;
    b?: (typeof wB)[number] | undefined;
  }[] = [];
  wA.forEach((a) => pairs.push({ name: a.name.trim(), a, b: wB.find((b) => sameArea(a, b)) }));
  wB.forEach((b) => {
    if (!wA.some((a) => sameArea(a, b))) pairs.push({ name: b.name.trim(), b });
  });
  const wheel = pairs.map(({ name, a, b }) => {
    const satGap = a && b ? Math.abs(a.satisfaction - b.satisfaction) : 0;
    const impGap = a && b ? Math.abs(a.importance - b.importance) : 0;
    return {
      name,
      mySat: a?.satisfaction ?? 0,
      theirSat: b?.satisfaction ?? 0,
      myImp: a?.importance ?? 0,
      theirImp: b?.importance ?? 0,
      satGap,
      impGap,
      shared: !!(a && b),
      flagged: satGap >= 3 || impGap >= 3,
    };
  });
  wheel.forEach((d) => {
    if (d.flagged) {
      cards.push({
        topic: "Wheel of Life",
        severity: "priority",
        title: `${d.name}: you see this area differently`,
        prompt:
          d.impGap >= 3
            ? `${me.name} rated the importance of ${d.name} ${d.myImp}/10; ${partner.name} rated it ${d.theirImp}/10. What makes this area matter (or matter less) to each of you?`
            : `${me.name} feels ${d.mySat}/10 satisfied with ${d.name}; ${partner.name} feels ${d.theirSat}/10. What would a "+2" look like for whoever is lower?`,
        bridge: `Pick one small, shared action in ${d.name} for the next 30 days and check in on it together.`,
      });
    } else if (d.shared && d.myImp >= 8 && d.theirImp >= 8)
      strengths.push(`You both deeply value ${d.name}.`);
  });

  /* Values */
  const vA = (me.answers["values"] as ValuesAnswers | undefined) ?? { shortlist: [], top5: [] };
  const vB = (partner.answers["values"] as ValuesAnswers | undefined) ?? {
    shortlist: [],
    top5: [],
  };
  const pA = valuePoints(vA.top5),
    pB = valuePoints(vB.top5);
  const sharedTop = vA.top5
    .filter((v) => vB.top5.includes(v))
    .map((v) => ({ value: v, points: pA[v]! + pB[v]! }))
    .sort((a, b) => b.points - a.points);
  const sharedShortlist = vA.shortlist.filter(
    (v) => vB.shortlist.includes(v) && !sharedTop.some((s) => s.value === v),
  );
  const onlyMine = vA.top5.filter((v) => !vB.shortlist.includes(v));
  const onlyTheirs = vB.top5.filter((v) => !vA.shortlist.includes(v));
  if (sharedTop.length)
    strengths.push(
      `You share ${sharedTop.length} of your top-5 core values: ${sharedTop.map((s) => s.value).join(", ")}.`,
    );
  if (onlyMine.length || onlyTheirs.length) {
    cards.push({
      topic: "Core Values",
      severity: sharedTop.length === 0 ? "priority" : "discuss",
      title: "Values each of you carries",
      prompt: `${onlyMine.length ? `${me.name}'s top values include ${onlyMine.join(", ")}. ` : ""}${onlyTheirs.length ? `${partner.name}'s include ${onlyTheirs.join(", ")}. ` : ""}Share a story of when each value became important to you.`,
      bridge:
        "Choose one of each other's values to honour intentionally this month, and say how you'll do it.",
    });
  }

  /* Love & Apology */
  const forced = (key: "love" | "apology") => {
    const cfg = FORCED_CONFIG[key];
    const a = me.answers[key] as ForcedAnswers | undefined,
      b = partner.answers[key] as ForcedAnswers | undefined;
    const sA = scoreForced(cfg.dims, a?.choices ?? {}),
      sB = scoreForced(cfg.dims, b?.choices ?? {});
    return {
      dims: cfg.dims,
      me: sA,
      them: sB,
      myDialects: dialectLabels(cfg.dialects, a?.dialects, [sA.primary, sA.secondary]),
      theirDialects: dialectLabels(cfg.dialects, b?.dialects, [sB.primary, sB.secondary]),
    };
  };
  const love = forced("love");
  const apology = forced("apology");
  const L = (k: string) => dimLabel(love.dims, k);
  if (love.me.primary === love.them.primary)
    strengths.push(`You both feel most loved through ${L(love.me.primary)}.`);
  else if (
    [love.them.primary, love.them.secondary].includes(love.me.primary) ||
    [love.me.primary, love.me.secondary].includes(love.them.primary)
  )
    strengths.push(
      "Your love languages overlap in your top two — you already speak some of each other's language.",
    );
  else
    cards.push({
      topic: "Love Languages",
      severity: "discuss",
      title: "Learning each other's language",
      prompt: `${me.name} feels most loved through ${L(love.me.primary)}; ${partner.name} through ${L(love.them.primary)}. Describe a recent moment you felt really loved.`,
      bridge: `Each of you name one specific, weekly way to show love in the other's language.`,
    });

  const A = (k: string) => dimLabel(apology.dims, k);
  const apologyFlags: string[] = [];
  const bottom = (s: Scored) => s.ranked.slice(-2);
  if (bottom(apology.me).includes(apology.them.primary))
    apologyFlags.push(
      `${partner.name} most needs ${A(apology.them.primary)}, which ${me.name} tends to rank low — easy to skip without noticing.`,
    );
  if (bottom(apology.them).includes(apology.me.primary))
    apologyFlags.push(
      `${me.name} most needs ${A(apology.me.primary)}, which ${partner.name} tends to rank low — easy to skip without noticing.`,
    );
  if (apology.me.primary === apology.them.primary)
    strengths.push(`You both need ${A(apology.me.primary)} for an apology to land.`);
  if (apologyFlags.length)
    cards.push({
      topic: "Apology Languages",
      severity: "priority",
      title: "What a real apology sounds like",
      prompt: `${apologyFlags.join(" ")} What words or actions would make an apology feel complete to you?`,
      bridge: "Write a two-line 'apology script' for each other using the other's primary need.",
    });

  /* Money & Conflict */
  const likert = (key: "money" | "conflict") => {
    const cfg = LIKERT_CONFIG[key];
    const a = me.answers[key] as LikertAnswers | undefined,
      b = partner.answers[key] as LikertAnswers | undefined;
    const sA = scoreLikert(cfg.dims, cfg.items, a?.likert ?? {}),
      sB = scoreLikert(cfg.dims, cfg.items, b?.likert ?? {});
    const dims = (s: Scored) =>
      cfg.l2Mode === "all" ? cfg.dims.map((d) => d.key) : [s.primary, s.secondary];
    return {
      dims: cfg.dims,
      me: sA,
      them: sB,
      myL2: dialectLabels(cfg.l2, a?.layer2, dims(sA)),
      theirL2: dialectLabels(cfg.l2, b?.layer2, dims(sB)),
    };
  };
  const money = likert("money");
  const conflict = likert("conflict");
  const moneyFriction = findFriction(MONEY_FRICTION, money.me.primary, money.them.primary);
  if (moneyFriction)
    cards.push({
      topic: "Money Personality",
      severity: "priority",
      title: `${dimLabel(money.dims, money.me.primary)} meets ${dimLabel(money.dims, money.them.primary)}`,
      prompt: `What did money feel like in the home you grew up in? How does that show up in how you each handle it now?`,
      bridge: moneyFriction[2],
    });
  else if (money.me.primary === money.them.primary)
    strengths.push(
      `You're both ${dimLabel(money.dims, money.me.primary)}s at heart — a shared money instinct.`,
    );
  else
    strengths.push(
      `Your money styles (${dimLabel(money.dims, money.me.primary)} and ${dimLabel(money.dims, money.them.primary)}) can complement each other.`,
    );

  const conflictFriction = findFriction(
    CONFLICT_FRICTION,
    conflict.me.primary,
    conflict.them.primary,
  );
  if (conflictFriction)
    cards.push({
      topic: "Conflict Style",
      severity: "priority",
      title: `${dimLabel(conflict.dims, conflict.me.primary)} + ${dimLabel(conflict.dims, conflict.them.primary)}`,
      prompt:
        "Think of a recent disagreement. What did each of you need in the first five minutes?",
      bridge: conflictFriction[2],
    });
  else
    strengths.push(
      `Your conflict styles (${dimLabel(conflict.dims, conflict.me.primary)} and ${dimLabel(conflict.dims, conflict.them.primary)}) give you a workable base for repair.`,
    );

  cards.sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "priority" ? -1 : 1));
  return {
    wheel,
    sharedTop,
    sharedShortlist,
    values: { mine: vA, theirs: vB },
    love,
    apology,
    apologyFlags,
    money,
    conflict,
    strengths,
    cards,
  };
}
