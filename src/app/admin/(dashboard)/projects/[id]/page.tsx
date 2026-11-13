import { notFound } from "next/navigation";
import {
  getAdminProjectById,
  getAdminTechnologies,
} from "@/features/admin/queries";
import { ProjectForm } from "@/components/admin/project-form";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, technologies] = await Promise.all([
    getAdminProjectById(id),
    getAdminTechnologies(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Edit Proyek: {project.title}</h1>
      </header>
      <ProjectForm initialProject={project} allTechnologies={technologies} />
    </div>
  );
}
