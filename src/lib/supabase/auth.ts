import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { AdminProfile } from "@/types";

export interface AdminSession {
  user: {
    id: string;
    email: string;
  };
  profile: AdminProfile;
}

function emailAllowlisted(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS?.trim();
  if (!raw) return true;
  const list = raw
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  if (list.length === 0) return true;
  return list.includes(email.toLowerCase());
}

/**
 * Server-side authorization. Verifies the Supabase Auth JWT with getUser()
 * (never getSession()) and confirms an active admin_profiles row + role.
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user?.email) return null;
  if (!emailAllowlisted(user.email)) return null;

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("*")
    .eq("id", user.id)
    .eq("is_active", true)
    .maybeSingle();

  if (profileError || !profile) return null;

  return {
    user: { id: user.id, email: user.email },
    profile: profile as AdminProfile,
  };
}

export async function requireAdmin(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session) redirect("/admin/login");
  return session;
}
