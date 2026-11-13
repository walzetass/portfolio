"use client";

import * as React from "react";
import { Upload } from "lucide-react";
import { toast } from "sonner";
import type { UploadBucket } from "@/lib/security/upload";

interface FileUploadFieldProps {
  label: string;
  bucket?: UploadBucket;
  folder?: string;
  accept?: string;
  onUploaded: (url: string) => void;
}

export function FileUploadField({
  label,
  bucket = "portfolio-public",
  folder = "uploads",
  accept = "image/jpeg,image/png,image/webp,image/avif",
  onUploaded,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = React.useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", bucket);
      formData.append("folder", folder);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });

      const data = (await res.json()) as {
        asset?: { public_url: string };
        error?: string;
      };

      if (!res.ok || !data.asset) {
        toast.error(data.error ?? "Gagal mengunggah file");
        return;
      }

      onUploaded(data.asset.public_url);
      toast.success("File berhasil diunggah");
    } catch {
      toast.error("Terjadi kesalahan saat mengunggah file");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-foreground/40">
      <Upload className="h-3.5 w-3.5" />
      <span>{uploading ? "Mengunggah..." : label}</span>
      <input
        type="file"
        accept={accept}
        disabled={uploading}
        onChange={handleChange}
        className="hidden"
      />
    </label>
  );
}
