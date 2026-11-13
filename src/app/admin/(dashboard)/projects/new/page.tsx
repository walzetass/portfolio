import { getAdminTechnologies } from "@/features/admin/queries";
import { ProjectForm } from "@/components/admin/project-form";

export default async function NewProjectPage() {
  const technologies = await getAdminTechnologies();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Proyek Baru</h1>
      </header>
      <ProjectForm allTechnologies={technologies} />
    </div>
  );
}
