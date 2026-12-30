import { NextResponse, type NextRequest } from "next/server";
import {
  normalizeDevice,
  normalizeReferrer,
  normalizeTrackedPath,
  normalizeVisitorId,
  pageTypeFor,
} from "@/lib/analytics";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Menerima satu kunjungan halaman dari AnalyticsTracker.
 * Tanpa Supabase, endpoint mengembalikan sukses tanpa menyimpan apa pun.
 */
export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "JSON tidak valid." }, { status: 400 });
  }

  const payload = (body ?? {}) as Record<string, unknown>;
  const path = normalizeTrackedPath(payload.path);
  if (!path) {
    return NextResponse.json({ ok: false, error: "Jalur halaman tidak valid." }, { status: 400 });
  }

  if (!isSupabaseConfigured) {
    return NextResponse.json({ ok: true, stored: false });
  }

  const visitorId = normalizeVisitorId(payload.visitorId);
  if (!visitorId) {
    return NextResponse.json({ ok: false, error: "ID pengunjung tidak valid." }, { status: 400 });
  }

  const title =
    typeof payload.title === "string"
      ? payload.title.replace(/\s+/g, " ").trim().slice(0, 140) || null
      : null;
  const referrer = normalizeReferrer(payload.referrer);
  const device = normalizeDevice(payload.device);

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const { error } = await supabase.from("page_views").insert({
      path,
      title,
      page_type: pageTypeFor(path),
      referrer: referrer === "langsung" ? null : referrer,
      visitor_id: visitorId,
      user_id: user?.id ?? null,
      device,
    });

    if (error) {
      console.error("[track] gagal menyimpan kunjungan:", error.message);
      return NextResponse.json({ ok: true, stored: false });
    }

    return NextResponse.json({ ok: true, stored: true });
  } catch (error) {
    console.error("[track] kesalahan server:", error);
    return NextResponse.json({ ok: true, stored: false });
  }
}
