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
import { GRADUATION, MODULES, stageModules, type ModuleId } from "@/lib/frameworks";
import { loadHistory, sinceLast } from "@/lib/growth";
import { PRIVACY_SHORT } from "@/lib/privacy";
import { Checkbox } from "@/components/ui/checkbox";
import { coupleQuery, progressQuery, statusFor } from "@/hooks/use-couple";
import { EndRelationship } from "@/components/EndRelationship";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your couple space — Covenant Compass" },
      { name: "description", content: "Track both partners' private assessment progress." },
    ],
  }),
  component: Dashboard,
});

const STAGES = [
  {
    id: "dating",
    label: "Intentional Dating",
    d: "Exploring with purpose — no commitment yet. Focus: are we aligned on faith, values and non-negotiables?",
    when: "You're here if you're getting to know each other seriously but haven't verbally agreed to pursue marriage.",
  },
  {
    id: "courting",
    label: "Courtship",
    d: "A mutual, spoken decision to discern marriage together, often with accountability.",
    when: "You've moved here once you've both said “we are pursuing marriage” and invited a mentor, pastor or family in.",
  },
  {
    id: "engaged",
    label: "Engaged",
    d: "Committed to marry. Focus: preparing for covenant — roles, money, family, conflict.",
    when: "You've agreed to marry and are preparing for the wedding and life after it.",
  },
  {
    id: "married",
    label: "Married",
    d: "Stewarding your covenant. Focus: renewal, shared vision and friction points.",
    when: "You're married and want to realign and plan your next chapter.",
  },
] as const;

