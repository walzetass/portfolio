import Link from "next/link";
import { ArrowUpRight, Gamepad2, Play } from "lucide-react";
import { TechnologyBadge } from "@/components/shared/technology-badge";
import { getLocalizedField } from "@/lib/utils";
import type { GameWithRelations, Locale } from "@/types/database";

interface GameCardProps {
  game: GameWithRelations;
  locale: Locale;
}

export function GameCard({ game, locale }: GameCardProps) {
  const title = getLocalizedField(game, "title", locale);
  const description = getLocalizedField(game, "description", locale);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-foreground/40">
      <Link href={`/games/${game.slug}`} className="block overflow-hidden border-b border-border bg-background">
        {game.cover_url ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={game.cover_url}
            alt={title}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex aspect-[16/10] w-full items-center justify-center bg-background font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <Gamepad2 className="mr-2 h-4 w-4" />
            {game.genre}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col justify-between p-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
            <span>{game.genre}</span>
            <span className="rounded border border-border px-1.5 py-0.5">
              {game.game_status.replace("_", " ")}
            </span>
          </div>

          <Link href={`/games/${game.slug}`} className="block">
            <h3 className="text-lg font-semibold tracking-tight text-foreground group-hover:underline group-hover:decoration-accent group-hover:underline-offset-4">
              {title}
            </h3>
          </Link>

          <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {description}
          </p>
        </div>

        <div className="mt-5 space-y-4">
          {game.technologies && game.technologies.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {game.technologies.slice(0, 4).map((tech) => (
                <TechnologyBadge key={tech.id} name={tech.name} />
              ))}
            </div>
          ) : null}

          <div className="flex items-center justify-between border-t border-border pt-3">
            <Link
              href={`/games/${game.slug}`}
              className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-foreground"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{game.embed_enabled ? "Play / Details" : "Details"}</span>
            </Link>

            {game.external_play_url ? (
              <a
                href={game.external_play_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground"
              >
                <span>External</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
