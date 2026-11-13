"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus, X } from "lucide-react";
import { toast } from "sonner";
import {
  createTechnologyAction,
  saveProjectAction,
} from "@/features/admin/actions";
import { slugify } from "@/lib/utils";
import { MarkdownEditor } from "@/components/admin/markdown-editor";
import { FileUploadField } from "@/components/admin/file-upload-field";
import type { ProjectWithRelations, Technology } from "@/types/database";

interface ProjectFormProps {
  initialProject?: ProjectWithRelations | null;
  allTechnologies: Technology[];
}

export function ProjectForm({ initialProject, allTechnologies }: ProjectFormProps) {
  const router = useRouter();
  const [saving, setSaving] = React.useState(false);
  const [techList, setTechList] = React.useState<Technology[]>(allTechnologies);
  const [newTechName, setNewTechName] = React.useState("");

  const [title, setTitle] = React.useState(initialProject?.title ?? "");
  const [titleId, setTitleId] = React.useState(initialProject?.title_id ?? "");
  const [slug, setSlug] = React.useState(initialProject?.slug ?? "");
  const [shortDesc, setShortDesc] = React.useState(initialProject?.short_description ?? "");
  const [shortDescId, setShortDescId] = React.useState(initialProject?.short_description_id ?? "");
  const [description, setDescription] = React.useState(initialProject?.description ?? "");
  const [descriptionId, setDescriptionId] = React.useState(initialProject?.description_id ?? "");
  const [coverUrl, setCoverUrl] = React.useState(initialProject?.cover_url ?? "");
  const [category, setCategory] = React.useState(initialProject?.category ?? "web");
  const [projectStatus, setProjectStatus] = React.useState(
    initialProject?.project_status ?? "completed"
  );
  const [githubUrl, setGithubUrl] = React.useState(initialProject?.github_url ?? "");
  const [demoUrl, setDemoUrl] = React.useState(initialProject?.demo_url ?? "");
  const [startDate, setStartDate] = React.useState(initialProject?.start_date ?? "");
  const [completionDate, setCompletionDate] = React.useState(initialProject?.completion_date ?? "");
  const [isFeatured, setIsFeatured] = React.useState(initialProject?.is_featured ?? false);
  const [publicationStatus, setPublicationStatus] = React.useState(
    initialProject?.publication_status ?? "draft"
  );
  const [seoTitle, setSeoTitle] = React.useState(initialProject?.seo_title ?? "");
  const [seoDescription, setSeoDescription] = React.useState(initialProject?.seo_description ?? "");
  const [sortOrder, setSortOrder] = React.useState(initialProject?.sort_order ?? 0);

  const [selectedTechIds, setSelectedTechIds] = React.useState<string[]>(
    initialProject?.technologies?.map((t) => t.id) ?? []
  );
  const [gallery, setGallery] = React.useState<Array<{ image_url: string; alt_text: string }>>(
    initialProject?.project_images?.map((img) => ({
      image_url: img.image_url,
      alt_text: img.alt_text,
    })) ?? []
  );

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!initialProject) {
      setSlug(slugify(val));
    }
  };

  const toggleTech = (id: string) => {
    setSelectedTechIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddTech = async () => {
    if (!newTechName.trim()) return;
    const res = await createTechnologyAction(newTechName);
    if (!res.ok || !res.technology) {
      toast.error(res.error ?? "Gagal menambah teknologi");
      return;
    }
    const tech = res.technology as Technology;
    setTechList((prev) => (prev.some((t) => t.id === tech.id) ? prev : [...prev, tech]));
    setSelectedTechIds((prev) => (prev.includes(tech.id) ? prev : [...prev, tech.id]));
    setNewTechName("");
  };

  const handleSubmit = async (e: React.FormEvent, overrideStatus?: "draft" | "published") => {
    e.preventDefault();
    setSaving(true);
    try {
      const statusToSave = overrideStatus ?? publicationStatus;
      const res = await saveProjectAction(
        initialProject?.id ?? null,
        {
          title,
          title_id: titleId || null,
          slug,
          short_description: shortDesc,
          short_description_id: shortDescId || null,
          description,
          description_id: descriptionId || null,
          cover_url: coverUrl || null,
          category,
          project_status: projectStatus,
          github_url: githubUrl || null,
          demo_url: demoUrl || null,
          start_date: startDate || null,
          completion_date: completionDate || null,
          is_featured: isFeatured,
          publication_status: statusToSave,
          seo_title: seoTitle || null,
          seo_description: seoDescription || null,
          sort_order: sortOrder,
        },
        selectedTechIds,
        gallery
      );

      if (!res.ok) {
        toast.error(res.error ?? "Gagal menyimpan proyek");
        return;
      }

      toast.success("Proyek berhasil disimpan");
      router.push("/admin/projects");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={(e) => handleSubmit(e)} className="space-y-8">
      <div className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Judul Proyek (EN) *</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Judul Proyek (ID)</label>
          <input
            type="text"
            value={titleId}
            onChange={(e) => setTitleId(e.target.value)}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Slug *</label>
          <input
            type="text"
            required
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            className="h-10 w-full rounded-md border border-border bg-background px-3 font-mono text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase text-foreground">Kategori</label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            />
          </div>
          <div className="space-y-1.5">
            <label className="font-mono text-xs uppercase text-foreground">Status Proyek</label>
            <select
              value={projectStatus}
              onChange={(e) => setProjectStatus(e.target.value as typeof projectStatus)}
              className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
            >
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
              <option value="maintained">Maintained</option>
              <option value="archived">Archived</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Ringkasan (EN) *</label>
          <textarea
            rows={2}
            required
            value={shortDesc}
            onChange={(e) => setShortDesc(e.target.value)}
            className="w-full rounded-md border border-border bg-background p-3 text-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Ringkasan (ID)</label>
          <textarea
            rows={2}
            value={shortDescId}
            onChange={(e) => setShortDescId(e.target.value)}
            className="w-full rounded-md border border-border bg-background p-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-6 rounded-lg border border-border bg-surface p-6">
        <MarkdownEditor
          id="project-desc-en"
          label="Deskripsi Lengkap (EN — Markdown) *"
          value={description}
          onChange={setDescription}
        />
        <MarkdownEditor
          id="project-desc-id"
          label="Deskripsi Lengkap (ID — Markdown)"
          value={descriptionId}
          onChange={setDescriptionId}
        />
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Media & Tautan
        </h2>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="url"
            placeholder="URL Gambar Sampul (https://...)"
            value={coverUrl}
            onChange={(e) => setCoverUrl(e.target.value)}
            className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm"
          />
          <FileUploadField
            label="Unggah Sampul"
            folder="projects"
            onUploaded={(url) => setCoverUrl(url)}
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs uppercase text-foreground">Galeri Gambar</span>
            <FileUploadField
              label="Tambah Gambar Galeri"
              folder="projects/gallery"
              onUploaded={(url) =>
                setGallery((prev) => [...prev, { image_url: url, alt_text: title }])
              }
            />
          </div>
          {gallery.map((item, idx) => (
            <div key={`${item.image_url}-${idx}`} className="flex items-center gap-2">
              <input
                type="url"
                value={item.image_url}
                onChange={(e) =>
                  setGallery((prev) =>
                    prev.map((g, i) => (i === idx ? { ...g, image_url: e.target.value } : g))
                  )
                }
                className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-xs"
              />
              <button
                type="button"
                onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <input
            type="url"
            placeholder="GitHub URL"
            value={githubUrl}
            onChange={(e) => setGithubUrl(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="url"
            placeholder="Live Demo URL"
            value={demoUrl}
            onChange={(e) => setDemoUrl(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="date"
            value={completionDate}
            onChange={(e) => setCompletionDate(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div className="space-y-4 rounded-lg border border-border bg-surface p-6">
        <h2 className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          Teknologi
        </h2>
        <div className="flex flex-wrap gap-2">
          {techList.map((tech) => {
            const active = selectedTechIds.includes(tech.id);
            return (
              <button
                key={tech.id}
                type="button"
                onClick={() => toggleTech(tech.id)}
                className={`rounded-md border px-2.5 py-1 font-mono text-xs transition-colors ${
                  active
                    ? "border-accent bg-accent font-semibold text-accent-foreground"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {tech.name}
              </button>
            );
          })}
        </div>
        <div className="flex max-w-sm gap-2">
          <input
            type="text"
            placeholder="Tambah teknologi baru..."
            value={newTechName}
            onChange={(e) => setNewTechName(e.target.value)}
            className="h-9 flex-1 rounded-md border border-border bg-background px-3 text-xs"
          />
          <button
            type="button"
            onClick={handleAddTech}
            className="inline-flex h-9 items-center gap-1 rounded-md border border-border px-3 font-mono text-xs"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Status Publikasi</label>
          <select
            value={publicationStatus}
            onChange={(e) => setPublicationStatus(e.target.value as typeof publicationStatus)}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div className="space-y-1.5">
          <label className="font-mono text-xs uppercase text-foreground">Urutan Tampil</label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="h-10 w-full rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          <span>Tampilkan di Beranda (Featured)</span>
        </label>
        <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            placeholder="SEO Title (opsional)"
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="text"
            placeholder="SEO Description (opsional)"
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, "draft")}
          className="h-10 rounded-md border border-border bg-surface px-4 font-mono text-xs font-medium uppercase"
        >
          Simpan Draf
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={(e) => handleSubmit(e, "published")}
          className="h-10 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase text-accent-foreground"
        >
          {saving ? "Menyimpan..." : "Simpan & Terbitkan"}
        </button>
      </div>
    </form>
  );
}
