import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { coupleQuery } from "@/hooks/use-couple";
import { outcomeLabel } from "@/lib/relationship";
import { PRIVACY_SHORT } from "@/lib/privacy";

export const Route = createFileRoute("/_authenticated/journey")({
  head: () => ({
    meta: [
      { title: "My relationships — Covenant Compass" },
      {
        name: "description",
        content: "Your private record of past relationships, and what you learned.",
      },
    ],
  }),
  component: JourneyPage,
});

type Past = {
  id: string;
  partner_name: string;
  stage: string;
  outcome: string;
  started_at: string;
  ended_at: string;
  reflection: string;
};

function JourneyPage() {
  const { data: c } = useQuery(coupleQuery);
  const {
    data: records = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["relationship_history"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("relationship_history")
        .select("*")
        .order("ended_at", { ascending: false });
      if (error) throw error;
      return data as Past[];
    },
  });
  const { data: shares = [] } = useQuery({
    queryKey: ["history_shares"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("history_shares")
        .select("relationship_id, couple_id, owner_id")
        .is("revoked_at", null);
      if (error) throw error;
      return data;
    },
  });
  const me = c?.user.id;
  const activeCouple = c?.couple?.outcome === "active" ? c.couple : null;
  const mySharedIds = new Set(
    shares
      .filter((s) => s.owner_id === me && s.couple_id === activeCouple?.id)
      .map((s) => s.relationship_id),
  );

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">Your history</p>
        <h1 className="mt-2 text-4xl font-semibold">My relationships</h1>
        <p className="mt-2 text-muted-foreground">
          What you learned from each relationship, kept privately. {PRIVACY_SHORT}
        </p>

        {isLoading && <p className="mt-8 text-muted-foreground">Loading…</p>}
        {error && <p className="mt-8 text-destructive">{(error as Error).message}</p>}

        {!isLoading && !error && records.length === 0 && (
          <div className="mt-8 rounded-3xl bg-card p-8 text-center shadow-soft">
            <p className="text-lg font-semibold">Nothing here yet</p>
            <p className="mt-2 text-sm text-muted-foreground">
              When a relationship ends, your record and reflection will be saved here.
            </p>
          </div>
        )}

        <div className="mt-8 space-y-6">
          {records.map((r) => (
            <RecordCard
              key={r.id}
              record={r}
              canShare={!!activeCouple}
              partnerLabel={activeCouple ? "your current partner" : ""}
              shared={mySharedIds.has(r.id)}
            />
          ))}
        </div>
      </main>
    </div>
  );
}

function RecordCard({
  record,
  canShare,
  partnerLabel,
  shared,
}: {
  record: Past;
  canShare: boolean;
  partnerLabel: string;
  shared: boolean;
}) {
  const qc = useQueryClient();
  const [reflection, setReflection] = useState(record.reflection);
  const [busy, setBusy] = useState(false);

  useEffect(() => setReflection(record.reflection), [record.reflection]);

  async function saveReflection() {
    if (reflection === record.reflection) return;
    const { error } = await supabase
      .from("relationship_history")
      .update({ reflection })
      .eq("id", record.id);
    if (error) toast.error(error.message);
    else await qc.invalidateQueries({ queryKey: ["relationship_history"] });
  }

  async function toggleShare(on: boolean) {
    setBusy(true);
    const { error } = on
      ? await supabase.rpc("share_history_into_my_space", { _relationship_id: record.id })
      : await supabase.rpc("revoke_history_share", { _relationship_id: record.id });
    setBusy(false);
    if (error) toast.error(error.message);
    else await qc.invalidateQueries({ queryKey: ["history_shares"] });
  }

  return (
    <section className="rounded-3xl bg-card p-6 shadow-soft md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold">{record.partner_name || "Partner"}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {format(new Date(record.started_at), "d MMM yyyy")} –{" "}
            {format(new Date(record.ended_at), "d MMM yyyy")}
          </p>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">
          {outcomeLabel(record.outcome)}
        </span>
      </div>

      <label className="mt-6 block text-sm font-semibold" htmlFor={`reflection-${record.id}`}>
        What did you learn?
      </label>
      <Textarea
        id={`reflection-${record.id}`}
        className="mt-2"
        rows={4}
        value={reflection}
        onChange={(e) => setReflection(e.target.value)}
        onBlur={() => void saveReflection()}
        placeholder="Write what you want to carry into your next relationship."
      />
      <p className="mt-1 text-xs text-muted-foreground">
        Saved when you leave the box. Only you can see it.
      </p>

      {canShare && (
        <div className="mt-6 flex items-center justify-between gap-4 rounded-2xl bg-warm p-4">
          <div>
            <p className="text-sm font-semibold">Share this with {partnerLabel}</p>
            <p className="mt-1 text-xs text-muted-foreground">
              They see this record only while it is shared. You can stop at any time.
            </p>
          </div>
          <Switch
            checked={shared}
            disabled={busy}
            onCheckedChange={(on) => void toggleShare(on)}
            aria-label="Share this record"
          />
        </div>
      )}
    </section>
  );
}
