import type { APIRoute } from "astro";
import { getEnv } from "@/lib/env";
import { createServerSupabase } from "@/lib/supabase/server";

export const GET: APIRoute = async ({ cookies, request }) => {
  const url = getEnv("NEXT_PUBLIC_SUPABASE_URL") ?? "";
  const anonKey = getEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY") ?? "";
  const hasServiceRole = Boolean(getEnv("SUPABASE_SERVICE_ROLE_KEY"));

  let parsedHost = "invalid-url";
  try {
    parsedHost = new URL(url).host;
  } catch {
    parsedHost = `invalid:${url.slice(0, 20)}`;
  }

  let queryResult: Record<string, unknown> = {};
  try {
    const supabase = createServerSupabase(cookies, request);
    const { data, error, status, statusText } = await supabase
      .from("projects")
      .select("id")
      .eq("publication_status", "published")
      .limit(3);
    queryResult = {
      status,
      statusText,
      count: data?.length ?? 0,
      error: error
        ? {
            message: error.message,
            code: error.code,
            details: error.details,
            hint: error.hint,
          }
        : null,
    };
  } catch (err) {
    queryResult = {
      threw: err instanceof Error ? err.message : String(err),
    };
  }

  return new Response(
    JSON.stringify(
      {
        supabaseHost: parsedHost,
        urlLength: url.length,
        anonKeyLength: anonKey.length,
        anonKeyPrefix: anonKey.slice(0, 15),
        hasServiceRole,
        queryResult,
      },
      null,
      2
    ),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
    }
  );
};