function Onboarding() {
  const qc = useQueryClient();
  const [path, setPath] = useState<"choose" | "create" | "join">("choose");
  const [stage, setStage] = useState<string>("engaged");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  // Arriving from an invite link goes straight to the join step.
  useEffect(() => {
    const c = localStorage.getItem("pendingInvite");
    if (c) {
      setCode(c);
      setPath("join");
    }
  }, []);
  async function run(fn: () => PromiseLike<{ error: { message: string } | null }>) {
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    localStorage.removeItem("pendingInvite");
    qc.invalidateQueries();
  }

  if (path === "choose") {
    return (
      <section className="rounded-3xl bg-card p-8 shadow-soft">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">Step 1 of 2</p>
        <h2 className="mt-2 text-2xl font-semibold">How would you like to begin?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Either of you can start. The other joins with a code.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <button
            onClick={() => setPath("create")}
            className="rounded-2xl border border-border p-6 text-left transition hover:border-primary hover:bg-accent"
          >
            <div className="font-semibold">We're starting together</div>
            <div className="mt-1 text-sm text-muted-foreground">
              Create your couple space and get an invite code for your partner.
            </div>
          </button>
          <button
            onClick={() => setPath("join")}
            className="rounded-2xl border border-border p-6 text-left transition hover:border-primary hover:bg-accent"
          >
            <div className="font-semibold">My partner has a code</div>
            <div className="mt-1 text-sm text-muted-foreground">
              Enter the six-character code they shared with you.
            </div>
          </button>
        </div>
      </section>
    );
  }

  if (path === "create") {
    return (
      <section className="rounded-3xl bg-card p-8 shadow-soft">
        <button
          onClick={() => setPath("choose")}
          className="text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back
        </button>
        <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-primary">
          Step 2 of 2
        </p>
        <h2 className="mt-2 text-2xl font-semibold">Where are you in your relationship?</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Be honest. This shapes the questions you'll get, and you can share the invite code once
          your space is created.
        </p>
        <div className="mt-5 space-y-2">
          {STAGES.map((s) => (
            <button
              key={s.id}
              onClick={() => setStage(s.id)}
              className={`w-full rounded-xl border p-4 text-left transition ${stage === s.id ? "border-primary bg-accent" : "border-border hover:bg-muted"}`}
            >
              <div className="font-semibold">{s.label}</div>
              <div className="text-sm text-muted-foreground">{s.d}</div>
              {stage === s.id && (
                <div className="mt-2 text-xs italic text-muted-foreground">{s.when}</div>
              )}
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Moving from dating to courtship is a spoken, mutual decision, not a feeling. Covenant
          Compass is a guide to bring clarity; it doesn't replace the Holy Spirit, your pastors or
          counsellors.
        </p>
        <Button
          className="mt-6 w-full"
          disabled={busy}
          onClick={() => run(() => supabase.rpc("create_couple", { _stage: stage }))}
        >
          Create our couple space
        </Button>
      </section>
    );
  }

  return (
    <section className="rounded-3xl bg-card p-8 shadow-soft">
      <button
        onClick={() => setPath("choose")}
        className="text-sm text-muted-foreground hover:text-foreground"
      >
        ← Back
      </button>
      <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-primary">
        Join your partner
      </p>
      <h2 className="mt-2 text-2xl font-semibold">Enter your partner's code</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        It's six characters, and your partner can find it on their dashboard.
      </p>
      <Input
        className="mt-5 text-center font-mono text-2xl uppercase tracking-[0.4em]"
        maxLength={6}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="ABC123"
      />
      <Button
        variant="secondary"
        className="mt-4 w-full"
        disabled={busy || code.length < 6}
        onClick={() => run(() => supabase.rpc("join_couple", { _code: code }))}
      >
        Join couple space
      </Button>
    </section>
  );
}

function Graduation({
  coupleId,
  stage,
  iWant,
  theyWant,
  myTicked,
  partnerTicked,
  partnerName,
}: {
  coupleId: string;
  stage: string;
  iWant: boolean;
  theyWant: boolean;
  myTicked: number;
  partnerTicked: number;
  partnerName: string;
}) {
  const qc = useQueryClient();
  const g = GRADUATION[stage]!;
  const storageKey = `graduation:${coupleId}:${stage}`;
  const [ticks, setTicks] = useState<Record<number, boolean>>({});

  // Load this device's ticks, and make sure the shared count matches them.
  useEffect(() => {
    let saved: Record<number, boolean> = {};
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    } catch {
      saved = {};
    }
    setTicks(saved);
    const n = g.checklist.filter((_, i) => saved[i]).length;
    if (n !== myTicked) {
      void supabase
        .rpc("set_graduation_progress", { _ticked: n })
        .then(() => qc.invalidateQueries({ queryKey: ["couple"] }));
    }
    // Only on mount / stage change: myTicked comes from the server and would otherwise overwrite local edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey]);

  const tickedCount = g.checklist.filter((_, i) => iWant || ticks[i]).length;
  const all = tickedCount === g.checklist.length;

  function toggle(i: number, v: boolean) {
    const next = { ...ticks, [i]: v };
    setTicks(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* storage unavailable: still share the count */
    }
    const n = g.checklist.filter((_, j) => next[j]).length;
    void supabase.rpc("set_graduation_progress", { _ticked: n }).then(({ error }) => {
      if (error) toast.error(error.message);
      qc.invalidateQueries({ queryKey: ["couple"] });
    });
  }

  async function send(want: boolean) {
    const { data, error } = await supabase.rpc("request_graduation", { _want: want });
    if (error) {
      toast.error(error.message);
      return;
    }
    if (data === g.next) {
      try {
        localStorage.removeItem(storageKey);
      } catch {
        /* ignore */
      }
      toast.success(
        `Congratulations, you've moved to ${g.nextLabel}! New assessments are unlocked.`,
      );
    }
    qc.invalidateQueries();
  }

  return (
    <section className="mt-8 rounded-3xl border-2 border-primary/30 bg-warm p-6 shadow-soft md:p-8">
      <p className="text-xs font-semibold uppercase tracking-widest text-primary">Milestone</p>
      <h2 className="mt-1 text-2xl font-semibold md:text-3xl">
        Ready to move on to {g.nextLabel}?
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Talk through each item with your partner before you tick it. Ticking is a private check, not
        a verdict. Nothing changes until you've both tapped the button. Your partner sees how many
        items you've ticked, not which ones.
      </p>

      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="font-medium">Your checklist</span>
        <span className="text-muted-foreground">
          {tickedCount} of {g.checklist.length} ticked
        </span>
      </div>
      <ul className="mt-3 space-y-3">
        {g.checklist.map((item, i) => (
          <li key={i} className="flex items-start gap-3">
            <Checkbox
              id={`g${i}`}
              checked={iWant || !!ticks[i]}
              disabled={iWant}
              onCheckedChange={(v) => toggle(i, !!v)}
            />
            <label htmlFor={`g${i}`} className="text-sm">
              {item}
            </label>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        {iWant ? (
          <Button variant="outline" onClick={() => send(false)}>
            Not yet after all
          </Button>
        ) : (
          <Button size="lg" disabled={!all} onClick={() => send(true)}>
            We're ready to move to {g.nextLabel}
          </Button>
        )}
        {!iWant && !all && (
          <span className="text-xs text-muted-foreground">
            Once you've talked through every item, tick each one to enable this.
          </span>
        )}
      </div>
      <div className="mt-4 flex flex-wrap gap-6 text-sm">
        <span className={iWant ? "font-semibold text-success" : "text-muted-foreground"}>
          {iWant ? "✓ You're ready" : "You: not yet"}
        </span>
        <span className={theyWant ? "font-semibold text-success" : "text-muted-foreground"}>
          {theyWant
            ? `✓ ${partnerName} is ready`
            : `${partnerName}: ${partnerTicked} of ${g.checklist.length} ticked`}
        </span>
      </div>
      <p className="mt-5 text-xs text-muted-foreground">
        This is a guide for clarity, not a replacement for the Holy Spirit, your pastor or a
        counselor.
      </p>
    </section>
  );
}

function StagePath({ current }: { current: string }) {
  const idx = STAGES.findIndex((s) => s.id === current);
  return (
    <ol
      className="mt-4 flex flex-wrap items-center gap-2 text-xs"
      aria-label="Your relationship journey"
    >
      {STAGES.map((s, i) => {
        const state = i < idx ? "done" : i === idx ? "current" : "ahead";
        return (
          <li
            key={s.id}
            aria-current={state === "current" ? "step" : undefined}
            className={`rounded-full px-3 py-1.5 font-medium ${state === "current" ? "bg-primary text-primary-foreground" : state === "done" ? "bg-success/15 text-success" : "bg-muted text-muted-foreground"}`}
          >
            {state === "done" ? "✓ " : ""}
            {s.label}
          </li>
        );
      })}
    </ol>
  );
}

function Dashboard() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery(coupleQuery);
  const { data: progress = [] } = useQuery({ ...progressQuery, enabled: !!data?.couple });
  const { data: history } = useQuery({
    queryKey: ["history"],
    queryFn: loadHistory,
    enabled: !!data?.couple,
  });
  const [copied, setCopied] = useState(false);

  if (isLoading || !data)
    return (
      <div className="min-h-screen bg-background">
        <AppHeader />
      </div>
    );
  const { user, me, couple, partner, partnerProfile, myMember } = data;
  const mods = stageModules(couple?.stage);
  const TOTAL_MODULES = mods.length;
  const visible = MODULES.filter((m) => mods.includes(m.id));
  const doneIn = (uid?: string) =>
    visible.filter((m) => statusFor(progress, uid, m.id) === "completed").length;
  const myDone = doneIn(user.id);
  const theirDone = doneIn(partner?.user_id);
  const iReady = !!myMember?.ready_to_reveal;
  const theyReady = !!partner?.ready_to_reveal;
  const unlocked = iReady && theyReady;
  const partnerName = partnerProfile?.display_name ?? "Your partner";
  const lastChange = (() => {
    if (!history) return null;
    const byModule = new Map<ModuleId, typeof history.versions>();
    for (const v of history.versions)
      byModule.set(v.module, [...(byModule.get(v.module) ?? []), v]);
    const candidates = [...byModule.entries()].filter(([, vs]) => vs.length >= 2);
    if (!candidates.length) return null;
    const [module, vs] = candidates.sort(
      ([, a], [, b]) =>
        new Date(b[b.length - 1]!.at).getTime() - new Date(a[a.length - 1]!.at).getTime(),
    )[0]!;
    return {
      title: MODULES.find((m) => m.id === module)?.title ?? module,
      text: sinceLast(module, vs[vs.length - 2]!.answers, vs[vs.length - 1]!.answers),
    };
  })();
  const inviteLink = couple
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/auth?invite=${couple.invite_code}`
    : "";

  function nextStepLine(): string {
    if (!partner) {
      const first = visible.find((m) => statusFor(progress, user.id, m.id) !== "completed");
      return first
        ? `Next: share your invite code, and start ${first.title} while you wait.`
        : "Next: share your invite code with your partner.";
    }
    const myLeft = visible.filter((m) => statusFor(progress, user.id, m.id) !== "completed");
    if (myLeft.length > 0) {
      return `Next: finish ${myLeft[0]!.title}. ${myLeft.length} ${myLeft.length === 1 ? "assessment" : "assessments"} left.`;
    }
    if (unlocked) return "Your reveal is open. Find a quiet moment and go through it together.";
    if (iReady)
      return `You're ready. Waiting for ${partnerName} to finish and tap Ready to Reveal.`;
    if (theyReady) return `${partnerName} is ready. Tap Ready to Reveal when you are.`;
    if (theirDone < TOTAL_MODULES)
      return `You're done. ${partnerName} is still working through their assessments.`;
    return "You're both done. Tap Ready to Reveal when you're ready to see your results together.";
  }

  async function toggleReady(next: boolean) {
    const { error } = await supabase.rpc("set_ready_to_reveal", { _ready: next });
    if (error) {
      toast.error(error.message);
      return;
    }
    qc.invalidateQueries({ queryKey: ["couple"] });
  }

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <h1 className="text-4xl font-semibold">Hi {me?.display_name ?? "there"}.</h1>
        {!couple ? (
          <div className="mt-8">
            <Onboarding />
          </div>
        ) : (
          <>
            <p className="mt-2 text-muted-foreground capitalize">
              {couple.stage === "dating"
                ? "Intentional dating"
                : couple.stage === "courting"
                  ? "Courtship"
                  : couple.stage}{" "}
              · {partner ? `with ${partnerName}` : "waiting for your partner"}
            </p>
            <StagePath current={couple.stage} />
            <p className="mt-4 rounded-2xl bg-accent px-5 py-4 text-sm font-medium">
              {nextStepLine()}
            </p>
            {lastChange?.text && (
              <p className="mt-3 text-sm text-muted-foreground">
                Since last time, {lastChange.title}:{" "}
                <span className="text-foreground">{lastChange.text}</span>.{" "}
                <Link to="/history" className="text-primary hover:underline">
                  See your growth history
                </Link>
              </p>
            )}

            {!partner && (
              <section className="mt-8 rounded-3xl bg-warm p-8 shadow-soft">
                <h2 className="text-2xl font-semibold">Invite your partner</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Share this code. They'll sign up and enter it on their dashboard. You can start
                  your assessments now.
                </p>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="rounded-xl bg-card px-6 py-3 font-mono text-3xl tracking-[0.4em]">
                    {couple.invite_code}
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText(
                        `Join me on Covenant Compass: ${inviteLink} — code ${couple.invite_code}`,
                      );
                      setCopied(true);
                    }}
                  >
                    {copied ? (
                      <Check className="mr-2 h-4 w-4" />
                    ) : (
                      <Copy className="mr-2 h-4 w-4" />
                    )}{" "}
                    Copy invite
                  </Button>
                </div>
              </section>
            )}

            <section className="mt-8 rounded-3xl bg-card p-6 shadow-soft md:p-8">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Private assessments</h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" /> {PRIVACY_SHORT} Your partner sees only your
                    progress.
                  </p>
                  <Button asChild variant="link" size="sm" className="px-0">
                    <Link to="/history">Growth history →</Link>
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground">
                  You've finished {myDone} of {TOTAL_MODULES}
                  {partner && (
                    <>
                      . {partnerName}{" "}
                      {theirDone === 0
                        ? "is just getting started"
                        : theirDone === TOTAL_MODULES
                          ? "has finished everything"
                          : "is part of the way through"}
                      .
                    </>
                  )}
                </p>
              </div>
              <ul className="mt-6 divide-y divide-border">
                {visible.map((m) => {
                  const mine = statusFor(progress, user.id, m.id);
                  return (
                    <li
                      key={m.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold">{m.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {m.blurb} · ~{m.minutes} min
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-3 sm:contents">
                        <div className="text-xs">
                          <StatusBadge status={mine} />
                        </div>
                        <Button
                          asChild
                          size="sm"
                          className="shrink-0"
                          variant={mine === "completed" ? "outline" : "default"}
                        >
                          <Link to="/assess/$module" params={{ module: m.id }}>
                            {iReady
                              ? "View"
                              : mine === "not_started"
                                ? "Start"
                                : mine === "completed"
                                  ? "Review"
                                  : "Continue"}
                          </Link>
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            {partner && GRADUATION[couple.stage] && (
              <Graduation
                key={couple.stage}
                coupleId={couple.id}
                stage={couple.stage}
                iWant={!!myMember?.wants_to_graduate}
                theyWant={!!partner.wants_to_graduate}
                myTicked={myMember?.graduation_ticked ?? 0}
                partnerTicked={partner.graduation_ticked ?? 0}
                partnerName={partnerName}
              />
            )}

            {partner && (
              <section className="mt-8 rounded-3xl bg-warm p-8 text-center shadow-soft">
                <Sparkles className="mx-auto h-8 w-8 text-primary" />
                <h2 className="mt-3 text-3xl font-semibold">
                  {unlocked ? "Your reveal is unlocked" : "Mutual reveal"}
                </h2>
                <p className="mx-auto mt-2 max-w-lg text-muted-foreground">
                  {unlocked
                    ? "Find a quiet moment together and open your results side by side."
                    : "When you've both finished all your assessments, each tap Ready to Reveal. Your answers lock and results open for both of you at once."}
                </p>
                <div className="mt-5 flex justify-center gap-6 text-sm">
                  <span className={iReady ? "text-success font-semibold" : "text-muted-foreground"}>
                    {iReady ? "✓ You're ready" : "You: not yet"}
                  </span>
                  <span
                    className={theyReady ? "text-success font-semibold" : "text-muted-foreground"}
                  >
                    {theyReady ? `✓ ${partnerName} is ready` : `${partnerName}: not yet`}
                  </span>
                </div>
                <div className="mt-6 flex justify-center gap-3">
                  {unlocked ? (
                    <Button asChild size="lg">
                      <Link to="/reveal">
                        <Unlock className="mr-2 h-4 w-4" /> Open our reveal
                      </Link>
                    </Button>
                  ) : iReady ? (
                    <Button variant="outline" onClick={() => toggleReady(false)}>
                      I'm not ready after all
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      disabled={myDone < TOTAL_MODULES}
                      onClick={() => toggleReady(true)}
                    >
                      Ready to Reveal
                    </Button>
                  )}
                </div>
                {!iReady && myDone < TOTAL_MODULES && (
                  <p className="mt-3 text-xs text-muted-foreground">
                    Finish all assessments to enable this.
                  </p>
                )}
              </section>
            )}
          </>
        )}
        {couple && (
          <section className="mx-auto mt-10 max-w-3xl rounded-3xl bg-card p-6 text-center shadow-soft">
            <p className="text-sm text-muted-foreground">
              Not working out? Ending honestly, with clarity, is a success too. Your record is kept.
            </p>
            <div className="mt-4 flex justify-center">
              <EndRelationship />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
