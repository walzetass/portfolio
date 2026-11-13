import { getAdminProfileAndSocials } from "@/features/admin/queries";
import { AboutManager } from "@/components/admin/about-manager";

export default async function AdminAboutPage() {
  const { profile, socialLinks } = await getAdminProfileAndSocials();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Profil & Tentang</h1>
        <p className="text-sm text-muted-foreground">
          Kelola identitas Hero, biografi, pendidikan, visibilitas email, dan tautan sosial.
        </p>
      </header>
      <AboutManager profile={profile} socialLinks={socialLinks} />
    </div>
  );
}
