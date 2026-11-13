"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toast } from "sonner";
import { saveGameAction } from "@/features/admin/actions";
import { slugify } from "@/lib/utils";
import {
  ALLOWED_SANDBOX_PERMISSIONS,
  DEFAULT_SANDBOX_PERMISSIONS,
} from "@/lib/security/embed";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { FileUploadField } from "@/components/admin/file-upload-field";
import type { EmbedProvider, GameWithRelations, Technology } from "@/types/database";

interface GameFormProps {
  initialGame?: GameWithRelations | null;
  allTechnologies: Technology[];
}

export function GameForm({ initialGame, allTechnologies }: GameFormProps) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  const [title, setTitle] = React.useState(initialGame?.title ?? "");
  const [titleId, setTitleId] = React.useState(initialGame?.title_id ?? "");
  const [slug, setSlug] = React.useState(initialGame?.slug ?? "");
  const [description, setDescription] = React.useState(initialGame?.description ?? "");
  const [descriptionId, setDescriptionId] = React.useState(initialGame?.description_id ?? "");
  const [genre, setGenre] = React.useState(initialGame?.genre ?? "arcade");
  const [coverUrl, setCoverUrl] = React.useState(initialGame?.cover_url ?? "");
  const [gameStatus, setGameStatus] = React.useState(initialGame?.game_status ?? "playable");
  const [gameType, setGameType] = React.useState(initialGame?.game_type ?? "web");
  const [embedEnabled, setEmbedEnabled] = React.useState(initialGame?.embed_enabled ?? false);
  const [embedProvider, setEmbedProvider] = React.useState<EmbedProvider | "">(
    initialGame?.embed_provider ?? "itch.io"
  );
  const [embedUrl, setEmbedUrl] = React.useState(initialGame?.embed_url ?? "");
  const [sandboxPermissions, setSandboxPermissions] = React.useState<string[]>(
    initialGame?.sandbox_permissions ?? [...DEFAULT_SANDBOX_PERMISSIONS]
  );
  const [externalPlayUrl, setExternalPlayUrl] = React.useState(
    initialGame?.external_play_url ?? ""
  );
  const [repositoryUrl, setRepositoryUrl] = React.useState(initialGame?.repository_url ?? "");
  const [isFeatured, setIsFeatured] = React.useState(initialGame?.is_featured ?? false);
  const [publicationStatus, setPublicationStatus] = React.useState(
    initialGame?.publication_status ?? "draft"
  );
  const [sortOrder, setSortOrder] = React.useState(initialGame?.sort_order ?? 0);
  const [selectedTechIds, setSelectedTechIds] = React.useState<string[]>(
    initialGame?.technologies?.map((t) => t.id) ?? []
  );
  const [screenshots, setScreenshots] = React.useState<
    Array<{ image_url: string; alt_text: string }>
  >(
    initialGame?.game_images?.map((img) => ({
      image_url: img.image_url,
      alt_text: img.alt_text,
    })) ?? []
  );

  const togglePerm = (perm: string) => {
    setSandboxPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const toggleTech = (id: string) => {
    setSelectedTechIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent, overrideStatus?: "draft" | "published") => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveGameAction(
        initialGame?.id ?? null,
        {
          title,
          title_id: titleId || null,
          slug,
          description,
          description_id: descriptionId || null,
          genre,
          cover_url: coverUrl || null,
          game_status: gameStatus,
          game_type: gameType,
          embed_enabled: embedEnabled,
          embed_url: embedUrl || null,
          embed_provider: embedEnabled && embedProvider ? embedProvider : null,
          sandbox_permissions: sandboxPermissions,
          external_play_url: externalPlayUrl || null,
          repository_url: repositoryUrl || null,
          is_featured: isFeatured,
          publication_status: overrideStatus ?? publicationStatus,
          sort_order: sortOrder,
        },
        selectedTechIds,
        screenshots
      );

      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan game");
        return;
      }

      toast.success("Game berhasil disimpan");
      router.push("/admin/games");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      <div className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Judul Game (EN) *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (!initialGame) setSlug(slugify(e.target.value));
            }}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Judul Game (ID)</label>
          <input
            type="text"
            value={titleId}
            onChange={(e) => setTitleId(e.target.value)}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Slug *</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs"
          />
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase text-foreground">Genre</label>
            <input
              type="text"
              required
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase text-foreground">Status</label>
            <select
              value={gameStatus}
              onChange={(e) => setGameStatus(e.target.value as typeof gameStatus)}
              className="h-10 w-full rounded-md border border-border bg-background px-2 text-xs"
            >
              <option value="prototype">Prototype</option>
              <option value="in_development">In Dev</option>
              <option value="playable">Playable</option>
              <option value="released">Released</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase text-foreground">Tipe</label>
            <select
              value={gameType}
              onChange={(e) => setGameType(e.target.value as typeof gameType)}
              className="h-10 w-full rounded-md border border-border bg-background px-2 text-xs"
            >
              <option value="web">Web</option>
              <option value="desktop">Desktop</option>
              <option value="mobile">Mobile</option>
              <option value="hybrid">Hybrid</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <MarkdownEditor
          id="game-desc-en"
          label="Deskripsi Game (EN — Markdown) *"
          value={description}
          onChange={setDescription}
        />
        <MarkdownEditor
          id="game-desc-id"
          label="Deskripsi Game (ID — Markdown)"
          value={descriptionId}
          onChange={setDescriptionId}
        />
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Konfigurasi Pemutar & Keamanan Embed
        </h2>

        <label className="flex items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={embedEnabled}
            onChange={(e) => setEmbedEnabled(e.target.checked)}
          />
          <span>Aktifkan Embedded Player (hanya domain allowlist)</span>
        </label>

        {embedEnabled ? (
          <div className="grid gap-4 rounded-md border border-border bg-background p-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase text-foreground">
                Provider Embed (Allowlist)
              </label>
              <select
                value={embedProvider}
                onChange={(e) => setEmbedProvider(e.target.value as EmbedProvider)}
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              >
                <option value="itch.io">itch.io (*.itch.io)</option>
                <option value="play.unity.com">play.unity.com</option>
                <option value="codepen.io">codepen.io</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="font-mono text-xs uppercase text-foreground">
                Embed URL (HTTPS)
              </label>
              <input
                type="url"
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                placeholder="https://itch.io/embed/..."
                className="h-10 w-full rounded-md border border-border bg-surface px-3 text-sm"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <span className="block font-mono text-xs uppercase text-foreground">
                Izin Sandbox Minimum
              </span>
              <div className="flex flex-wrap gap-3">
                {ALLOWED_SANDBOX_PERMISSIONS.map((perm) => (
                  <label key={perm} className="inline-flex items-center gap-1.5 font-mono text-xs">
                    <input
                      type="checkbox"
                      checked={sandboxPermissions.includes(perm)}
                      onChange={() => togglePerm(perm)}
                    />
                    <span>{perm}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="url"
            placeholder="External Play URL (fallback / tab baru)"
            value={externalPlayUrl}
            onChange={(e) => setExternalPlayUrl(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="url"
            placeholder="Repository URL"
            value={repositoryUrl}
            onChange={(e) => setRepositoryUrl(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="url"
            placeholder="URL Sampul Game"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm"
          />
          <FileUploadField
            label="Unggah Sampul"
            folder="games"
            onUploaded={(url) => setCoverUrl(url)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-foreground">Screenshots</span>
            <FileUploadField
              label="Tambah Screenshot"
              folder="games/screenshots"
              onUploaded={(url) =>
                setScreenshots((prev) => [...prev, { image_url: url, alt_text: title }])
              }
            />
          </div>
          {screenshots.map((item, idx) => (
            <div key={`${item.image_url}-${idx}`} className="flex items-center gap-2">
              <input
                type="url"
                value={item.image_url}
                onChange={(e) =>
                  setScreenshots((prev) =>
                    prev.map((g, i) => (i === idx ? { ...g, image_url: e.target.value } : g))
                  )
                }
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => setScreenshots((prev) => prev.filter((_, i) => i !== idx))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <span className="block font-mono text-xs uppercase text-foreground">Teknologi</span>
          <div className="flex flex-wrap gap-2">
            {allTechnologies.map((tech) => {
              const active = selectedTechIds.includes(tech.id);
              return (
                <button
                  key={tech.id}
                  type="button"
                  onClick={() => toggleTech(tech.id)}
                  className={`rounded-md border px-2.5 py-1 font-mono text-xs ${
                    active
                      ? "border-accent bg-accent font-semibold text-accent-foreground"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {tech.name}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-3">
        <select
          value={publicationStatus}
          onChange={(e) => setPublicationStatus(e.target.value as typeof publicationStatus)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="draft">Draft</option>
          <option value="published">Published</option>
          <option value="archived">Archived</option>
        </select>
        <input
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          placeholder="Urutan"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          <span>Featured</span>
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, "draft")}
          className="h-10 rounded-md border border-border bg-surface px-4 font-mono text-xs font-medium uppercase"
        >
          Simpan Draf
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, "published")}
          className="h-10 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase text-accent-foreground"
        >
          {saving ? "Menyimpan..." : "Simpan & Terbitkan"}
        </button>
      </div>
    </form>
  );
}
