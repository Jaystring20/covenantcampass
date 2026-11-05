import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

/** Brand mark: a north-pointing leaf on a stem, the compass needle that also reads as growth. Same geometry as public/icons. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 464 464" className={className} aria-hidden="true" focusable="false">
      <path d="M232 372 Q349.6 369.5 356 252 Q238.4 254.5 232 372 Z" fill="currentColor" fillOpacity="0.6" />
      <rect x="224" y="306" width="16" height="124" fill="currentColor" />
      <path d="M232 40 Q380 185 232 330 Z" fill="currentColor" fillOpacity="0.6" />
      <path d="M232 40 Q84 185 232 330 Z" fill="currentColor" />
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
