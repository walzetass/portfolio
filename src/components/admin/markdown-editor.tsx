"use client";

import * as React from "react";
import { MarkdownRenderer } from "@/components/shared/markdown-renderer";

interface MarkdownEditorProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}

export function MarkdownEditor({
  id,
  label,
  value,
  onChange,
  rows = 8,
}: MarkdownEditorProps) {
  const [tab, setTab] = React.useState<"write" | "preview">("write");

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label
          htmlFor={id}
          className="font-mono text-xs uppercase tracking-wider text-foreground"
        >
          {label}
        </label>
        <div className="inline-flex rounded-md border border-border bg-background p-0.5 font-mono text-[11px]">
          <button
            type="button"
            onClick={() => setTab("write")}
            className={`rounded px-2.5 py-1 ${
              tab === "write"
                ? "bg-surface font-medium text-foreground"
                : "text-muted-foreground"
            }`}
          >
            Tulis
          </button>
          <button
            type="button"
            onClick={() => setTab("preview")}
            className={`rounded px-2.5 py-1 ${
              tab === "preview"
                ? "bg-surface font-medium text-foreground"
                : "text-muted-foreground"
            }`}
          >
            Pratinjau
          </button>
        </div>
      </div>

      {tab === "write" ? (
        <textarea
          id={id}
          rows={rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-md border border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          placeholder="Gunakan Markdown (tanpa HTML mentah)..."
        />
      ) : (
        <div className="min-h-[180px] rounded-md border border-border bg-background p-4">
          {value.trim() ? (
            <MarkdownRenderer content={value} />
          ) : (
            <p className="text-xs text-muted-foreground">Belum ada konten untuk dipratinjau.</p>
          )}
        </div>
      )}
    </div>
  );
}
