"use client";

import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import type { Locale } from "@/types/database";

interface LanguageSwitcherProps {
  locale: Locale;
}

export function LanguageSwitcher({ locale }: LanguageSwitcherProps) {
  const router = useRouter();

  const toggleLocale = () => {
    const next: Locale = locale === "en" ? "id" : "en";
    document.cookie = `NEXT_LOCALE=${next}; path=/; max-age=31536000; SameSite=Lax`;
    router.refresh();
  };

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label="Switch language"
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-2.5 font-mono text-xs font-medium uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <Languages className="h-3.5 w-3.5 text-muted-foreground" />
      <span>{locale.toUpperCase()}</span>
    </button>
  );
}
