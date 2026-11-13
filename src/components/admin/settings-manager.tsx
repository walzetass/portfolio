"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { saveSiteSettingsAction } from "@/features/admin/actions";
import type { GeneralSiteSettings } from "@/types/database";

export function SettingsManager({ initial }: { initial: GeneralSiteSettings }) {
  const router = useRouter();
  const [settings, setSettings] = React.useState<GeneralSiteSettings>(initial);
  const [saving, setSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSiteSettingsAction(settings);
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan pengaturan");
        return;
      }
      toast.success("Pengaturan situs disimpan");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const toggleNav = (key: keyof GeneralSiteSettings["nav_visibility"]) => {
    setSettings((prev) => ({
      ...prev,
      nav_visibility: {
        ...prev.nav_visibility,
        [key]: !prev.nav_visibility[key],
      },
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 rounded-lg border border-border bg-surface p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Nama Website</label>
          <input
            type="text"
            required
            value={settings.site_name}
            onChange={(e) => setSettings({ ...settings, site_name: e.target.value })}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Tema Bawaan</label>
          <select
            value={settings.default_theme}
            onChange={(e) =>
              setSettings({
                ...settings,
                default_theme: e.target.value as GeneralSiteSettings["default_theme"],
              })
            }
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="system">System</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="font-mono text-xs uppercase text-foreground">SEO Title Bawaan</label>
          <input
            type="text"
            value={settings.default_seo_title}
            onChange={(e) => setSettings({ ...settings, default_seo_title: e.target.value })}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="font-mono text-xs uppercase text-foreground">
            SEO Description Bawaan
          </label>
          <textarea
            rows={2}
            value={settings.default_seo_description}
            onChange={(e) =>
              setSettings({ ...settings, default_seo_description: e.target.value })
            }
            className="w-full rounded-md border border-border bg-background p-3 text-sm"
          />
        </div>

        <div className="space-y-1.5 sm:col-span-2">
          <label className="font-mono text-xs uppercase text-foreground">Teks Footer</label>
          <input
            type="text"
            value={settings.footer_text}
            onChange={(e) => setSettings({ ...settings, footer_text: e.target.value })}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <span className="block font-mono text-xs uppercase text-muted-foreground">
          Visibilitas Navigasi Publik
        </span>
        <div className="flex flex-wrap gap-4">
          {(
            Object.keys(settings.nav_visibility) as Array<
              keyof GeneralSiteSettings["nav_visibility"]
            >
          ).map((key) => (
            <label key={key} className="inline-flex items-center gap-2 text-sm capitalize">
              <input
                type="checkbox"
                checked={settings.nav_visibility[key]}
                onChange={() => toggleNav(key)}
              />
              <span>{key}</span>
            </label>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="h-10 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase text-accent-foreground"
      >
        {saving ? "Menyimpan..." : "Simpan Pengaturan"}
      </button>
    </form>
  );
}
