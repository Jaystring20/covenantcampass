import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { ThemeToggle } from "@/components/ThemeToggle";

/** Brand mark: two C-shapes facing each other form a compass dial, with a north needle at the top. Same geometry as public/icons. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="50 14 412 452" className={className} aria-hidden="true" focusable="false">
      <path
        d="M243.72 431.57 A176 176 0 0 1 243.72 80.43"
        fill="none"
        stroke="currentColor"
        strokeWidth="58"
      />
      <path
        d="M268.28 80.43 A176 176 0 0 1 268.28 431.57"
        fill="none"
        stroke="currentColor"
        strokeWidth="58"
      />
      <path d="M256 14 L280 62 L256 110 L232 62 Z" fill="currentColor" />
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
        <Link to="/dashboard">
          <Logo />
        </Link>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <Button variant="ghost" size="sm" onClick={signOut}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </Button>
        </div>
      </div>
    </header>
  );
}
