import type { APIRoute } from "astro";
import { getEnv } from "@/lib/env";

export const GET: APIRoute = async () => {
  const baseUrl = getEnv("NEXT_PUBLIC_SITE_URL") || "http://localhost:4321";
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
  return new Response(body, {
    status: 200,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
