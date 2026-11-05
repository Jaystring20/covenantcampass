import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

/** The CC monogram inside a compass ring, with a north pointer. Same geometry as the app icon in public/icons. */
export function CCMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 464 464" className={className} aria-hidden="true" focusable="false">
      <circle cx="232" cy="232" r="226" fill="none" stroke="currentColor" strokeWidth="12" />
      <path d="M232 0 L246 18 L232 36 L218 18 Z" fill="currentColor" />
      <g transform="translate(40 40)">
        <path d="M140.02 243.79 A72 72 0 1 1 140.02 140.21" fill="none" stroke="currentColor" strokeWidth="36" />
        <path d="M243.98 140.21 A72 72 0 1 1 243.98 243.79" fill="none" stroke="currentColor" strokeWidth="36" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-semibold tracking-[-0.01em]">
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
        <CCMark className="h-[70%] w-[70%]" />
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
