"use client";

import * as React from "react";
import { AlertTriangle, ExternalLink, Gamepad2 } from "lucide-react";

interface GameEmbedPlayerProps {
  title: string;
  embedUrl: string | null;
  embedAllowed: boolean;
  sandboxValue: string;
  externalPlayUrl: string | null;
  labels: {
    playEmbedded: string;
    openExternal: string;
    unavailable: string;
    embedError: string;
  };
}

export function GameEmbedPlayer({
  title,
  embedUrl,
  embedAllowed,
  sandboxValue,
  externalPlayUrl,
  labels,
}: GameEmbedPlayerProps) {
  const [loaded, setLoaded] = React.useState(false);
  const [hasError, setHasError] = React.useState(false);

  const fallbackUrl = externalPlayUrl || (embedAllowed ? embedUrl : null);

  if (!embedAllowed && !externalPlayUrl) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-surface px-6 py-12 text-center">
        <Gamepad2 className="mb-3 h-7 w-7 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">{labels.unavailable}</p>
      </div>
    );
  }

  if (!embedAllowed && externalPlayUrl) {
    return (
      <div className="flex flex-col items-center justify-between gap-4 rounded-lg border border-border bg-surface p-6 sm:flex-row">
        <div className="space-y-1">
          <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
            External Playable Build
          </p>
          <p className="text-sm text-foreground">{title}</p>
        </div>
        <a
          href={externalPlayUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 font-mono text-xs font-semibold uppercase tracking-wider text-accent-foreground transition-opacity hover:opacity-90"
        >
          <span>{labels.openExternal}</span>
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-lg border border-border bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
        <span className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-foreground">
          <span className="h-2 w-2 rounded-full bg-accent" />
          {labels.playEmbedded}
        </span>
        {fallbackUrl ? (
          <a
            href={fallbackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground"
          >
            <span>{labels.openExternal}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        ) : null}
      </div>

      {hasError ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-md border border-border bg-background px-6 py-12 text-center">
          <AlertTriangle className="h-6 w-6 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{labels.embedError}</p>
          {fallbackUrl ? (
            <a
              href={fallbackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 font-mono text-xs font-semibold uppercase text-accent-foreground"
            >
              <span>{labels.openExternal}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          ) : null}
        </div>
      ) : (
        <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-background">
          {!loaded ? (
            <div className="absolute inset-0 flex items-center justify-center font-mono text-xs text-muted-foreground">
              Loading interactive build...
            </div>
          ) : null}
          <iframe
            title={title}
            src={embedUrl ?? undefined}
            sandbox={sandboxValue}
            loading="lazy"
            referrerPolicy="no-referrer"
            allow="fullscreen"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className="h-full w-full border-0"
          />
        </div>
      )}
    </section>
  );
}
