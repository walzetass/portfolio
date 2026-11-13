import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/about",
    "/skills",
    "/projects",
    "/games",
    "/experience",
    "/certificates",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  try {
    const supabase = await createClient();
    const [{ data: projects }, { data: games }] = await Promise.all([
      supabase
        .from("projects")
        .select("slug, updated_at")
        .eq("publication_status", "published"),
      supabase
        .from("games")
        .select("slug, updated_at")
        .eq("publication_status", "published"),
    ]);

    const projectRoutes: MetadataRoute.Sitemap = (projects ?? []).map((p) => ({
      url: `${baseUrl}/projects/${p.slug}`,
      lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
    }));

    const gameRoutes: MetadataRoute.Sitemap = (games ?? []).map((g) => ({
      url: `${baseUrl}/games/${g.slug}`,
      lastModified: g.updated_at ? new Date(g.updated_at) : new Date(),
    }));

    return [...staticRoutes, ...projectRoutes, ...gameRoutes];
  } catch {
    return staticRoutes;
  }
}
