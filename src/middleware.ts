import { defineMiddleware } from "astro:middleware";
import { getAdminUser } from "@/lib/supabase/auth";

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const admin = await getAdminUser(context.cookies, context.request);
    if (!admin) {
      return context.redirect("/admin/login");
    }
    context.locals.admin = admin;
  }

  return next();
});
