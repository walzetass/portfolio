"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Archive, MailCheck, MailOpen } from "lucide-react";
import {
  deleteMessageAction,
  updateMessageStatusAction,
} from "@/features/admin/actions";
import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import type { ContactMessage } from "@/types/database";

export function MessagesManager({ messages }: { messages: ContactMessage[] }) {
  const router = useRouter();

  const handleToggleRead = async (msg: ContactMessage) => {
    await updateMessageStatusAction(msg.id, { is_read: !msg.is_read });
    router.refresh();
  };

  const handleToggleArchive = async (msg: ContactMessage) => {
    await updateMessageStatusAction(msg.id, { is_archived: !msg.is_archived });
    router.refresh();
  };

  if (messages.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border bg-surface p-10 text-center text-sm text-muted-foreground">
        Belum ada pesan masuk.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {messages.map((msg) => (
        <article
          key={msg.id}
          className={`rounded-lg border bg-surface p-5 ${
            msg.is_read ? "border-border" : "border-accent"
          }`}
        >
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-3">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-foreground">{msg.subject}</h2>
                {!msg.is_read ? (
                  <span className="rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-semibold text-accent-foreground">
                    BARU
                  </span>
                ) : null}
                {msg.is_archived ? (
                  <span className="rounded border border-border px-2 py-0.5 font-mono text-[10px] text-muted-foreground">
                    ARSIP
                  </span>
                ) : null}
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {msg.name} &lt;{msg.email}&gt; •{" "}
                {new Date(msg.created_at).toLocaleString("id-ID")}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleRead(msg)}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs"
              >
                {msg.is_read ? (
                  <>
                    <MailOpen className="h-3.5 w-3.5" />
                    <span>Tandai Belum Dibaca</span>
                  </>
                ) : (
                  <>
                    <MailCheck className="h-3.5 w-3.5" />
                    <span>Tandai Dibaca</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => handleToggleArchive(msg)}
                className="inline-flex h-8 items-center gap-1 rounded-md border border-border px-2.5 font-mono text-xs"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>{msg.is_archived ? "Buka Arsip" : "Arsipkan"}</span>
              </button>
              <ConfirmDeleteButton
                itemLabel={msg.subject}
                onConfirm={async () => {
                  await deleteMessageAction(msg.id);
                  router.refresh();
                }}
              />
            </div>
          </div>

          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {msg.message}
          </p>
        </article>
      ))}
    </div>
  );
}
