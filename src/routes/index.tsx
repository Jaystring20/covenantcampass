import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Sparkles, MessagesSquare, Sprout, Heart, LineChart, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/AppHeader";
import { MODULES } from "@/lib/frameworks";
import { STAGE_GUIDES } from "@/lib/stage-guide";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Covenant Compass: a trellis for a love that keeps growing" },
      { name: "description", content: "Covenant Compass helps couples talk honestly about faith, money, conflict and the future, from intentional dating through marriage and the years after." },
      { property: "og:title", content: "Covenant Compass: a trellis for a love that keeps growing" },
      { property: "og:description", content: "Private assessments, a mutual reveal, and guided conversations for every stage of a relationship." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Landing,
});

const STEPS = [
  { icon: Sprout, t: "Create your couple space", d: "Choose where you are, then invite your partner with a six-character code." },
  { icon: Lock, t: "Answer privately", d: "Each of you completes the assessments for your stage, at your own pace." },
  { icon: Heart, t: "Reveal together", d: "When you've both finished, tap Ready to Reveal. Results open for you both at the same moment." },
  { icon: MessagesSquare, t: "Talk it through", d: "Start with what you share. Then explore where you differ, with a conversation card and a bridge idea for each one." },
  { icon: LineChart, t: "Grow to the next stage", d: "When you're both ready, tick a short checklist and move on. Your growth history keeps the story." },
] as const;

const STAGES = [
  { id: "dating", label: "Intentional dating", focus: STAGE_GUIDES.dating.focus },
  { id: "courting", label: "Courtship", focus: STAGE_GUIDES.courting.focus },
  { id: "engaged", label: "Engaged", focus: STAGE_GUIDES.engaged.focus },
  { id: "married", label: "Married", focus: STAGE_GUIDES.married.focus },
] as const;

const PRIVACY = [
  { icon: Lock, t: "Only you see your answers", d: "Until you both choose to reveal, your answers stay yours." },
  { icon: Sparkles, t: "Your partner sees your progress", d: "Whether you've started or finished, and whether you're ready. Nothing more." },
  { icon: LineChart, t: "Your history is yours", d: "Retaking an assessment keeps your earlier answers in a private history." },
] as const;

const FAQ = [
  { q: "Do we both need an account?", a: "Yes. One of you creates the couple space, and the other joins with the invite code." },
  { q: "Can we start before we're engaged?", a: "Yes. Choose intentional dating and the assessments fit that stage. The questions change as you move forward." },
  { q: "Can we change our answers later?", a: "Yes. Retaking an assessment keeps your current answers in your private history, so you can see how you've changed." },
  { q: "What if our results are very different?", a: "That's expected. The conversation cards are built for differences, with a bridge idea for each one." },
  { q: "Does it work offline?", a: "You need a connection to save answers and see your partner's progress. The installed app shows a clear offline page until you reconnect." },
  { q: "Is this counselling?", a: "No. It's a structure for honest conversation. It doesn't replace prayer, your pastor, or a counsellor. If you're facing serious challenges, please reach out to a qualified professional." },
] as const;

/** A trellis with a vine climbing it: the image behind the app's idea of structure for growth. */
function Trellis({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 320" role="img" aria-label="A trellis with a vine climbing up it" className={className} fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
      {/* lattice */}
      <g strokeWidth="2" opacity="0.38">
        <line x1="60" y1="20" x2="60" y2="300" />
        <line x1="140" y1="20" x2="140" y2="300" />
        <line x1="220" y1="20" x2="220" y2="300" />
        <line x1="20" y1="80" x2="260" y2="80" />
        <line x1="20" y1="140" x2="260" y2="140" />
        <line x1="20" y1="200" x2="260" y2="200" />
        <line x1="20" y1="260" x2="260" y2="260" />
        <line x1="60" y1="20" x2="140" y2="80" />
        <line x1="140" y1="20" x2="60" y2="80" />
        <line x1="140" y1="20" x2="220" y2="80" />
        <line x1="220" y1="20" x2="140" y2="80" />
        <line x1="60" y1="140" x2="140" y2="200" />
        <line x1="140" y1="140" x2="60" y2="200" />
        <line x1="140" y1="140" x2="220" y2="200" />
        <line x1="220" y1="140" x2="140" y2="200" />
      </g>
      {/* main vine climbing the centre post, with tendrils */}
      <path d="M140 300 C 116 250, 168 220, 140 170 S 104 100, 150 26" strokeWidth="3.5" />
      <path d="M140 205 C 172 190, 196 166, 214 140" strokeWidth="2.5" />
      <path d="M128 240 C 98 226, 78 206, 66 178" strokeWidth="2.5" />
      <path d="M214 140 q 14 -4 16 -18 q -14 2 -16 18 z" strokeWidth="2" fill="currentColor" fillOpacity="0.35" />
      <path d="M66 178 q -14 -2 -16 -16 q 14 0 16 16 z" strokeWidth="2" fill="currentColor" fillOpacity="0.35" />
      <circle cx="150" cy="26" r="6" fill="currentColor" />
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
        <section className="mx-auto max-w-3xl px-4 pt-8 text-center md:pt-16">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">A trellis for a love that keeps growing</p>
          <h1 className="mt-4 text-5xl font-semibold leading-[1.05] md:text-6xl">
            Two perspectives. <em className="text-primary">One plan.</em>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Covenant Compass helps you and your partner grow together, honestly and at your own pace. Start wherever you are, from intentional dating to marriage and the years after.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg"><Link to="/auth">Start your couple space</Link></Button>
            <Button asChild size="lg" variant="outline"><Link to="/auth">I have an invite code</Link></Button>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">You each answer privately first. Nothing is shared until you both choose to reveal.</p>
        </section>

        {/* Why a trellis: the core idea, shown with the image */}
        <section className="mx-auto mt-20 max-w-5xl px-4 md:mt-28">
          <div className="grid items-center gap-10 rounded-[2rem] bg-card p-8 shadow-soft md:grid-cols-2 md:p-12">
            <Trellis className="mx-auto h-auto w-full max-w-xs text-primary/80 md:max-w-sm" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-widest text-primary">Why a trellis</p>
              <h2 className="mt-3 text-3xl font-semibold leading-tight md:text-4xl">A trellis doesn't decide how a plant grows.</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                It gives the plant something to climb, so it grows steadily instead of sprawling or falling over.
                Covenant Compass plays that role for your relationship: structure for honest growth, never a verdict on who you are together.
              </p>
              <p className="mt-4 text-muted-foreground">You make the decisions. We help you see them clearly.</p>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">How it works</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">From your first conversation to your next season</h2>
            <p className="mt-3 text-muted-foreground">Five steps, from setting up your space to growing together.</p>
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
            <p className="mt-3 text-muted-foreground">Each stage has its own focus. The app adjusts to where you are, and you move forward only when you're both ready.</p>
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

        {/* Assessments */}
        <section className="mx-auto mt-24 max-w-5xl px-4">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary">What you'll explore</p>
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Seven assessments, each one short</h2>
            <p className="mt-3 text-muted-foreground">Which ones you take depends on your stage. Take your time, and come back whenever you need to.</p>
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
            <h2 className="mt-3 text-3xl font-semibold md:text-4xl">Honest answers need a safe place</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {PRIVACY.map(({ icon: I, t, d }) => (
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

        {/* Closing */}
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
