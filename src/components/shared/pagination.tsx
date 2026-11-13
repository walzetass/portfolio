import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  searchParams?: Record<string, string | undefined>;
  prevLabel?: string;
  nextLabel?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  basePath,
  searchParams = {},
  prevLabel = "Previous",
  nextLabel = "Next",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const createHref = (page: number) => {
    const params = new URLSearchParams();
    Object.entries(searchParams).forEach(([k, v]) => {
      if (v && k !== "page") params.set(k, v);
    });
    params.set("page", String(page));
    return `${basePath}?${params.toString()}`;
  };

  return (
    <nav
      aria-label="Pagination"
      className="mt-10 flex items-center justify-between border-t border-border pt-6"
    >
      {currentPage > 1 ? (
        <Link
          href={createHref(currentPage - 1)}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-foreground/40"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{prevLabel}</span>
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-3 py-2 font-mono text-xs text-muted-foreground opacity-50">
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{prevLabel}</span>
        </span>
      )}

      <span className="font-mono text-xs text-muted-foreground">
        {currentPage} / {totalPages}
      </span>

      {currentPage < totalPages ? (
        <Link
          href={createHref(currentPage + 1)}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface px-3 py-2 font-mono text-xs text-foreground transition-colors hover:border-foreground/40"
        >
          <span>{nextLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      ) : (
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border/50 px-3 py-2 font-mono text-xs text-muted-foreground opacity-50">
          <span>{nextLabel}</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </span>
      )}
    </nav>
  );
}
