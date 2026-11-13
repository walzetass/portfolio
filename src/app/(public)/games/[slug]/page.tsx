import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FolderGit2, Gamepad2 } from "lucide-react";
import { getPublishedGameBySlug } from "@/features/public/queries";
import { getPublicLocale } from "@/lib/i18n/server";
import { publicDictionary } from "@/lib/i18n/dictionaries";
import { getLocalizedField } from "@/lib/utils";
import {
  sanitizeSandboxPermissions,
  validateEmbedUrl,
} from "@/lib/security/embed";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { TechnologyBadge } from "@/components/shared/technology-badge";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";
import { ImageViewer } from "@/components/shared/image-viewer";
import { GameEmbedPlayer } from "@/components/public/game-embed-player";

interface GameDetailProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: GameDetailProps): Promise<Metadata> {
  const { slug } = await params;
  const game = await getPublishedGameBySlug(slug);
  if (!game) return { title: "Game Not Found" };

  return {
    title: game.seo_title || game.title,
    description: game.seo_description || game.description.slice(0, 160),
    openGraph: {
      title: game.seo_title || game.title,
      description: game.seo_description || game.description.slice(0, 160),
      images: game.cover_url ? [game.cover_url] : undefined,
    },
  };
}

export default async function GameDetailPage({ params }: GameDetailProps) {
  const { slug } = await params;
  const [locale, game] = await Promise.all([
    getPublicLocale(),
    getPublishedGameBySlug(slug),
  ]);

  if (!game) {
    notFound();
  }

  const t = publicDictionary[locale].games;
  const title = getLocalizedField(game, "title", locale);
  const description = getLocalizedField(game, "description", locale);

  // Server-side allowlist verification before rendering iframe
  const embedCheck =
    game.embed_enabled && game.embed_url
      ? validateEmbedUrl(game.embed_url, game.embed_provider)
      : { valid: false };

  const sandboxValue = sanitizeSandboxPermissions(game.sandbox_permissions).join(" ");

  return (
    <article className="space-y-10">
      <Breadcrumbs
        items={[
          { label: locale === "id" ? "Beranda" : "Home", href: "/" },
          { label: t.title, href: "/games" },
          { label: title },
        ]}
      />

      <header className="space-y-4 border-b border-border pb-8">
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 text-foreground">
            <Gamepad2 className="h-3.5 w-3.5" />
            {game.genre}
          </span>
          <span>/</span>
          <span>{game.game_status.replace("_", " ")}</span>
          <span>/</span>
          <span>{game.game_type}</span>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {title}
        </h1>

        {game.repository_url ? (
          <div className="pt-2">
            <a
              href={game.repository_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-md border border-border bg-surface px-4 font-mono text-xs font-medium uppercase tracking-wider text-foreground transition-colors hover:border-foreground/40"
            >
              <FolderGit2 className="h-4 w-4" />
              <span>Repository</span>
            </a>
          </div>
        ) : null}
      </header>

      <GameEmbedPlayer
        title={title}
        embedUrl={game.embed_url}
        embedAllowed={embedCheck.valid}
        sandboxValue={sandboxValue}
        externalPlayUrl={game.external_play_url}
        labels={{
          playEmbedded: t.playEmbedded,
          openExternal: t.openExternal,
          unavailable: t.unavailable,
          embedError: t.embedError,
        }}
      />

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <MarkdownRenderer content={description} />
        </div>

        <aside className="space-y-6 lg:col-span-4">
          {game.technologies && game.technologies.length > 0 ? (
            <div className="rounded-lg border border-border bg-surface p-5">
              <h2 className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
                Tech Stack
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {game.technologies.map((tech) => (
                  <TechnologyBadge key={tech.id} name={tech.name} />
                ))}
              </div>
            </div>
          ) : null}
        </aside>
      </div>

      {game.game_images && game.game_images.length > 0 ? (
        <section className="space-y-4 border-t border-border pt-8">
          <h2 className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            Screenshots
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {game.game_images.map((img) => (
              <ImageViewer
                key={img.id}
                src={img.image_url}
                alt={img.alt_text || title}
                className="aspect-video"
              />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
