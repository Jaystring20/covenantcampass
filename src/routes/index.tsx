import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Sparkles, MessagesSquare, Sprout, Heart, LineChart, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/AppHeader";
import { MODULES } from "@/lib/frameworks";
import { STAGE_GUIDES } from "@/lib/stage-guide";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Covenant Compass — A trellis for a love that keeps growing" },
      { name: "description", content: "Covenant Compass helps couples talk honestly about faith, money, conflict and the future, from intentional dating through marriage and the years after." },
      { property: "og:title", content: "Covenant Compass — A trellis for a love that keeps growing" },
      { property: "og:description", content: "Private assessments, a mutual reveal, and guided conversations for every stage of a relationship." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: Sprout, t: "Start your couple space", d: "Choose where you are: intentional dating, courtship, engaged, or married. Invite your partner with a six-character code." },
  { icon: Lock, t: "Take your assessments privately", d: "Each of you works through the assessments that fit your stage, at your own pace. Your answers stay yours." },
  { icon: Heart, t: "Tap Ready to Reveal together", d: "When you've both finished, you each tap to unlock your results. They open for both of you at the same moment." },
  { icon: MessagesSquare, t: "Talk it through", d: "Shared strengths come first. Then you see where you differ, with a conversation card and a bridge idea for each difference." },
  { icon: LineChart, t: "Grow to the next stage", d: "When you're both ready, you work through a short checklist and tap to move on. Your growth history keeps the story." },
] as const;

const STAGES = [
  { id: "dating", label: "Intentional dating", focus: STAGE_GUIDES.dating.focus },
  { id: "courting", label: "Courtship", focus: STAGE_GUIDES.courting.focus },
  { id: "engaged", label: "Engaged", focus: STAGE_GUIDES.engaged.focus },
  { id: "married", label: "Married", focus: STAGE_GUIDES.married.focus },
] as const;

const FAQ = [
  { q: "Do we both need an account?", a: "Yes. Each of you signs up. One of you creates the couple space, and the other joins with the invite code." },
  { q: "Can we start before we're engaged?", a: "Yes. Choose intentional dating and the assessments fit that stage. The questions change as you move forward together." },
  { q: "Can we change our answers later?", a: "Yes. Retaking an assessment saves your current answers to your private history first, so you can see how you've changed." },
  { q: "What if our results are very different?", a: "That's expected, and it's the point. The conversation cards are built for differences, with a bridge idea for each one." },
  { q: "Does it work offline?", a: "You need a connection to save answers and to see your partner's progress. An installed app shows a clear offline page until you reconnect." },
  { q: "Is this counselling?", a: "No. It's a structure for honest conversation. It doesn't replace prayer, your pastor, or a counsellor. If you're facing serious challenges, please reach out to a qualified professional." },
] as const;

function Trellis() {
  // A simple lattice with one vine climbing it. Decorative, so it's hidden from screen readers.
  return (
    <svg viewBox="0 0 240 300" aria-hidden="true" className="h-auto w-full max-w-[16rem] text-primary/70" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <g opacity="0.35">
        {[40, 80, 120, 160, 200].map((x) => <line key={`v${x}`} x1={x} y1="20" x2={x} y2="280" />)}
        {[60, 110, 160, 210, 260].map((y) => <line key={`h${y}`} x1="20" y1={y} x2="220" y2={y} />)}
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <line key={`d${i}`} x1={20 + i * 40} y1="20" x2={i * 40 - 40} y2="60" />)}
      </g>
      <path d="M120 290 C 96 240, 150 200, 120 150 S 90 80, 130 20" strokeWidth="3" />
      <path d="M120 170 C 150 160, 170 140, 190 120" strokeWidth="2" />
      <path d="M108 220 C 80 210, 66 190, 60 170" strokeWidth="2" />
      <circle cx="190" cy="120" r="5" fill="currentColor" />
      <circle cx="60" cy="170" r="5" fill="currentColor" />
      <circle cx="130" cy="20" r="5" fill="currentColor" />
    </svg>
  );
}

