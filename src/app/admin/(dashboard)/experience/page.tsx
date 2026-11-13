import { getAdminExperiences } from "@/features/admin/queries";
import { ExperienceManager } from "@/components/admin/experience-manager";

export default async function AdminExperiencePage() {
  const experiences = await getAdminExperiences();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Kelola Pengalaman</h1>
        <p className="text-sm text-muted-foreground">
          Catat pengalaman kerja, magang, organisasi, kepemimpinan, dan relawan.
        </p>
      </header>
      <ExperienceManager experiences={experiences} />
    </div>
  );
}
