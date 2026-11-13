import type { APIRoute } from "astro";
import { createServerSupabase } from "@/lib/supabase/server";
import { getEnv } from "@/lib/env";

export const GET: APIRoute = async ({ cookies, request }) => {
  const baseUrl = getEnv("NEXT_PUBLIC_SITE_URL") || "http://localhost:4321";
  const staticPaths = [
    "",
    "/about",
    "/skills",
    "/projects",
    "/games",
    "/experience",
    "/certificates",
    "/contact",
  ];

  const urls = [...staticPaths.map((p) => `${baseUrl}${p}`)];

  try {
    const supabase = createServerSupabase(cookies, request);
    const [{ data: projects }, { data: games }] = await Promise.all([
      supabase.from("projects").select("slug").eq("publication_status", "published"),
      supabase.from("games").select("slug").eq("publication_status", "published"),
    ]);

    (projects ?? []).forEach((p) => urls.push(`${baseUrl}/projects/${p.slug}`));
    (games ?? []).forEach((g) => urls.push(`${baseUrl}/games/${g.slug}`));
  } catch {
    // Fallback to static routes
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u}</loc></url>`).join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });
};
