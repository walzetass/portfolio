import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export interface AuthenticatedAdmin {
  user: User;
  role: "owner";
}

/**
 * Verifies the current Supabase Auth session and checks `admin_users` role.
 * Returns null if unauthenticated or not an authorized admin.
 */
export async function getAdminUser(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createClient();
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

/**
 * Server-side guard for all Admin pages & Server Actions.
 */
export async function requireAdmin(): Promise<AuthenticatedAdmin> {
  const admin = await getAdminUser();
  if (!admin) {
    redirect("/admin/login");
  }
  return admin;
}
