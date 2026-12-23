import type { APIRoute } from "astro";
import { createServerSupabase } from "@/lib/supabase/server";
import { getAllBlogPosts } from "@/lib/blog";
import { getEnv } from "@/lib/env";

function resolveBaseUrl(request: Request, url: URL): string {
  const configured = getEnv("NEXT_PUBLIC_SITE_URL")?.trim();
  if (configured && !configured.includes("localhost") && !configured.includes("127.0.0.1")) {
    return configured.replace(/\/+$/, "");
  }
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`.replace(/\/+$/, "");
  }
  return url.origin.replace(/\/+$/, "");
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export const GET: APIRoute = async ({ cookies, request, url }) => {
  const baseUrl = resolveBaseUrl(request, url);
  const staticPaths = [
    "/",
    "/about",
    "/skills",
    "/projects",
    "/games",
    "/experience",
    "/certificates",
    "/blog",
    "/contact",
  ];

  const urls = [
    ...staticPaths.map((p) => `${baseUrl}${p}`),
    ...getAllBlogPosts().map((post) => `${baseUrl}/blog/${post.slug}`),
  ];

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
${urls.map((u) => `  <url><loc>${escapeXml(u)}</loc></url>`).join("\n")}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
