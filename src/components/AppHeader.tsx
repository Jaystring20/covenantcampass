import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

/** Brand mark: a compass needle resting on a trellis rail. Same geometry as public/icons. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="88 62 336 418" className={className} aria-hidden="true" focusable="false">
      <path d="M256 70 L346 256 L166 256 Z" fill="currentColor" />
      <path d="M256 442 L346 256 L166 256 Z" fill="currentColor" fillOpacity="0.5" />
      <circle cx="256" cy="256" r="24" fill="var(--primary)" />
      <rect x="96" y="462" width="320" height="16" rx="8" fill="currentColor" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em]">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <BrandMark className="h-[70%] w-[70%]" />
      </span>
      Covenant Compass
    </span>
  );
}

export function AppHeader() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4">
        <Link to="/dashboard"><Logo /></Link>
        <Button variant="ghost" size="sm" onClick={signOut}>
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </div>
    </header>
  );
}
