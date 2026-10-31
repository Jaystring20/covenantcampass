import type { Status } from "@/hooks/use-couple";
import { cn } from "@/lib/utils";

const MAP: Record<Status, { label: string; cls: string }> = {
  not_started: { label: "Not Started", cls: "bg-muted text-muted-foreground" },
  in_progress: { label: "In Progress", cls: "bg-warning/20 text-foreground" },
  completed: { label: "Completed", cls: "bg-success/15 text-success" },
};

export function StatusBadge({ status }: { status: Status }) {
  const m = MAP[status];
  return <span className={cn("rounded-full px-2.5 py-1 font-medium", m.cls)}>{m.label}</span>;
}
