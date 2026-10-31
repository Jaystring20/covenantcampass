import { buildPairs, opts, type Dim, type Layer2Q } from "./types";

export const APOLOGY_DIMS: Dim[] = [
  { key: "regret", label: "Expressing Regret", short: "Regret", description: "Hearing genuine sorrow for the hurt caused." },
  { key: "responsibility", label: "Accepting Responsibility", short: "Responsibility", description: "A clear 'I was wrong' without excuses." },
  { key: "restitution", label: "Making Restitution", short: "Restitution", description: "Effort to make things right." },
  { key: "change", label: "Genuine Change", short: "Change", description: "A plan and follow-through so it doesn't repeat." },
  { key: "forgiveness", label: "Requesting Forgiveness", short: "Forgiveness", description: "Being asked, humbly, to forgive." },
];

const BANK: Record<string, string[]> = {
  regret: [
    "They tell me they're truly sorry for how it made me feel.",
    "I can see in their face that they feel the hurt too.",
    "They name the specific way they hurt me.",
    "They say 'I hate that I caused you pain.'",
    "They don't rush past my feelings to fix things.",
    "They apologise sincerely, not defensively.",
    "They acknowledge the impact, not just their intention.",
    "Their tone is soft and genuinely remorseful.",
  ],
  responsibility: [
    "They say plainly, 'I was wrong.'",
    "They don't add 'but' to their apology.",
    "They own their part without blaming me.",
    "They admit the mistake before I point it out.",
    "They don't make excuses about stress or timing.",
    "They take ownership even when it's uncomfortable.",
    "They say 'That was my fault.'",
    "They stop defending themselves and just own it.",
  ],
  restitution: [
    "They ask, 'What can I do to make this right?'",
    "They do something concrete to repair the damage.",
    "They go out of their way to show care afterwards.",
    "They replace or fix what was broken.",
    "They make up for lost time with intention.",
    "They show love in my language to rebuild trust.",
    "They put in effort, not just words.",
    "They offer a gesture that shows they understand the cost.",
  ],
  change: [
    "They tell me exactly what they'll do differently next time.",
    "They make a plan so it doesn't happen again.",
    "I see real change in their behaviour over the next weeks.",
    "They ask me to help them notice if it starts again.",
    "They follow through on what they promised.",
    "They seek help or tools to grow in that area.",
    "They check in later on how the change is going.",
    "They don't repeat the same mistake.",
  ],
  forgiveness: [
    "They ask me, 'Will you forgive me?'",
    "They give me space to decide, without pressure.",
    "They don't assume all is fine just because they apologised.",
    "They wait humbly for my answer.",
    "They ask how they can earn my trust back.",
    "They let me say when I'm ready.",
    "They treat forgiveness as my gift to give.",
    "They ask, rather than demand, that we move on.",
  ],
};

export const APOLOGY_PAIRS = buildPairs("ap", APOLOGY_DIMS.map((d) => d.key), BANK, 2); // 20 pairs

export const APOLOGY_DIALECTS: Layer2Q[] = [
  { id: "ar1", dim: "regret", text: "What makes regret feel real to you?", options: opts("Specific words about my hurt", "Seeing their emotion", "Apologising soon after") },
  { id: "ar2", dim: "regret", text: "What undermines it most?", options: opts("Rushing to move on", "A flat or casual tone", "A generic 'sorry'") },
  { id: "ac1", dim: "responsibility", text: "Which phrase matters most?", options: opts("'I was wrong'", "'It was my fault'", "'There's no excuse'") },
  { id: "ac2", dim: "responsibility", text: "What signals real ownership?", options: opts("Owning it before I raise it", "No 'but' attached", "Naming exactly what they did") },
  { id: "as1", dim: "restitution", text: "What kind of repair helps most?", options: opts("Practical fixing", "Extra love in my love language", "Asking me what I need") },
  { id: "as2", dim: "restitution", text: "When should it happen?", options: opts("Right away", "Over the following days") },
  { id: "ag1", dim: "change", text: "What convinces you change is real?", options: opts("A specific plan", "Consistent follow-through", "Inviting accountability") },
  { id: "ag2", dim: "change", text: "How long until you trust it?", options: opts("A few days", "A few weeks", "Months of consistency") },
  { id: "af1", dim: "forgiveness", text: "How should forgiveness be asked?", options: opts("A direct question", "Humbly, with no pressure", "Together in prayer or reflection") },
  { id: "af2", dim: "forgiveness", text: "What do you need after being asked?", options: opts("Space to decide", "Closeness while I process") },
];
