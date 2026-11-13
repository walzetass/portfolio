"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import type { Locale, Technology } from "@/types/database";

interface ProjectFiltersProps {
  technologies: Technology[];
  categories: string[];
  locale: Locale;
}

export function ProjectFilters({
  technologies,
  categories,
  locale,
}: ProjectFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const t = publicDictionary[locale].projects;

  const [search, setSearch] = React.useState(searchParams.get("search") ?? "");
  const currentCategory = searchParams.get("category") ?? "all";
  const currentTech = searchParams.get("technology") ?? "all";
  const currentStatus = searchParams.get("status") ?? "all";

  const updateParam = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (!value || value === "all") {
      params.delete(key);
    } else {
      params.set(key, value);
    }
    params.delete("page");
    router.push(`/projects?${params.toString()}`);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateParam("search", search.trim());
  };

  return (
    <form
      onSubmit={handleSearchSubmit}
      className="grid gap-3 rounded-lg border border-border bg-surface p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="h-10 w-full rounded-md border border-border bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        />
      </div>

      <select
        aria-label="Filter by category"
        value={currentCategory}
        onChange={(e) => updateParam("category", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <option value="all">{t.allCategories}</option>
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by technology"
        value={currentTech}
        onChange={(e) => updateParam("technology", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <option value="all">{t.allTechnologies}</option>
        {technologies.map((tech) => (
          <option key={tech.id} value={tech.slug}>
            {tech.name}
          </option>
        ))}
      </select>

      <select
        aria-label="Filter by status"
        value={currentStatus}
        onChange={(e) => updateParam("status", e.target.value)}
        className="h-10 rounded-md border border-border bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <option value="all">{t.allStatuses}</option>
        <option value="completed">Completed</option>
        <option value="in_progress">In Progress</option>
        <option value="maintained">Maintained</option>
      </select>
    </form>
  );
}
