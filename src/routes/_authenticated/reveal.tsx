import { createFileRoute, Link } from "@tanstack/react-router";
import { stageModules } from "@/lib/frameworks";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Heart, MessageCircle, Sparkles } from "lucide-react";
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Legend } from "recharts";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { coupleQuery } from "@/hooks/use-couple";
import { buildAlignment } from "@/lib/alignment";
import { stageGuide } from "@/lib/stage-guide";
import { VISION_FIELDS, type VisionAnswers } from "@/lib/frameworks/vision";
import { dimLabel, type Dim, type Scored } from "@/lib/frameworks";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reveal")({
  head: () => ({ meta: [{ title: "Our reveal — Covenant Compass" }, { name: "description", content: "Your combined results, revealed together." }] }),
  component: RevealPage,
});

const STEPS = ["Celebrate", "Side by side", "Conversations"] as const;

function RevealPage() {
  const { data: c } = useQuery(coupleQuery);
  const revealed = useQuery({
    queryKey: ["revealed"],
    enabled: !!c?.partner,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("revealed_responses");
      if (error) throw error;
      return data ?? [];
    },
  });
  const [step, setStep] = useState(0);

  const result = useMemo(() => {
    if (!c?.partner || !revealed.data) return null;
    const pick = (uid: string) => Object.fromEntries(revealed.data.filter((r) => r.user_id === uid).map((r) => [r.module, r.answers]));
    return buildAlignment(
      { name: c.me?.display_name ?? "You", answers: pick(c.user.id) },
      { name: c.partnerProfile?.display_name ?? "Partner", answers: pick(c.partner.user_id) },
    );
  }, [c, revealed.data]);

  if (revealed.error)
    return (
      <Shell>
        <div className="rounded-3xl bg-card p-10 text-center shadow-soft">
          <h1 className="text-3xl font-semibold">Not unlocked yet</h1>
          <p className="mt-2 text-muted-foreground">Both partners need to tap Ready to Reveal first.</p>
          <Button asChild className="mt-6"><Link to="/dashboard">Back to dashboard</Link></Button>
        </div>
      </Shell>
    );
  if (!result || !c) return <Shell><p className="text-muted-foreground">Opening your results…</p></Shell>;
  const me = c.me?.display_name ?? "You";
  const them = c.partnerProfile?.display_name ?? "Partner";
  const visionOf = (uid: string) => revealed.data?.find((r) => r.user_id === uid && r.module === "vision")?.answers as VisionAnswers | undefined;
  const myVision = visionOf(c.user.id);
  const theirVision = c.partner ? visionOf(c.partner.user_id) : undefined;

  return (
    <Shell>
      <nav className="mb-8 flex gap-2">
        {STEPS.map((s, i) => (
          <button key={s} onClick={() => setStep(i)} className={cn("flex-1 rounded-full px-3 py-2 text-sm font-medium transition", i === step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground hover:bg-accent")}>
            {i + 1}. {s}
          </button>
        ))}
      </nav>

      {step === 0 && (
        <section>
          <div className="rounded-3xl bg-warm p-10 text-center shadow-soft">
            <Sparkles className="mx-auto h-10 w-10 text-primary" />
            <h1 className="mt-4 text-4xl font-semibold md:text-5xl">{me} & {them}</h1>
            <p className="mx-auto mt-3 max-w-lg text-muted-foreground">You both showed up honestly. Let's start with what you already share.</p>
          </div>
          {result.sharedTop.length > 0 && (
            <div className="mt-8">
              <h2 className="text-2xl font-semibold">Shared core values</h2>
              <div className="mt-4 flex flex-wrap gap-3">
                {result.sharedTop.map((v) => (
                  <span key={v.value} className="rounded-full bg-primary px-5 py-2.5 font-display text-lg text-primary-foreground">{v.value}</span>
                ))}
                {result.sharedShortlist.map((v) => (
                  <span key={v} className="rounded-full border border-primary/40 px-4 py-2 text-sm">{v}</span>
                ))}
              </div>
              {result.sharedShortlist.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Filled: in both your top 5. Outlined: on both your shortlists.</p>}
            </div>
          )}
          {(myVision?.strengths?.length || theirVision?.strengths?.length) ? (
            <div className="mt-10 grid gap-4 md:grid-cols-2">
              {[{ by: them, to: me, v: theirVision, t: "text-partner" }, { by: me, to: them, v: myVision, t: "text-primary" }].map((x) => x.v?.strengths?.length ? (
                <div key={x.by} className="rounded-3xl bg-card p-6 shadow-soft">
                  <p className="text-sm text-muted-foreground">What {x.by} sees in {x.to}</p>
                  <div className="mt-3 flex flex-wrap gap-2">{x.v.strengths.map((s) => <span key={s} className={cn("rounded-full bg-muted px-3 py-1.5 text-sm font-medium", x.t)}>{s}</span>)}</div>
                  {x.v.strengthNote && <p className="mt-3 italic text-muted-foreground">“{x.v.strengthNote}”</p>}
                </div>
              ) : null)}
            </div>
          ) : null}
          <h2 className="mt-10 text-2xl font-semibold">Your strengths together</h2>
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {result.strengths.map((s) => (
              <li key={s} className="flex gap-3 rounded-2xl bg-card p-5 shadow-soft"><Heart className="mt-0.5 h-5 w-5 shrink-0 text-primary" fill="currentColor" />{s}</li>
            ))}
          </ul>
        </section>
      )}

      {step === 1 && (
        <section className="space-y-8">
          <div className="rounded-3xl bg-card p-6 shadow-soft">
            <h2 className="text-2xl font-semibold">Wheel of Life · Satisfaction</h2>
            <div className="md:grid md:grid-cols-2 md:items-center md:gap-8">
            <div className="h-96">
              <ResponsiveContainer>
                <RadarChart outerRadius="62%" data={result.wheel.map((d) => ({ name: d.name, [me]: d.mySat, [them]: d.theirSat }))}>
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="name" tick={(p: { x: number; y: number; textAnchor?: "start" | "middle" | "end" | "inherit"; payload: { value: string } }) => (
                    <text x={p.x} y={p.y} textAnchor={p.textAnchor} fill="var(--foreground)" fontSize={12}>
                      {p.payload.value.split(" ").map((word, i) => <tspan key={i} x={p.x} dy={i ? 14 : 0}>{word}</tspan>)}
                    </text>
                  )} />
                  <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
                  <Radar name={me} dataKey={me} stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} />
                  <Radar name={them} dataKey={them} stroke="var(--partner)" fill="var(--partner)" fillOpacity={0.25} />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-6 md:mt-0">
            <h3 className="text-lg font-semibold">Where you see things differently</h3>
            <p className="text-xs text-muted-foreground">Each row shows you / {them}. Differences are a starting point for conversation.</p>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-muted-foreground"><tr><th className="py-2">Area</th><th>Satisfaction</th><th>Importance</th><th /></tr></thead>
              <tbody>
                {result.wheel.map((d) => (
                  <tr key={d.name} className="border-t border-border">
                    <td className="py-2 font-medium">{d.name}</td>
                    <td><span className="text-primary">{d.mySat || "–"}</span> / <span className="text-partner">{d.theirSat || "–"}</span></td>
                    <td><span className="text-primary">{d.myImp || "–"}</span> / <span className="text-partner">{d.theirImp || "–"}</span></td>
                    <td>{d.flagged && <span className="rounded-full bg-warning/25 px-2 py-0.5 text-xs">Explore together</span>}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
            </div>
          </div>
          {(myVision || theirVision) && (
            <div className="rounded-3xl bg-card p-6 shadow-soft">
              <h2 className="text-2xl font-semibold">Personal visions</h2>
              <div className="mt-4 space-y-5">
                {VISION_FIELDS.map((f) => (
                  <div key={f.id}>
                    <p className="font-medium">{f.label}</p>
                    <div className="mt-2 grid gap-3 md:grid-cols-2">
                      <p className="whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-sm"><span className="block text-xs text-primary">{me}</span>{myVision?.fields?.[f.id] || "–"}</p>
                      <p className="whitespace-pre-wrap rounded-xl bg-muted/50 p-3 text-sm"><span className="block text-xs text-partner">{them}</span>{theirVision?.fields?.[f.id] || "–"}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          {stageModules(c.couple?.stage).includes("love") && <StyleCompare title="Love Languages" dims={result.love.dims} a={result.love.me} b={result.love.them} me={me} them={them} dA={result.love.myDialects} dB={result.love.theirDialects} max={12} />}
          {stageModules(c.couple?.stage).includes("apology") && <StyleCompare title="Apology Languages" dims={result.apology.dims} a={result.apology.me} b={result.apology.them} me={me} them={them} dA={result.apology.myDialects} dB={result.apology.theirDialects} max={8} note={result.apologyFlags} />}
          {stageModules(c.couple?.stage).includes("money") && <StyleCompare title="Money Personality" dims={result.money.dims} a={result.money.me} b={result.money.them} me={me} them={them} dA={result.money.myL2} dB={result.money.theirL2} max={5} />}
          {stageModules(c.couple?.stage).includes("conflict") && <StyleCompare title="Conflict Style" dims={result.conflict.dims} a={result.conflict.me} b={result.conflict.them} me={me} them={them} dA={result.conflict.myL2} dB={result.conflict.theirL2} max={5} />}
        </section>
      )}

      {step === 2 && (
        <section>
          <h2 className="text-3xl font-semibold">Guided conversations</h2>
          <p className="mt-2 text-muted-foreground">Take one card at a time. Listen to understand, not to win. Differences are invitations, not verdicts.</p>
          {result.cards.length === 0 && <p className="mt-8 rounded-2xl bg-card p-6 shadow-soft">No major gaps detected. Pick any area above and ask: "What would make this even better for you?"</p>}
          <div className="mt-6 grid gap-4">
            {result.cards.map((card, i) => (
              <article key={i} className="rounded-3xl bg-card p-6 shadow-soft">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider">
                  <span className="text-muted-foreground">{card.topic}</span>
                  <span className={cn("rounded-full px-2 py-0.5", card.severity === "priority" ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground")}>
                    Worth time together</span>
                </div>
                <h3 className="mt-3 text-xl font-semibold">{card.title}</h3>
                <p className="mt-3 flex gap-2"><MessageCircle className="mt-1 h-4 w-4 shrink-0 text-primary" />{card.prompt}</p>
                <p className="mt-4 rounded-xl bg-secondary p-4 text-sm text-secondary-foreground"><strong>Bridge idea:</strong> {card.bridge}</p>
              </article>
            ))}
          </div>
          {(() => {
            const g = stageGuide(c.couple?.stage);
            return (
              <div className="mt-10 rounded-3xl bg-warm p-6 shadow-soft">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary">For your stage · {g.label}</p>
                <h3 className="mt-2 text-xl font-semibold">{g.focus}</h3>
                <ul className="mt-4 space-y-2">
                  {g.questions.map((q) => <li key={q} className="flex gap-2"><MessageCircle className="mt-1 h-4 w-4 shrink-0 text-primary" />{q}</li>)}
                </ul>
                <p className="mt-4 rounded-xl bg-card p-4 text-sm"><strong>Next step:</strong> {g.nextStep}</p>
              </div>
            );
          })()}
          <p className="mt-10 text-xs text-muted-foreground">These prompts describe tendencies — they aren't a diagnosis. This is a tool for clarity, not a replacement for the Holy Spirit, your pastor or a counselor.</p>
        </section>
      )}

      <div className="mt-10 flex justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => setStep(step - 1)}><ArrowLeft className="mr-2 h-4 w-4" /> Back</Button>
        {step < 2 && <Button onClick={() => setStep(step + 1)}>Next <ArrowRight className="ml-2 h-4 w-4" /></Button>}
      </div>
    </Shell>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="min-h-screen bg-background"><AppHeader /><main className="mx-auto max-w-4xl px-4 py-10">{children}</main></div>;
}

function StyleCompare({ title, dims, a, b, me, them, dA, dB, max, note }: {
  title: string; dims: Dim[]; a: Scored; b: Scored; me: string; them: string; max: number; note?: string[];
  dA: { question: string; answer: string | undefined }[]; dB: { question: string; answer: string | undefined }[];
}) {
  return (
    <div className="rounded-3xl bg-card p-6 shadow-soft">
      <h2 className="text-2xl font-semibold">{title}</h2>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {[{ n: me, s: a, d: dA, c: "bg-primary", t: "text-primary" }, { n: them, s: b, d: dB, c: "bg-partner", t: "text-partner" }].map((p) => (
          <div key={p.n} className="rounded-2xl bg-muted/50 p-4">
            <p className="text-sm text-muted-foreground">{p.n}</p>
            <p className={cn("font-display text-xl font-semibold", p.t)}>{dimLabel(dims, p.s.primary)}</p>
            <p className="text-sm text-muted-foreground">then {dimLabel(dims, p.s.secondary)}</p>
            <div className="mt-3 space-y-1.5">
              {p.s.ranked.map((k) => (
                <div key={k} className="flex items-center gap-2 text-xs">
                  <span className="w-28 shrink-0 truncate">{dims.find((d) => d.key === k)?.short}</span>
                  <div className="h-2 flex-1 rounded-full bg-background"><div className={cn("h-full rounded-full", p.c)} style={{ width: `${Math.min(100, ((p.s.scores[k] ?? 0) / max) * 100)}%` }} /></div>
                  <span className="w-6 text-right">{p.s.scores[k]}</span>
                </div>
              ))}
            </div>
            {p.d.length > 0 && (
              <ul className="mt-4 space-y-1 border-t border-border pt-3 text-sm">
                {p.d.map((x) => <li key={x.question}><span className="text-muted-foreground">{x.question}</span> <strong>{x.answer}</strong></li>)}
              </ul>
            )}
          </div>
        ))}
      </div>
      {note?.map((n) => <p key={n} className="mt-3 rounded-xl bg-warning/20 p-3 text-sm">{n}</p>)}
    </div>
  );
}
