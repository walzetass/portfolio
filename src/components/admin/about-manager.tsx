"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  deleteSocialLinkAction,
  saveProfileAction,
  saveSocialLinkAction,
} from "@/features/admin/actions";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import type { Profile, SocialLink } from "@/types/database";

export function AboutManager({
  profile,
  socialLinks,
}: {
  profile: Profile | null;
  socialLinks: SocialLink[];
}) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);

  const [fullName, setFullName] = React.useState(profile?.full_name ?? "M. Ihwal Maulana");
  const [titleEn, setTitleEn] = React.useState(profile?.professional_title ?? "");
  const [titleId, setTitleId] = React.useState(profile?.professional_title_id ?? "");
  const [shortBioEn, setShortBioEn] = React.useState(profile?.short_bio ?? "");
  const [shortBioId, setShortBioId] = React.useState(profile?.short_bio_id ?? "");
  const [bioEn, setBioEn] = React.useState(profile?.biography ?? "");
  const [bioId, setBioId] = React.useState(profile?.biography_id ?? "");
  const [avatarUrl, setAvatarUrl] = React.useState(profile?.avatar_url ?? "");
  const [location, setLocation] = React.useState(profile?.location ?? "");
  const [contactEmail, setContactEmail] = React.useState(profile?.contact_email ?? "");
  const [emailPublic, setEmailPublic] = React.useState(profile?.email_public ?? false);
  const [availabilityEn, setAvailabilityEn] = React.useState(
    profile?.availability_status ?? "Open to opportunities"
  );
  const [availabilityId, setAvailabilityId] = React.useState(
    profile?.availability_status_id ?? ""
  );
  const [educationEn, setEducationEn] = React.useState(profile?.education_summary ?? "");
  const [educationId, setEducationId] = React.useState(profile?.education_summary_id ?? "");

  // Social links
  const [platform, setPlatform] = React.useState("github");
  const [label, setLabel] = React.useState("");
  const [url, setUrl] = React.useState("");

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveProfileAction(profile?.id ?? null, {
        full_name: fullName,
        professional_title: titleEn,
        professional_title_id: titleId || null,
        short_bio: shortBioEn,
        short_bio_id: shortBioId || null,
        biography: bioEn,
        biography_id: bioId || null,
        avatar_url: avatarUrl || null,
        location: location || null,
        contact_email: contactEmail || "",
        email_public: emailPublic,
        availability_status: availabilityEn,
        availability_status_id: availabilityId || null,
        education_summary: educationEn || null,
        education_summary_id: educationId || null,
      });

      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan profil");
        return;
      }
      toast.success("Profil berhasil disimpan");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const handleAddSocial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await saveSocialLinkAction({
      platform,
      label: label || platform,
      url,
      is_visible: true,
      sort_order: socialLinks.length,
    });
    if (!res.ok) {
      toast.error(res.error ?? "Gagal menambah tautan sosial");
      return;
    }
    toast.success("Tautan sosial ditambahkan");
    setLabel("");
    setUrl("");
    router.refresh();
  };

  return (
    <div className="space-y-10">
      <form onSubmit={handleSaveProfile} className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Informasi Profil & Hero
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Nama Lengkap"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Lokasi"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Gelar Profesional (EN)"
            value={titleEn}
            onChange={(e) => setTitleEn(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Gelar Profesional (ID)"
            value={titleId}
            onChange={(e) => setTitleId(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Status Ketersediaan (EN)"
            value={availabilityEn}
            onChange={(e) => setAvailabilityEn(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            placeholder="Status Ketersediaan (ID)"
            value={availabilityId}
            onChange={(e) => setAvailabilityId(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="email"
            placeholder="Email Kontak"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={emailPublic}
              onChange={(e) => setEmailPublic(e.target.checked)}
            />
            <span>Tampilkan email di halaman kontak publik</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="url"
            placeholder="URL Foto Profil"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm"
          />
          <FileUploadField
            label="Unggah Foto Profil"
            folder="profile"
            onUploaded={(u) => setAvatarUrl(u)}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <textarea
            rows={3}
            required
            placeholder="Bio Singkat Hero (EN)"
            value={shortBioEn}
            onChange={(e) => setShortBioEn(e.target.value)}
            className="rounded-md border border-border bg-background p-3 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Bio Singkat Hero (ID)"
            value={shortBioId}
            onChange={(e) => setShortBioId(e.target.value)}
            className="rounded-md border border-border bg-background p-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Ringkasan Pendidikan (EN)"
            value={educationEn}
            onChange={(e) => setEducationEn(e.target.value)}
            className="rounded-md border border-border bg-background p-3 text-sm"
          />
          <textarea
            rows={2}
            placeholder="Ringkasan Pendidikan (ID)"
            value={educationId}
            onChange={(e) => setEducationId(e.target.value)}
            className="rounded-md border border-border bg-background p-3 text-sm"
          />
        </div>

        <MarkdownEditor
          id="bio-en"
          label="Biografi Lengkap (EN — Markdown) *"
          value={bioEn}
          onChange={setBioEn}
        />
        <MarkdownEditor
          id="bio-id"
          label="Biografi Lengkap (ID — Markdown)"
          value={bioId}
          onChange={setBioId}
        />

        <button
          type="submit"
          disabled={saving}
          className="h-10 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase text-accent-foreground"
        >
          {saving ? "Menyimpan..." : "Simpan Profil"}
        </button>
      </form>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Tautan Sosial
        </h2>

        <form onSubmit={handleAddSocial} className="grid gap-3 sm:grid-cols-4">
          <input
            type="text"
            required
            placeholder="Platform (github/linkedin)"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            required
            placeholder="Label (GitHub)"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="url"
            required
            placeholder="https://..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah</span>
          </button>
        </form>

        <div className="divide-y divide-border">
          {socialLinks.map((link) => (
            <div key={link.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <span className="font-medium">{link.label}</span>{" "}
                <span className="font-mono text-xs text-muted-foreground">{link.url}</span>
              </div>
              <ConfirmDeleteButton
                itemLabel={link.label}
                onConfirm={async () => {
                  await deleteSocialLinkAction(link.id);
                  router.refresh();
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
