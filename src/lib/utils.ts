import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

/**
 * Returns localized field value for `id` locale if available and non-empty,
 * otherwise cleanly falls back to the primary English field.
 */
export function getLocalizedField<T extends object>(
  record: T,
  field: keyof T & string,
  locale: Locale
): string {
  const map = record as Record<string, unknown>;
  if (locale === "id") {
    const idValue = map[`${field}_id`];
    if (typeof idValue === "string" && idValue.trim().length > 0) {
      return idValue;
    }
  }
  const primaryValue = map[field];
  return typeof primaryValue === "string" ? primaryValue : "";
}
