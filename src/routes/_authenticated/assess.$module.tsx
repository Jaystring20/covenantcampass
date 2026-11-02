import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Lock } from "lucide-react";
import { toast } from "sonner";
import { AppHeader } from "@/components/AppHeader";
import { coupleQuery, useMyResponse } from "@/hooks/use-couple";
import { MODULES, MODULE_IDS, type ModuleId } from "@/lib/frameworks";
import { WheelModule } from "@/components/assess/WheelModule";
import { ValuesModule } from "@/components/assess/ValuesModule";
import { ForcedModule } from "@/components/assess/ForcedModule";
import { LikertModule } from "@/components/assess/LikertModule";
import { VisionModule } from "@/components/assess/VisionModule";

export const Route = createFileRoute("/_authenticated/assess/$module")({
  beforeLoad: ({ params }) => { if (!MODULE_IDS.includes(params.module as ModuleId)) throw notFound(); },
  head: ({ params }) => ({ meta: [{ title: `${MODULES.find((m) => m.id === params.module)?.title ?? "Assessment"} — Together` }] }),
  component: AssessPage,
});

export type ModuleProps<T> = { initial: T | undefined; locked: boolean; onChange: (a: T) => void; onComplete: (a: T) => void };

function AssessPage() {
  const { module } = Route.useParams() as { module: ModuleId };
  const navigate = useNavigate();
  const meta = MODULES.find((m) => m.id === module)!;
  const { data: c } = useQuery(coupleQuery);
  const resp = useMyResponse<any>(module, c?.user.id);
  const locked = !!c?.myMember?.ready_to_reveal;

  const props: ModuleProps<any> = {
    initial: resp.data?.answers,
    locked,
    onChange: (a) => { if (!locked) void resp.save(a, resp.data?.status === "completed" ? "completed" : "in_progress"); },
    onComplete: async (a) => {
      try {
        await resp.save(a, "completed");
        toast.success(`${meta.title} saved privately`);
        navigate({ to: "/dashboard" });
      } catch (e) { toast.error((e as Error).message); }
    },
  };

  return (
    <div className="min-h-screen bg-background">
      <AppHeader />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/dashboard" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="mr-1 h-4 w-4" /> Dashboard</Link>
        <h1 className="mt-4 text-4xl font-semibold">{meta.title}</h1>
        <p className="mt-2 text-muted-foreground">{meta.blurb}</p>
        <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground"><Lock className="h-3.5 w-3.5" />
          {locked ? "Your answers are locked because you tapped Ready to Reveal." : "Private — saved as you go. Your partner can't see these answers."}</p>
        <div className="mt-8">
          {!c || resp.isLoading ? <p className="text-muted-foreground">Loading…</p> :
            module === "wheel" ? <WheelModule key={module} {...props} /> :
            module === "values" ? <ValuesModule key={module} {...props} /> :
            module === "vision" ? <VisionModule key={module} {...props} /> :
            module === "love" || module === "apology" ? <ForcedModule key={module} kind={module} {...props} /> :
            <LikertModule key={module} kind={module} {...props} />}
        </div>
      </main>
    </div>
  );
}
