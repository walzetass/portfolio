import type { AstroCookies } from "astro";
import type { User } from "@supabase/supabase-js";
import { createServerSupabase } from "@/lib/supabase/server";

export interface AuthenticatedAdmin {
  user: User;
  role: "owner";
}

export async function getAdminUser(
  cookies: AstroCookies,
  request: Request
): Promise<AuthenticatedAdmin | null> {
  const supabase = createServerSupabase(cookies, request);
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return null;
  }

  const { data: adminRecord, error: roleError } = await supabase
    .from("admin_users")
    .select("role")
    .eq("user_id", user.id)
    .maybeSingle();

  if (roleError || !adminRecord || adminRecord.role !== "owner") {
    return null;
  }

  return { user, role: "owner" };
}
