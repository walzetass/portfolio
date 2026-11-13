import Link from "next/link";
import { Plus, ExternalLink } from "lucide-react";
import { getAdminGames } from "@/features/admin/queries";
import { deleteGameAction } from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";

export default async function AdminGamesPage() {
  const games = await getAdminGames();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kelola Games Lab</h1>
          <p className="text-sm text-muted-foreground">
            Tambahkan game playable, atur embed allowlist, atau tautan demo eksternal.
          </p>
        </div>
        <Link
          href="/admin/games/new"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
        >
          <Plus className="h-4 w-4" />
          <span>Game Baru</span>
        </Link>
      </div>

      {games.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          Belum ada game di Games Lab.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Genre</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {games.map((game) => (
                <tr key={game.id}>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/admin/games/${game.id}`} className="hover:underline">
                      {game.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {game.genre}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {game.embed_enabled ? `Embed (${game.embed_provider ?? "-"})` : "Eksternal"}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-border px-2 py-0.5 font-mono text-[11px] uppercase">
                      {game.publication_status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {game.publication_status === "published" ? (
                        <Link
                          href={`/games/${game.slug}`}
                          target="_blank"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Lihat</span>
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/games/${game.id}`}
                        className="inline-flex h-8 items-center rounded-md border border-border px-2.5 font-mono text-xs"
                      >
                        Edit
                      </Link>
                      <ConfirmDeleteButton
                        itemLabel={game.title}
                        onConfirm={async () => {
                          "use server";
                          await deleteGameAction(game.id);
                        }}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
