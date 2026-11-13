import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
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
import { OUTCOMES, type Outcome } from "@/lib/relationship";

export function EndRelationship() {
  const qc = useQueryClient();
  const [outcome, setOutcome] = useState<Outcome>("ended_clarity");
  const [busy, setBusy] = useState(false);

  async function end() {
    setBusy(true);
    const { error } = await supabase.rpc("end_relationship", { _outcome: outcome });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Your relationship is closed and saved to your history.");
    await qc.invalidateQueries();
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button variant="outline">End this relationship</Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>How did this relationship end?</AlertDialogTitle>
          <AlertDialogDescription>
            Each of you keeps a private record in your own history. Ending closes the shared space
            for both of you.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <div className="space-y-2">
          {OUTCOMES.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={outcome === o.id}
              onClick={() => setOutcome(o.id)}
              className={`w-full rounded-2xl border p-4 text-left transition ${
                outcome === o.id ? "border-primary bg-warm" : "border-border hover:bg-muted"
              }`}
            >
              <span className="font-semibold">{o.label}</span>
              <span className="mt-1 block text-sm text-muted-foreground">{o.hint}</span>
            </button>
          ))}
        </div>
        <AlertDialogFooter>
          <AlertDialogCancel>Not yet</AlertDialogCancel>
          <AlertDialogAction disabled={busy} onClick={() => void end()}>
            Close and save
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
