import { NextResponse } from "next/server";
import { createServiceRoleClient } from "@/lib/supabase/admin";

/**
 * Secure one-time admin provisioning.
 * Requires ADMIN_PROVISION_TOKEN in env and header x-provision-token.
 * Uses the service-role key strictly on the server. Public registration remains disabled.
 */
export async function POST(request: Request) {
  const expected = process.env.ADMIN_PROVISION_TOKEN;
  const provided = request.headers.get("x-provision-token");

  if (!expected || !provided || provided !== expected) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createServiceRoleClient();
  if (!admin) {
    return NextResponse.json(
      { error: "Service role is not configured" },
      { status: 503 },
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      full_name?: string;
      role?: "owner" | "admin" | "editor";
    };

    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const role = body.role ?? "owner";

    if (!email || !password || password.length < 8) {
      return NextResponse.json(
        { error: "email and password (min 8 chars) are required" },
        { status: 400 },
      );
    }
    if (!["owner", "admin", "editor"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const { data: created, error: createError } =
      await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: body.full_name ?? "Oka R" },
      });

    if (createError) {
      return NextResponse.json({ error: createError.message }, { status: 400 });
    }
    if (!created.user) {
      return NextResponse.json(
        { error: "Could not create admin user" },
        { status: 500 },
      );
    }

    const { error: profileError } = await admin
      .from("admin_profiles")
      .upsert(
        {
          id: created.user.id,
          email,
          full_name: body.full_name ?? "Oka R",
          role,
          is_active: true,
        },
        { onConflict: "id" },
      );

    if (profileError) {
      return NextResponse.json(
        { error: profileError.message },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { ok: true, id: created.user.id, email },
      { status: 201 },
    );
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Provisioning failed" },
      { status: 500 },
    );
  }
}
