import Link from "next/link";
import { Plus, ExternalLink } from "lucide-react";
import { getAdminProjects } from "@/features/admin/queries";
import { deleteProjectAction } from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";

export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Kelola Proyek</h1>
          <p className="text-sm text-muted-foreground">
            Buat, sunting, terbitkan, atau arsipkan proyek portfolio.
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
        >
          <Plus className="h-4 w-4" />
          <span>Proyek Baru</span>
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          Belum ada proyek. Klik &ldquo;Proyek Baru&rdquo; untuk menambahkan.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border font-mono text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Judul</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Featured</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {projects.map((project) => (
                <tr key={project.id}>
                  <td className="px-4 py-3 font-medium">
                    <Link href={`/admin/projects/${project.id}`} className="hover:underline">
                      {project.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                    {project.category}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded border border-border px-2 py-0.5 font-mono text-[11px] uppercase">
                      {project.publication_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">
                    {project.is_featured ? "Ya" : "Tidak"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {project.publication_status === "published" ? (
                        <Link
                          href={`/projects/${project.slug}`}
                          target="_blank"
                          className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Lihat</span>
                        </Link>
                      ) : null}
                      <Link
                        href={`/admin/projects/${project.id}`}
                        className="inline-flex h-8 items-center rounded-md border border-border px-2.5 font-mono text-xs"
                      >
                        Edit
                      </Link>
                      <ConfirmDeleteButton
                        itemLabel={project.title}
                        onConfirm={async () => {
                          "use server";
                          await deleteProjectAction(project.id);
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
