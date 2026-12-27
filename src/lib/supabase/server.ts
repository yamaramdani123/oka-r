import "server-only";

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { supabaseAnonKey, supabaseUrl } from "./env";

/**
 * Session-aware server client. Uses the administrator's own JWT so every
 * query is still constrained by Supabase Row Level Security.
 */
export async function createClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }

  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          for (const { name, value, options } of cookiesToSet) {
            cookieStore.set(name, value, options);
          }
        } catch {
          // Called from a Server Component; middleware/proxy refreshes cookies.
        }
      },
    },
  });
}

/**
 * Anonymous, cookie-free client for public cached reads.
 * Safe to call inside "use cache" functions.
 */
export function createPublicClient() {
  if (!supabaseUrl || !supabaseAnonKey) {
    return null;
  }
  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: { getAll: () => [], setAll: () => {} },
  });
}
