import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Lock, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { PRIVACY_SHORT } from "@/lib/privacy";
import { coupleQuery, progressQuery, statusFor, useMyResponse } from "@/hooks/use-couple";
import { AssessGuide } from "@/components/assess/AssessGuide";
import { MODULES, MODULE_IDS, stageModules, type ModuleId } from "@/lib/frameworks";
import { WheelModule } from "@/components/assess/WheelModule";
import { ValuesModule } from "@/components/assess/ValuesModule";
import { ForcedModule } from "@/components/assess/ForcedModule";
import { LikertModule } from "@/components/assess/LikertModule";
import { VisionModule } from "@/components/assess/VisionModule";

export const Route = createFileRoute("/_authenticated/assess/$module")({
  beforeLoad: ({ params }) => {
    if (!MODULE_IDS.includes(params.module as ModuleId)) throw notFound();
  },
  head: ({ params }) => ({
    meta: [
      {
        title: `${MODULES.find((m) => m.id === params.module)?.title ?? "Assessment"} — Covenant Compass`,
      },
    ],
  }),
  component: AssessPage,
});

export type ModuleProps<T> = {
  initial: T | undefined;
  locked: boolean;
  onChange: (a: T) => void;
  onComplete: (a: T) => void;
};

function AssessPage() {
  const { module } = Route.useParams() as { module: ModuleId };
  const navigate = useNavigate();
  const meta = MODULES.find((m) => m.id === module)!;
  const { data: c } = useQuery(coupleQuery);
  const resp = useMyResponse<any>(module, c?.user.id);
  const { data: progress = [] } = useQuery({ ...progressQuery, enabled: !!c?.couple });
  const stageDone = stageModules(c?.couple?.stage).every(
    (m) => statusFor(progress, c?.user.id, m) === "completed",
  );
  // Ready only locks answers once every assessment for the stage is complete.
  const locked = !!c?.myMember?.ready_to_reveal && stageDone;
  const qc = useQueryClient();
  const [version, setVersion] = useState(0);
  const [retaking, setRetaking] = useState(false);
  const completed = resp.data?.status === "completed";
  // Saved versions of this assessment (owner-only history rows).
  const { data: savedVersions } = useQuery({
    queryKey: ["saved-versions", module, c?.user.id],
    enabled: !!c?.user.id,
    queryFn: async () => {
      const { data, error, count } = await supabase
        .from("assessment_history")
        .select("completed_at", { count: "exact" })
        .eq("module", module)
        .order("completed_at", { ascending: false })
        .limit(1);
      if (error) throw error;
      return { count: count ?? 0, last: (data?.[0]?.completed_at as string | undefined) ?? null };
    },
  });

  // Archive the completed answers to history, then start a blank pass.
  async function retake() {
    setRetaking(true);
    try {
      await resp.flush();
      const { error } = await supabase.rpc("retake_assessment", { _module: module });
      if (error) throw error;
      await qc.invalidateQueries({ queryKey: ["response", module] });
      await qc.invalidateQueries({ queryKey: ["progress"] });
      setVersion((v) => v + 1);
      toast.success(`${meta.title} saved to your history. Start fresh when you're ready.`);
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setRetaking(false);
    }
  }

  const props: ModuleProps<any> = {
    initial: resp.data?.answers,
    locked,
    onChange: (a) => {
      if (!locked)
        void resp.save(a, resp.data?.status === "completed" ? "completed" : "in_progress");
    },
    onComplete: async (a) => {
      try {
        await resp.save(a, "completed");
        toast.success(`${meta.title} saved privately`);
        navigate({ to: "/dashboard" });
      } catch (e) {
        toast.error((e as Error).message);
      }
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link
          to="/dashboard"
          className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="mr-1 h-4 w-4" /> Dashboard
        </Link>
        <h1 className="mt-4 text-4xl font-semibold">{meta.title}</h1>
        <p className="mt-2 text-muted-foreground">{meta.blurb}</p>
        <AssessGuide module={module} />
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
          <Lock className="h-3.5 w-3.5" />
          {locked
            ? "Your answers are locked because you tapped Ready to Reveal."
            : `${PRIVACY_SHORT} Saved as you go.`}
        </p>
        {savedVersions && savedVersions.count > 0 && (
          <p className="mt-2 text-xs text-muted-foreground">
            {savedVersions.count} saved {savedVersions.count === 1 ? "version" : "versions"}
            {savedVersions.last
              ? ` · last saved ${format(new Date(savedVersions.last), "d MMM yyyy")}`
              : ""}
          </p>
        )}
        {completed && !locked && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="sm" className="mt-4" disabled={retaking}>
                <RotateCcw className="mr-2 h-4 w-4" /> Retake assessment
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Start {meta.title} again?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your current answers will be saved to your history with today's date, then you'll
                  start with a blank form. Only you can see either version.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep my answers</AlertDialogCancel>
                <AlertDialogAction onClick={retake}>Yes, retake</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
        <div className="mt-8">
          {!c || resp.isLoading ? (
            <p className="text-muted-foreground">Loading…</p>
          ) : module === "wheel" ? (
            <WheelModule key={`${module}-${version}`} {...props} />
          ) : module === "values" ? (
            <ValuesModule key={`${module}-${version}`} {...props} />
          ) : module === "vision" ? (
            <VisionModule key={`${module}-${version}`} {...props} />
          ) : module === "love" || module === "apology" ? (
            <ForcedModule key={`${module}-${version}`} kind={module} {...props} />
          ) : (
            <LikertModule key={`${module}-${version}`} kind={module} {...props} />
          )}
        </div>
      </main>
    </div>
  );
}
