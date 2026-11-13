import type { APIRoute } from "astro";
import { createServerSupabase } from "@/lib/supabase/server";

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const formData = await request.formData();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return redirect("/admin/login?error=missing");
  }

  const supabase = createServerSupabase(cookies, request);
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return redirect("/admin/login?error=invalid");
  }

  const { data: adminRecord, error: roleError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (roleError || !adminRecord || adminRecord.role !== "owner") {
    await supabase.auth.signOut();
    return redirect("/admin/login?error=unauthorized");
  }

  return redirect("/admin");
};
