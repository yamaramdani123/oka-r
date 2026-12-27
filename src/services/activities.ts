import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { AdminSession } from "@/lib/supabase/auth";

export async function logActivity(
  session: AdminSession,
  action: string,
  entityType?: string,
  entityId?: string,
  details: Record<string, unknown> = {},
): Promise<void> {
  try {
    const supabase = await createClient();
    if (!supabase) return;
    await supabase.from("admin_activities").insert({
      admin_id: session.user.id,
      admin_email: session.user.email,
      action,
      entity_type: entityType ?? null,
      entity_id: entityId ?? null,
      details,
    });
  } catch {
    // Activity logging must never break the underlying CRUD operation.
  }
}