function Landing() {
  return (
    <div className="min-h-screen bg-warm">
      <header className="mx-auto flex h-20 max-w-5xl items-center justify-between px-4">
        <Logo />
        <Button asChild variant="ghost"><Link to="/auth">Sign in</Link></Button>
      </header>

      <main className="pb-24">
        {/* Hero */}
        <section className="mx-auto grid max-w-5xl items-center gap-10 px-4 pt-6 md:grid-cols-[1.1fr_0.9fr] md:pt-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">A trellis for a love that keeps growing</p>
            <h1 className="mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">
              Two perspectives. <em className="text-primary">One plan.</em>
            </h1>
            <p className="mt-6 max-w-xl text-lg text-muted-foreground">
              Covenant Compass gives couples structure for the conversations that matter most: faith, money, conflict and the future.
              It starts with intentional dating, walks with you through engagement and marriage, and stays useful for the years after.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><Link to="/auth">Start your couple space</Link></Button>
              <Button asChild size="lg" variant="outline"><Link to="/auth">I have an invite code</Link></Button>
            </div>
            <p className="mt-4 text-sm text-muted-foreground">Each of you answers privately first. Nothing is shared until you both choose to reveal.</p>
          </div>
          <div className="flex justify-center md:justify-end"><Trellis /></div>
        </section>

        {/* Why a trellis */}
        <section className="mx-auto mt-20 max-w-3xl px-4 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Why a trellis</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-4xl">A trellis doesn't decide how a plant grows.</h2>
          <p className="mt-4 text-lg text-muted-foreground">
            It gives it something to climb, so it grows steadily instead of sprawling or falling over. That's the role we want to play in your relationship:
            structure for honest growth, not a verdict on who you are together. You make the decisions. We help you see them clearly.
          </p>
        </section>

        {/* End-to-end */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">From your first conversation to your next stage</h2>
            <p className="mt-3 text-muted-foreground">Five steps, from setting up your space to growing into the next season together.</p>
          </div>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {STEPS.map(({ icon: I, t, d }, i) => (
              <li key={t} className={`flex gap-4 rounded-3xl bg-card/80 p-6 shadow-soft ${i === STEPS.length - 1 ? "md:col-span-2 lg:col-span-3" : ""}`}>
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">
                  <I className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Step {i + 1}</p>
                  <h3 className="mt-1 text-xl font-semibold">{t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* Stages */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Every season has its work</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Four stages, one journey</h2>
            <p className="mt-3 text-muted-foreground">Each stage has its own focus. The assessments and conversations adjust to where you are, and you can move forward when you're both ready.</p>
          </div>
          <ol className="mt-10 grid gap-4 md:grid-cols-4">
            {STAGES.map((s, i) => (
              <li key={s.id} className="relative rounded-3xl bg-card p-6 shadow-soft">
                <span className="font-display text-3xl font-semibold text-primary/70">0{i + 1}</span>
                <h3 className="mt-2 text-lg font-semibold">{s.label}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{s.focus}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* What you explore */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">What you'll explore</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Seven assessments, each one short</h2>
            <p className="mt-3 text-muted-foreground">Which ones you take depends on your stage. Each takes a few minutes, and you can save and come back.</p>
          </div>
          <ul className="mt-10 grid gap-3 sm:grid-cols-2">
            {MODULES.map((m) => (
              <li key={m.id} className="flex items-start justify-between gap-4 rounded-2xl bg-card/80 p-5 shadow-soft">
                <div>
                  <h3 className="font-semibold">{m.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{m.blurb}</p>
                </div>
                <span className="shrink-0 rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">~{m.minutes} min</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Privacy */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="rounded-[2rem] bg-card p-8 shadow-soft md:p-12">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">Private by design</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Honest answers need a safe place to give them</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {[
                { icon: Lock, t: "Only you see your answers", d: "Your assessment answers are visible only to you until you both choose to reveal." },
                { icon: Sparkles, t: "Your partner sees progress", d: "They can see whether you've started or finished, and whether you're ready to reveal. Nothing more." },
                { icon: LineChart, t: "Your history is yours", d: "When you retake an assessment, the old answers are kept in your private history, and only you can see it." },
              ].map(({ icon: I, t, d }) => (
                <div key={t}>
                  <I className="h-6 w-6 text-primary" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold">{t}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto mt-24 max-w-3xl px-4">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">Questions couples ask</p>
          <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Before you begin</h2>
          <div className="mt-8 divide-y divide-border rounded-3xl bg-card shadow-soft">
            {FAQ.map((item) => (
              <details key={item.q} className="group p-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.q}
                  <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Closing CTA */}
        <section className="mx-auto mt-24 max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-semibold md:text-4xl">Grow together, one season at a time</h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground">Start with one honest conversation. The structure will be there for the next one.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg"><Link to="/auth">Start your couple space</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth">I have an invite code</Link></Button>
          </div>
        </section>

        <p className="mx-auto mt-20 max-w-3xl px-4 text-center text-xs text-muted-foreground">
          Covenant Compass is a tool for clarity. It is not counselling, financial advice, or a replacement for prayer, your pastor or a counsellor.
          If you're facing serious challenges, please reach out to a qualified professional.
        </p>
      </main>
    </div>
  );
}
