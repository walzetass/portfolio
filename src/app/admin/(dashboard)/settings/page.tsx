import { getAdminGeneralSettings } from "@/features/admin/queries";
import { SettingsManager } from "@/components/admin/settings-manager";

export default async function AdminSettingsPage() {
  const settings = await getAdminGeneralSettings();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Pengaturan Situs</h1>
        <p className="text-sm text-muted-foreground">
          Konfigurasi nama website, SEO bawaan, teks footer, dan visibilitas menu.
        </p>
      </header>
      <SettingsManager initial={settings} />
    </div>
  );
}
