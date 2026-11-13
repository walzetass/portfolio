import type { Metadata } from "next";
import { Suspense } from "react";
import { Gamepad2 } from "lucide-react";
import {
  getAllTechnologies,
  getPublishedGames,
} from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { GameCard } from "@/components/public/game-card";
import { GameFilters } from "@/components/public/game-filters";
import { EmptyState } from "@/components/shared/empty-state";
import { ScrollReveal } from "@/components/shared/scroll-reveal";

export const metadata: Metadata = {
  title: "Games Lab",
  description: "Interactive web games, playable prototypes, and game engineering experiments.",
};

interface GamesPageProps {
  searchParams: Promise<{
    search?: string;
    genre?: string;
    technology?: string;
    status?: string;
  }>;
}

export default async function GamesPage({ searchParams }: GamesPageProps) {
  const params = await searchParams;

  const [locale, games, technologies] = await Promise.all([
    getPublicLocale(),
    getPublishedGames({
      search: params.search,
      genre: params.genre,
      technology: params.technology,
      status: params.status,
    }),
    getAllTechnologies(),
  ]);

  const t = publicDictionary[locale].games;
  const genres = Array.from(new Set(games.map((g) => g.genre).filter(Boolean)));

  return (
    <div className="space-y-8">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: t.title },
        ]}
      />

      <header className="rounded-lg border border-border bg-surface p-6 sm:p-8">
        <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          <Gamepad2 className="h-4 w-4 text-foreground" />
          <span>INTERACTIVE LAB</span>
        </div>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {t.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          {t.subtitle}
        </p>
      </header>

      <Suspense fallback={<div className="h-16 rounded-lg border border-border bg-surface" />}>
        <GameFilters
          technologies={technologies}
          genres={genres.length > 0 ? genres : ["arcade", "puzzle", "platformer", "strategy"]}
          locale={locale}
        />
      </Suspense>

      {games.length === 0 ? (
        <EmptyState title={t.empty} />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {games.map((game, idx) => (
            <ScrollReveal key={game.id} delayMs={(idx % 3) * 80}>
              <GameCard game={game} locale={locale} />
            </ScrollReveal>
          ))}
        </div>
      )}
    </div>
  );
}
