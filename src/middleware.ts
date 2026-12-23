import { defineMiddleware } from "astro:middleware";
import { getAdminUser } from "@/lib/supabase/auth";
import { getEnv } from "@/lib/env";

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function getAllowedHosts(request: Request, url: URL): Set<string> {
  const hosts = new Set<string>();
  hosts.add(url.host.toLowerCase());

  const hostHeader = request.headers.get("host");
  if (hostHeader) hosts.add(hostHeader.toLowerCase());

  const forwardedHost = request.headers.get("x-forwarded-host");
  if (forwardedHost) {
    for (const h of forwardedHost.split(",")) {
      const trimmed = h.trim().toLowerCase();
      if (trimmed) hosts.add(trimmed);
    }
  }

  const siteUrl = getEnv("NEXT_PUBLIC_SITE_URL");
  if (siteUrl) {
    try {
      hosts.add(new URL(siteUrl).host.toLowerCase());
    } catch {
      // ignore invalid site url
    }
  }

  return hosts;
}

function isTrustedOrigin(request: Request, url: URL): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site");
  if (secFetchSite === "cross-site") {
    return false;
  }

  const allowedHosts = getAllowedHosts(request, url);
  const originHeader = request.headers.get("origin");
  if (originHeader) {
    try {
      const originHost = new URL(originHeader).host.toLowerCase();
      return allowedHosts.has(originHost);
    } catch {
      return false;
    }
  }

  const refererHeader = request.headers.get("referer");
  if (refererHeader) {
    try {
      const refererHost = new URL(refererHeader).host.toLowerCase();
      return allowedHosts.has(refererHost);
    } catch {
      return false;
    }
  }

  return true;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;
  const method = context.request.method.toUpperCase();

  // 1. Proxy-aware CSRF protection for all mutating requests
  if (MUTATING_METHODS.has(method) && !isTrustedOrigin(context.request, context.url)) {
    return new Response("Forbidden: Cross-site request blocked", { status: 403 });
  }

  // 2. Enforce owner authentication on /admin/* and /api/admin/* (except login/logout)
  const isAdminPage = pathname.startsWith("/admin") && pathname !== "/admin/login";
  const isProtectedAdminApi =
    pathname.startsWith("/api/admin") &&
    pathname !== "/api/admin/login" &&
    pathname !== "/api/admin/logout";

  if (isAdminPage || isProtectedAdminApi) {
    const admin = await getAdminUser(context.cookies, context.request);
    if (!admin) {
      if (isProtectedAdminApi) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), {
          status: 401,
          headers: { "Content-Type": "application/json" },
        });
      }
      return context.redirect("/admin/login");
    }
    context.locals.admin = admin;
  }

  const response = await next();

  // 3. Smart CDN caching for public GET pages vs strict no-store for admin/API
  const isPrivateRoute = pathname.startsWith("/admin") || pathname.startsWith("/api");
  if (isPrivateRoute) {
    if (!response.headers.has("Cache-Control")) {
      response.headers.set("Cache-Control", "no-store");
    }
  } else if (
    method === "GET" &&
    response.status === 200 &&
    !response.headers.has("Cache-Control") &&
    !response.headers.has("Set-Cookie")
  ) {
    response.headers.set(
      "Cache-Control",
      "public, s-maxage=60, stale-while-revalidate=300"
    );
    const existingVary = response.headers.get("Vary");
    if (!existingVary) {
      response.headers.set("Vary", "Cookie");
    } else if (!existingVary.toLowerCase().includes("cookie")) {
      response.headers.set("Vary", `${existingVary}, Cookie`);
    }
  }

  // 4. Baseline Security Headers & Content Security Policy
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    "connect-src 'self' https://*.supabase.co https://va.vercel-scripts.com https://vitals.vercel-insights.com",
    "frame-src 'self' https://itch.io https://*.itch.io https://*.hwcdn.net https://play.unity.com https://codepen.io",
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");

  response.headers.set("Content-Security-Policy", csp);
  response.headers.set("X-Content-Type-Options", "nosniff");
  response.headers.set("X-Frame-Options", "SAMEORIGIN");
  response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  response.headers.set(
    "Permissions-Policy",
    "camera=(), microphone=(), geolocation=()"
  );
  if (context.url.protocol === "https:") {
    response.headers.set(
      "Strict-Transport-Security",
      "max-age=31536000; includeSubDomains"
    );
  }

  return response;
});
