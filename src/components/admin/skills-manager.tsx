"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { deleteSkillAction, saveSkillAction } from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import type { Skill, SkillCategory } from "@/types/database";

const CATEGORIES: Array<{ value: SkillCategory; label: string }> = [
  { value: "programming_languages", label: "Programming Languages" },
  { value: "frontend_development", label: "Frontend Development" },
  { value: "backend_development", label: "Backend Development" },
  { value: "database", label: "Database" },
  { value: "mobile_development", label: "Mobile Development" },
  { value: "ai_automation", label: "AI & Automation" },
  { value: "tools_infrastructure", label: "Tools & Infrastructure" },
];

export function SkillsManager({ skills }: { skills: Skill[] }) {
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [category, setCategory] = React.useState<SkillCategory>("programming_languages");
  const [proficiency, setProficiency] = React.useState("");
  const [description, setDescription] = React.useState("");
  const [sortOrder, setSortOrder] = React.useState(0);
  const [isPublished, setIsPublished] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveSkillAction(null, {
        name,
        category,
        proficiency_label: proficiency || null,
        description: description || null,
        sort_order: sortOrder,
        is_published: isPublished,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menambah keahlian");
        return;
      }
      toast.success("Keahlian ditambahkan");
      setName("");
      setProficiency("");
      setDescription("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (skill: Skill) => {
    const res = await saveSkillAction(skill.id, {
      ...skill,
      is_published: !skill.is_published,
    });
    if (res.ok) {
      toast.success("Status keahlian diperbarui");
      router.refresh();
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAdd}
        className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-2 lg:grid-cols-3"
      >
        <input
          type="text"
          required
          placeholder="Nama Keahlian (mis. TypeScript)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as SkillCategory)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        >
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Label Tingkat (opsional, mis. Production)"
          value={proficiency}
          onChange={(e) => setProficiency(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          placeholder="Deskripsi singkat (opsional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm sm:col-span-2"
        />
        <div className="flex items-center gap-3">
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
            className="h-10 w-24 rounded-md border border-border bg-background px-3 text-sm"
            placeholder="Urutan"
          />
          <label className="flex items-center gap-1.5 text-xs">
            <input
              type="checkbox"
              checked={isPublished}
              onChange={(e) => setIsPublished(e.target.checked)}
            />
            <span>Terbit</span>
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-1.5 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Tambah</span>
          </button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-lg border border-border bg-surface">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border font-mono text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Kategori</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {skills.map((skill) => (
              <tr key={skill.id}>
                <td className="px-4 py-3 font-medium">{skill.name}</td>
                <td className="px-4 py-3 font-mono text-xs text-muted-foreground">
                  {skill.category.replace("_", " ")}
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(skill)}
                    className="rounded border border-border px-2 py-0.5 font-mono text-[11px] uppercase"
                  >
                    {skill.is_published ? "Published" : "Draft"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <ConfirmDeleteButton
                    itemLabel={skill.name}
                    onConfirm={async () => {
                      await deleteSkillAction(skill.id);
                      router.refresh();
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
