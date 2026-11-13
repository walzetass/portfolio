"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import {
  deleteCertificateAction,
  saveCertificateAction,
} from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { FileUploadField } from "@/components/admin/file-upload-field";
import type { Certificate, PublicationStatus } from "@/types/database";

export function CertificatesManager({
  certificates,
}: {
  certificates: Certificate[];
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [issuer, setIssuer] = React.useState("");
  const [issueDate, setIssueDate] = React.useState("");
  const [credentialId, setCredentialId] = React.useState("");
  const [credentialUrl, setCredentialUrl] = React.useState("");
  const [fileUrl, setFileUrl] = React.useState("");
  const [pubStatus, setPubStatus] = React.useState<PublicationStatus>("published");
  const [saving, setSaving] = React.useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveCertificateAction(null, {
        title,
        issuer,
        issue_date: issueDate,
        credential_id: credentialId || null,
        credential_url: credentialUrl || null,
        file_url: fileUrl || null,
        publication_status: pubStatus,
        sort_order: 0,
      });
      if (!res.ok) {
        toast.error(res.error ?? "Gagal menambah sertifikat");
        return;
      }
      toast.success("Sertifikat ditambahkan");
      setTitle("");
      setIssuer("");
      setCredentialId("");
      setCredentialUrl("");
      setFileUrl("");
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
          placeholder="Judul Sertifikat *"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          required
          placeholder="Penerbit (Issuer) *"
          value={issuer}
          onChange={(e) => setIssuer(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="date"
          required
          value={issueDate}
          onChange={(e) => setIssueDate(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="text"
          placeholder="ID Kredensial (opsional)"
          value={credentialId}
          onChange={(e) => setCredentialId(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <input
          type="url"
          placeholder="URL Verifikasi Kredensial (opsional)"
          value={credentialUrl}
          onChange={(e) => setCredentialUrl(e.target.value)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        />
        <select
          value={pubStatus}
          onChange={(e) => setPubStatus(e.target.value as PublicationStatus)}
          className="h-10 rounded-md border border-border bg-background px-3 text-sm"
        >
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>

        <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
          <input
            type="url"
            placeholder="URL File Gambar / PDF Sertifikat"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="h-10 flex-1 rounded-md border border-border bg-background px-3 text-sm"
          />
          <FileUploadField
            label="Unggah Sertifikat (Gambar/PDF)"
            bucket="certificates"
            folder="certs"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onUploaded={(url) => setFileUrl(url)}
          />
        </div>

        <div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Tambah Sertifikat"}</span>
          </button>
        </div>
      </form>

      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {certificates.map((cert) => (
          <div key={cert.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div>
              <p className="font-medium text-foreground">{cert.title}</p>
              <p className="font-mono text-xs text-muted-foreground">
                {cert.issuer} | {cert.issue_date} | {cert.publication_status}
              </p>
            </div>
            <ConfirmDeleteButton
              itemLabel={cert.title}
              onConfirm={async () => {
                await deleteCertificateAction(cert.id);
                router.refresh();
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
