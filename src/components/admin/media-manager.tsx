"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Copy, FileText } from "lucide-react";
import { toast } from "sonner";
import { deleteMediaAssetAction } from "@/features/admin/actions";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import type { MediaAsset } from "@/types/database";

export function MediaManager({ assets }: { assets: MediaAsset[] }) {
  const router = useRouter();

  const copyUrl = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success("URL disalin ke clipboard");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border bg-surface p-4">
        <FileUploadField
          label="Unggah Gambar (portfolio-public)"
          bucket="portfolio-public"
          folder="library"
          onUploaded={() => router.refresh()}
        />
        <FileUploadField
          label="Unggah PDF / Sertifikat (certificates)"
          bucket="certificates"
          folder="certs"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          onUploaded={() => router.refresh()}
        />
      </div>

      {assets.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
          Belum ada berkas media yang diunggah.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {assets.map((asset) => {
            const isImage = asset.mime_type.startsWith("image/");
            return (
              <div
                key={asset.id}
                className="flex flex-col justify-between overflow-hidden rounded-lg border border-border bg-surface"
              >
                {isImage ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={asset.public_url}
                    alt={asset.filename}
                    className="aspect-video w-full border-b border-border object-cover"
                  />
                ) : (
                  <div className="flex aspect-video w-full items-center justify-center border-b border-border bg-background">
                    <FileText className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}

                <div className="space-y-3 p-4">
                  <div>
                    <p className="truncate text-sm font-medium text-foreground">
                      {asset.filename}
                    </p>
                    <p className="font-mono text-[11px] text-muted-foreground">
                      {asset.mime_type} • {(asset.file_size / 1024).toFixed(1)} KB
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => copyUrl(asset.public_url)}
                      className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs"
                    >
                      <Copy className="h-3 w-3" />
                      <span>Salin URL</span>
                    </button>
                    <ConfirmDeleteButton
                      itemLabel={asset.filename}
                      onConfirm={async () => {
                        await deleteMediaAssetAction(asset.id);
                        router.refresh();
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
