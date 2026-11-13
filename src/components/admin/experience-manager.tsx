"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  deleteExperienceAction,
  saveExperienceAction,
} from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import type { Experience, ExperienceType, PublicationStatus } from "@/types/database";

export function ExperienceManager({ experiences }: { experiences: Experience[] }) {
  const router = useRouter();
  const [position, setPosition] = React.useState("");
  const [positionId, setPositionId] = React.useState("");
  const [organization, setOrganization] = React.useState("");
  const [expType, setExpType] = React.useState<ExperienceType>("work");
  const [location, setLocation] = React.useState("");
  const [startDate, setStartDate] = React.useState("");
  const [endDate, setEndDate] = React.useState("");
  const [isCurrent, setIsCurrent] = React.useState(false);
  const [description, setDescription] = React.useState("");
  const [pubStatus, setPubStatus] = React.useState<PublicationStatus>("published");
  const [saving, setSaving] = React.useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveExperienceAction(null, {
        position,
        position_id: positionId || null,
        organization,
        experience_type: expType,
        location: location || null,
        start_date: startDate,
        end_date: isCurrent ? null : endDate || null,
        is_current: isCurrent,
        description,
        publication_status: pubStatus,
        sort_order: 0,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menambah pengalaman");
        return;
      }
      toast.success("Pengalaman ditambahkan");
      setPosition("");
      setPositionId("");
      setOrganization("");
      setDescription("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleAdd}
        className="grid gap-4 rounded-lg border border-border bg-surface p-6 sm:grid-cols-2"
      >
        <input
          type="text"
          required
          placeholder="Posisi (EN) *"
          value={position}
          onChange={(e) => setPosition(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          placeholder="Posisi (ID)"
          value={positionId}
          onChange={(e) => setPositionId(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          required
          placeholder="Organisasi / Perusahaan *"
          value={organization}
          onChange={(e) => setOrganization(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <div className="grid grid-cols-2 gap-2">
          <select
            value={expType}
            onChange={(e) => setExpType(e.target.value as ExperienceType)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="work">Work</option>
            <option value="internship">Internship</option>
            <option value="organization">Organization</option>
            <option value="leadership">Leadership</option>
            <option value="volunteer">Volunteer</option>
          </select>
          <input
            type="text"
            placeholder="Lokasi"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            required
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          />
          <input
            type="date"
            disabled={isCurrent}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm disabled:opacity-50"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isCurrent}
              onChange={(e) => setIsCurrent(e.target.checked)}
            />
            <span>Masih aktif saat ini</span>
          </label>
          <select
            value={pubStatus}
            onChange={(e) => setPubStatus(e.target.value as PublicationStatus)}
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <textarea
          rows={3}
          required
          placeholder="Deskripsi peran & pencapaian (Markdown) *"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="rounded-md border border-border bg-background p-3 text-sm sm:col-span-2"
        />
        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Tambah Pengalaman"}</span>
          </button>
        </div>
      </form>

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {experiences.map((exp) => (
          <div key={exp.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-medium text-foreground">
                {exp.position} — {exp.organization}
              </p>
              <p className="font-mono text-xs text-muted-foreground">
                {exp.experience_type} | {exp.start_date} —{" "}
                {exp.is_current ? "Sekarang" : exp.end_date ?? ""} |{" "}
                {exp.publication_status}
              </p>
            </div>
            <ConfirmDeleteButton
              itemLabel={exp.position}
              onConfirm={async () => {
                await deleteExperienceAction(exp.id);
                router.refresh();
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
