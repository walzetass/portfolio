import { cookies } from "next/headers";
import type { Locale } from "@/types/database";
import { PUBLIC_DEFAULT_LOCALE } from "@/lib/i18n/dictionaries";

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";

export async function getPublicLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  if (value === "id" || value === "en") {
    return value;
  }
  return PUBLIC_DEFAULT_LOCALE;
}
