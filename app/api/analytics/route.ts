import { NextResponse, type NextRequest } from "next/server";
import {
  emptySummary,
  parseRangeDays,
  summarizePageViews,
  type PageViewRow,
} from "@/lib/analytics";
import { getAdminContext } from "@/lib/admin-auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

/**
 * Ringkasan statistik pengunjung. Hanya admin yang login (sesi Supabase +
 * profiles.role = 'admin') yang bisa membaca data; tanpa Supabase tidak ada
 * data yang dikembalikan.
 */
export async function GET(request: NextRequest) {
  const days = parseRangeDays(request.nextUrl.searchParams.get("days"));

  if (!isSupabaseConfigured) {
    return NextResponse.json(emptySummary(days, false), { headers: NO_STORE });
  }

  const admin = await getAdminContext();
  if (!admin.ok) {
    return NextResponse.json(
      { error: admin.error },
      { status: admin.status, headers: NO_STORE },
    );
  }

  const { supabase } = admin.context;
  const since = new Date();
  since.setUTCHours(0, 0, 0, 0);
  since.setUTCDate(since.getUTCDate() - (days - 1));

  const { data, error } = await supabase
    .from("page_views")
    .select("id, created_at, path, title, referrer, visitor_id, user_id, device")
    .gte("created_at", since.toISOString())
    .order("created_at", { ascending: false })
    .limit(20000);

  if (error) {
    console.error("[analytics] gagal membaca page_views:", error.message);
    return NextResponse.json(
      {
        error:
          "Tabel page_views belum tersedia atau tidak dapat dibaca. Jalankan supabase/schema.sql di SQL Editor Supabase.",
      },
      { status: 500, headers: NO_STORE },
    );
  }

  const summary = summarizePageViews((data ?? []) as PageViewRow[], days);
  return NextResponse.json(summary, { headers: NO_STORE });
}
