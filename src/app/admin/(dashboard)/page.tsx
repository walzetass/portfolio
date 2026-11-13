import Link from "next/link";
import { adminDictionary } from "@/lib/i18n/dictionaries";
import { getAdminOverviewStats } from "@/features/admin/queries";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();
  const t = adminDictionary.id.overview;

  const cards = [
    { label: t.totalProjects, value: stats.totalProjects, href: "/admin/projects" },
    { label: t.publishedProjects, value: stats.publishedProjects, href: "/admin/projects" },
    { label: t.draftProjects, value: stats.draftProjects, href: "/admin/projects" },
    { label: t.totalGames, value: stats.totalGames, href: "/admin/games" },
    { label: t.publishedGames, value: stats.publishedGames, href: "/admin/games" },
    { label: t.totalSkills, value: stats.totalSkills, href: "/admin/skills" },
    { label: t.totalCertificates, value: stats.totalCertificates, href: "/admin/certificates" },
    { label: t.unreadMessages, value: stats.unreadMessages, href: "/admin/messages" },
  ];

  return (
    <div className="space-y-8">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          {t.title}
        </h1>
        <p className="text-sm text-muted-foreground">{t.subtitle}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="rounded-lg border border-border bg-surface p-5 transition-colors hover:border-foreground/40"
          >
            <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-semibold tracking-tight text-foreground">
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-border bg-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Proyek Terbaru Diperbarui
            </h2>
            <Link href="/admin/projects" className="font-mono text-xs underline underline-offset-4">
              Kelola
            </Link>
          </div>
          {stats.recentProjects.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada proyek.</p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.recentProjects.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-sm">
                  <Link href={`/admin/projects/${p.id}`} className="font-medium hover:underline">
                    {p.title}
                  </Link>
                  <span className="rounded border border-border px-2 py-0.5 font-mono text-[11px] uppercase text-muted-foreground">
                    {p.publication_status}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-lg border border-border bg-surface p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
              Pesan Masuk Terbaru
            </h2>
            <Link href="/admin/messages" className="font-mono text-xs underline underline-offset-4">
              Lihat semua
            </Link>
          </div>
          {stats.recentMessages.length === 0 ? (
            <p className="text-sm text-muted-foreground">Belum ada pesan masuk.</p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.recentMessages.map((m) => (
                <li key={m.id} className="flex items-center justify-between py-2.5 text-sm">
                  <div className="min-w-0 pr-3">
                    <p className="truncate font-medium text-foreground">{m.subject}</p>
                    <p className="truncate text-xs text-muted-foreground">{m.name}</p>
                  </div>
                  {!m.is_read ? (
                    <span className="rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold text-accent-foreground">
                      BARU
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
