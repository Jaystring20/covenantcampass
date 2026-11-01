import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Lock, Sparkles, Unlock } from "lucide-react";
import { AppHeader } from "@/components/AppHeader";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { MODULES } from "@/lib/frameworks";
import { completedCount, coupleQuery, progressQuery, statusFor, TOTAL_MODULES } from "@/hooks/use-couple";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Your couple space — Together" }, { name: "description", content: "Track both partners' private assessment progress." }] }),
  component: Dashboard,
});

const STAGES = [
  { id: "dating", label: "Intentional Dating", d: "Exploring with purpose — no commitment yet. Focus: are we aligned on faith, values and non-negotiables?",
    when: "You're here if you're getting to know each other seriously but haven't verbally agreed to pursue marriage." },
  { id: "courting", label: "Courtship", d: "A mutual, spoken decision to discern marriage together, often with accountability.",
    when: "You've moved here once you've both said “we are pursuing marriage” and invited a mentor, pastor or family in." },
  { id: "engaged", label: "Engaged", d: "Committed to marry. Focus: preparing for covenant — roles, money, family, conflict.",
    when: "You've agreed to marry and are preparing for the wedding and life after it." },
  { id: "married", label: "Married", d: "Stewarding your covenant. Focus: renewal, shared vision and friction points.",
    when: "You're married and want to realign and plan your next chapter." },
] as const;

