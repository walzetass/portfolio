import { cn } from "@/lib/utils";

interface TechnologyBadgeProps {
  name: string;
  className?: string;
}

export function TechnologyBadge({ name, className }: TechnologyBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded border border-border bg-background px-2 py-0.5 font-mono text-[11px] font-medium text-foreground",
        className
      )}
    >
      {name}
    </span>
  );
}
