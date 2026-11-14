import { useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NEXT, readTheme, saveTheme, type ThemeChoice } from "@/lib/theme";

const LABEL: Record<ThemeChoice, string> = {
  light: "Light",
  dark: "Dark",
  system: "Device setting",
};

export function ThemeToggle() {
  const [choice, setChoice] = useState<ThemeChoice>(() => readTheme());
  const Icon = choice === "dark" ? Moon : choice === "light" ? Sun : Monitor;
  const next = NEXT[choice];

  function cycle() {
    saveTheme(next);
    setChoice(next);
  }

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={cycle}
      aria-label={`Theme: ${LABEL[choice]}. Switch to ${LABEL[next]}.`}
      title={`Theme: ${LABEL[choice]}`}
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span className="sr-only sm:not-sr-only sm:ml-2">{LABEL[choice]}</span>
    </Button>
  );
}
