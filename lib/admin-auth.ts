import type { SupabaseClient, User } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export type AdminContext = {
  supabase: SupabaseClient;
  user: User;
};

export type AdminCheck =
  | { ok: true; context: AdminContext }
  | { ok: false; status: number; error: string };

/**
 * Verifikasi sesi admin di sisi server: pengguna harus login lewat Supabase
 * Auth dan memiliki baris profiles.role = 'admin'. Dipakai oleh semua route
 * /api/admin/* dan /api/analytics.
 */
export async function getAdminContext(): Promise<AdminCheck> {
  if (!isSupabaseConfigured) {
    return {
      ok: false,
      status: 503,
      error:
        "Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY lalu jalankan ulang server.",
    };
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        ok: false,
        status: 401,
        error: "Sesi admin tidak ditemukan. Silakan masuk kembali.",
      };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profile?.role !== "admin") {
      return {
        ok: false,
        status: 403,
        error: "Akun ini tidak memiliki akses admin.",
      };
    }

    return { ok: true, context: { supabase, user } };
  } catch {
    return {
      ok: false,
      status: 500,
      error: "Tidak dapat memverifikasi sesi admin.",
    };
  }
}
