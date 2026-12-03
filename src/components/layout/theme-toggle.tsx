"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

const MODES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const;

/** Cycles Light → Dark → System. "System" follows the device setting
    (the default), so the button reads exactly where it is headed. */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // next-themes resolves the theme on the client only — render a
  // layout-stable placeholder until mounted to avoid hydration mismatch.
  useEffect(() => setMounted(true), []);
  if (!mounted) {
    return <span className="inline-flex h-10 w-10" aria-hidden />;
  }

  const index = Math.max(MODES.findIndex((mode) => mode.value === theme), 0);
  const current = MODES[index]!;
  const next = MODES[(index + 1) % MODES.length]!;
  const Icon = current.icon;

  return (
    <button
      type="button"
      onClick={() => setTheme(next.value)}
      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      aria-label={`Color theme: ${current.label}. Activate to switch to ${next.label}.`}
      title={`Theme: ${current.label} — click for ${next.label}`}
    >
      <Icon className="h-5 w-5" aria-hidden />
    </button>
  );
}
