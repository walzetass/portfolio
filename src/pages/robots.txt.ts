import type { APIRoute } from "astro";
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

export const GET: APIRoute = async ({ request, url }) => {
  const baseUrl = resolveBaseUrl(request, url);
  const body = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
