// Light, dark, or follow the device. A choice is saved on this device only.
export type ThemeChoice = "light" | "dark" | "system";

const KEY = "theme";

export function readTheme(): ThemeChoice {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

// Pure, so it can be tested: decides whether the dark palette should apply.
export function resolveDark(choice: ThemeChoice, systemPrefersDark: boolean): boolean {
  if (choice === "dark") return true;
  if (choice === "light") return false;
  return systemPrefersDark;
}

export function applyTheme(choice: ThemeChoice): void {
  const systemPrefersDark =
    typeof window !== "undefined" && window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.classList.toggle("dark", resolveDark(choice, systemPrefersDark));
}

export function saveTheme(choice: ThemeChoice): void {
  try {
    if (choice === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Private browsing or blocked storage: the choice still applies for this visit.
  }
  applyTheme(choice);
}

// The order a press cycles through.
export const NEXT: Record<ThemeChoice, ThemeChoice> = {
  system: "light",
  light: "dark",
  dark: "system",
};
