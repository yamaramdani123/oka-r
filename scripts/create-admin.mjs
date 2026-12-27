#!/usr/bin/env node
/**
 * Securely provision the first administrator.
 *
 * Usage:
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *   node scripts/create-admin.mjs admin@example.com 'strong-password' 'Oka R' owner
 *
 * Never commit credentials. This script uses the service-role key ONLY on the server.
 */
import { createClient } from "@supabase/supabase-js";

const [email, password, fullName = "Oka R", role = "owner"] =
  process.argv.slice(2);

const supabaseUrl =
  process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Missing SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY",
  );
  process.exit(1);
}
if (!email || !password || password.length < 8) {
  console.error("Usage: node scripts/create-admin.mjs <email> <password-min-8> [full_name] [owner|admin|editor]");
  process.exit(1);
}
if (!["owner", "admin", "editor"].includes(role)) {
  console.error("Invalid role. Use owner, admin or editor.");
  process.exit(1);
}

const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { data: created, error: createError } = await admin.auth.admin.createUser({
  email,
  password,
  email_confirm: true,
  user_metadata: { full_name: fullName },
});

if (createError) {
  console.error("Could not create user:", createError.message);
  process.exit(1);
}

const { error: profileError } = await admin.from("admin_profiles").upsert(
  {
    id: created.user.id,
    email,
    full_name: fullName,
    role,
    is_active: true,
  },
  { onConflict: "id" },
);

if (profileError) {
  console.error("Could not create admin_profiles row:", profileError.message);
  process.exit(1);
}

console.log(`Admin provisioned: ${email} (${role}) [${created.user.id}]`);
