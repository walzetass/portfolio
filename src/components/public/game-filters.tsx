"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, Technology } from "@/types/database";

interface GameFiltersProps {
  technologies: Technology[];
  genres: string[];
  locale: Locale;
}

export function GameFilters({ technologies, genres, locale }: GameFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = publicDictionary[locale].games;

  const [search, setSearch] = React.useState(searchParams.get("search") ?? "");
  const currentGenre = searchParams.get("genre") ?? "all";
  const currentTech = searchParams.get("technology") ?? "all";
  const currentStatus = searchParams.get("status") ?? "all";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    router.push(`/games?${params.toString()}`);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        updateParam("search", search.trim());
      }}
      className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>

      <select
        aria-label="Filter by genre"
        value={currentGenre}
        onChange={(e) => updateParam("genre", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        <option value="all">{locale === "id" ? "Semua genre" : "All genres"}</option>
        {genres.map((g) => (
          <option key={g} value={g}>
            {g}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by technology"
        value={currentTech}
        onChange={(e) => updateParam("technology", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        <option value="all">{locale === "id" ? "Semua teknologi" : "All technologies"}</option>
        {technologies.map((tech) => (
          <option key={tech.id} value={tech.slug}>
            {tech.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by development status"
        value={currentStatus}
        onChange={(e) => updateParam("status", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground"
      >
        <option value="all">{locale === "id" ? "Semua status" : "All statuses"}</option>
        <option value="playable">Playable</option>
        <option value="released">Released</option>
        <option value="prototype">Prototype</option>
        <option value="in_development">In Development</option>
      </select>
    </form>
  );
}
