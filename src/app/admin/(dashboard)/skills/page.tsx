import { getAdminSkills } from "@/features/admin/queries";
import { SkillsManager } from "@/components/admin/skills-manager";

export default async function AdminSkillsPage() {
  const skills = await getAdminSkills();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Kelola Keahlian</h1>
        <p className="text-sm text-muted-foreground">
          Atur daftar keahlian teknis berdasarkan kategori tanpa progress bar.
        </p>
      </header>
      <SkillsManager skills={skills} />
    </div>
  );
}
