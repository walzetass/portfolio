"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";

interface ConfirmDeleteButtonProps {
  itemLabel: string;
  onConfirm: () => Promise<void> | void;
}

export function ConfirmDeleteButton({
  itemLabel,
  onConfirm,
}: ConfirmDeleteButtonProps) {
  const [open, setOpen] = React.useState(false);
  const [pending, setPending] = React.useState(false);

  const handleConfirm = async () => {
    setPending(true);
    try {
      await onConfirm();
      setOpen(false);
    } finally {
      setPending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`Hapus ${itemLabel}`}
        className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs text-red-600 transition-colors hover:border-red-500/40 dark:text-red-400"
      >
        <Trash2 className="h-3.5 w-3.5" />
        <span>Hapus</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="w-full max-w-sm space-y-4 rounded-lg border border-border bg-surface p-6">
            <h3 className="text-base font-semibold text-foreground">
              Konfirmasi Penghapusan
            </h3>
            <p className="text-sm text-muted-foreground">
              Yakin ingin menghapus <span className="font-medium text-foreground">{itemLabel}</span>? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="h-9 rounded-md border border-border px-3 font-mono text-xs text-foreground"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={handleConfirm}
                className="h-9 rounded-md bg-red-600 px-3 font-mono text-xs font-medium text-white disabled:opacity-50"
              >
                {pending ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