function Onboarding() {
  const qc = useQueryClient();
  const [stage, setStage] = useState<string>("engaged");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { const c = localStorage.getItem("pendingInvite"); if (c) setCode(c); }, []);
  async function run(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    localStorage.removeItem("pendingInvite");
    qc.invalidateQueries();
  }
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <section className="rounded-3xl bg-card p-8 shadow-soft">
        <h2 className="text-2xl font-semibold">Create your couple space</h2>
        <p className="mt-1 text-sm text-muted-foreground">Where are you in your relationship? Be honest — this shapes the questions you'll get.</p>
        <div className="mt-5 space-y-2">
          {STAGES.map((s) => (
            <button key={s.id} onClick={() => setStage(s.id)}
              className={`w-full rounded-xl border p-4 text-left transition ${stage === s.id ? "border-primary bg-accent" : "border-border hover:bg-muted"}`}>
              <div className="font-semibold">{s.label}</div><div className="text-sm text-muted-foreground">{s.d}</div>
              {stage === s.id && <div className="mt-2 text-xs italic text-muted-foreground">{s.when}</div>}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">Moving from dating to courtship is a spoken, mutual decision — not a feeling. Covenant Compass is a guide to bring clarity; it doesn't replace the Holy Spirit, your pastors or counsellors.</p>
        <Button className="mt-6 w-full" disabled={busy} onClick={() => run(() => supabase.rpc("create_couple", { _stage: stage }))}>Create & get invite code</Button>
      </section>
      <section className="rounded-3xl bg-card p-8 shadow-soft">
        <h2 className="text-2xl font-semibold">Join your partner</h2>
        <p className="mt-1 text-sm text-muted-foreground">Enter the 6-character code your partner shared.</p>
        <Input className="mt-5 text-center font-mono text-2xl uppercase tracking-[0.4em]" maxLength={6} value={code} onChange={(e) => setCode(e.target.value)} placeholder="ABC123" />
        <Button variant="secondary" className="mt-4 w-full" disabled={busy || code.length < 6} onClick={() => run(() => supabase.rpc("join_couple", { _code: code }))}>Join couple space</Button>
      </section>
    </div>
  );
}

function Dashboard() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery(coupleQuery);
  const { data: progress = [] } = useQuery({ ...progressQuery, enabled: !!data?.couple });
  const [copied, setCopied] = useState(false);

  if (isLoading || !data) return <div className="min-h-screen bg-background"><AppHeader /></div>;
  const { user, me, couple, partner, partnerProfile, myMember } = data;
  const myDone = completedCount(progress, user.id);
  const theirDone = completedCount(progress, partner?.user_id);
  const iReady = !!myMember?.ready_to_reveal;
  const theyReady = !!partner?.ready_to_reveal;
  const unlocked = iReady && theyReady;
  const partnerName = partnerProfile?.display_name ?? "Your partner";
  const inviteLink = couple ? `${typeof window !== "undefined" ? window.location.origin : ""}/auth?invite=${couple.invite_code}` : "";

  async function toggleReady(next: boolean) {
    const { error } = await supabase.rpc("set_ready_to_reveal", { _ready: next });
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["couple"] });
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-4xl font-semibold">Hi {me?.display_name ?? "there"}.</h1>
        {!couple ? (
          <div className="mt-8"><Onboarding /></div>
        ) : (
          <>
            <p className="mt-2 text-muted-foreground capitalize">{couple.stage === "dating" ? "Intentional dating" : couple.stage === "courting" ? "Courtship" : couple.stage} · {partner ? `with ${partnerName}` : "waiting for your partner"}</p>

            {!partner && (
              <section className="mt-8 rounded-3xl bg-warm p-8 shadow-soft">
                <h2 className="text-2xl font-semibold">Invite your partner</h2>
                <p className="mt-1 text-sm text-muted-foreground">Share this code. They'll sign up and enter it on their dashboard. You can start your assessments now.</p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl bg-card px-6 py-3 font-mono text-3xl tracking-[0.4em]">{couple.invite_code}</span>
                  <Button variant="outline" onClick={() => { navigator.clipboard.writeText(`Join me on Together: ${inviteLink} — code ${couple.invite_code}`); setCopied(true); }}>
                    {copied ? <Check className="mr-2 h-4 w-4" /> : <Copy className="mr-2 h-4 w-4" />} Copy invite
                  </Button>
                </div>
              </section>
            )}

            <section className="mt-8 rounded-3xl bg-card p-6 shadow-soft md:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Private assessments</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Lock className="h-3.5 w-3.5" /> Answers stay hidden. You only see each other's progress.</p>
                </div>
                <div className="flex gap-6 text-sm">
                  <div><span className="font-display text-2xl font-semibold text-primary">{myDone}/{TOTAL_MODULES}</span> you</div>
                  {partner && <div><span className="font-display text-2xl font-semibold text-partner">{theirDone}/{TOTAL_MODULES}</span> {partnerName}</div>}
                </div>
              </div>
              <ul className="mt-6 divide-y divide-border">
                {MODULES.map((m) => {
                  const mine = statusFor(progress, user.id, m.id);
                  return (
                    <li key={m.id} className="flex flex-wrap items-center gap-4 py-4">
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">{m.title}</div>
                        <div className="text-sm text-muted-foreground">{m.blurb} · ~{m.minutes} min</div>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-muted-foreground">You</span><StatusBadge status={mine} />
                        {partner && (<><span className="ml-2 text-muted-foreground">{partnerName}</span><StatusBadge status={statusFor(progress, partner.user_id, m.id)} /></>)}
                      </div>
                      <Button asChild size="sm" variant={mine === "completed" ? "outline" : "default"}>
                        <Link to="/assess/$module" params={{ module: m.id }}>{iReady ? "View" : mine === "not_started" ? "Start" : mine === "completed" ? "Review" : "Continue"}</Link>
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>

            {partner && (
              <section className="mt-8 rounded-3xl bg-warm p-8 text-center shadow-soft">
                <Sparkles className="mx-auto h-8 w-8 text-primary" />
                <h2 className="mt-3 text-3xl font-semibold">{unlocked ? "Your reveal is unlocked" : "Mutual reveal"}</h2>
                <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
                  {unlocked ? "Find a quiet moment together and open your results side by side."
                    : "When you've both finished all six, each tap Ready to Reveal. Your answers lock and results open for both of you at once."}
                </p>
                <div className="mt-5 flex justify-center gap-6 text-sm">
                  <span className={iReady ? "text-success font-semibold" : "text-muted-foreground"}>{iReady ? "✓ You're ready" : "You: not yet"}</span>
                  <span className={theyReady ? "text-success font-semibold" : "text-muted-foreground"}>{theyReady ? `✓ ${partnerName} is ready` : `${partnerName}: not yet`}</span>
                </div>
                <div className="mt-6 flex justify-center gap-3">
                  {unlocked ? (
                    <Button asChild size="lg"><Link to="/reveal"><Unlock className="mr-2 h-4 w-4" /> Open our reveal</Link></Button>
                  ) : iReady ? (
                    <Button variant="outline" onClick={() => toggleReady(false)}>I'm not ready after all</Button>
                  ) : (
                    <Button size="lg" disabled={myDone < TOTAL_MODULES} onClick={() => toggleReady(true)}>Ready to Reveal</Button>
                  )}
                </div>
                {!iReady && myDone < TOTAL_MODULES && <p className="mt-3 text-xs text-muted-foreground">Finish all six assessments to enable this.</p>}
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
