import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured, supabaseAnonKey, supabaseUrl } from "./config";

let client: SupabaseClient | null = null;

/**
 * Read-only client for public content. It does not touch cookies, so pages can
 * still be statically generated or revalidated at build time.
 */
export function createPublicClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;

  if (!client) {
    client = createSupabaseClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return client;
}
