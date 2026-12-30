import { NextResponse, type NextRequest } from "next/server";
import { getAdminContext } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LEVELS = ["Pemula", "Menengah", "Lanjutan"] as const;
const ACCENTS = ["cool", "warm", "mixed"] as const;
const ICONS = ["thermometer", "gauge", "flame", "scale", "waves", "expand"] as const;
const BLOCK_TYPES = new Set([
  "paragraph",
  "heading",
  "formula",
  "list",
  "callout",
  "table",
  "steps",
  "example",
]);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanList(value: unknown, maxItems: number, maxLength: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

function isContentBlock(value: unknown): boolean {
  if (!value || typeof value !== "object") return false;
  const block = value as Record<string, unknown>;
  return typeof block.type === "string" && BLOCK_TYPES.has(block.type);
}

function errorMessage(error: { code?: string; message?: string }): { status: number; error: string } {
  if (error.code === "23505") {
    return { status: 409, error: "Slug sudah dipakai materi lain di Supabase. Gunakan slug yang berbeda." };
  }
  if (error.code === "42501" || error.code === "42P01") {
    return { status: 500, error: "Tabel materials belum siap. Jalankan supabase/schema.sql di Supabase." };
  }
  return { status: 500, error: "Gagal menyimpan materi ke Supabase." };
}

/** Simpan (buat/perbarui) materi. Hanya admin yang login. */
export async function POST(request: NextRequest) {
  const admin = await getAdminContext();
  if (!admin.ok) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "JSON tidak valid." }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;

  const id = typeof data.id === "string" && data.id.trim() ? data.id.trim() : null;
  const title = cleanText(data.title, 140);
  const slug = cleanText(data.slug, 80).toLowerCase();
  const category = cleanText(data.category, 40) || "Kalor";
  const summary = cleanText(data.summary, 500) || "Ringkasan materi belum diisi.";
  const status = data.status === "Terbit" ? "published" : data.status === "Draf" ? "draft" : null;

  if (title.length < 3) {
    return NextResponse.json({ error: "Judul materi minimal 3 karakter." }, { status: 400 });
  }
  if (slug.length < 3 || slug.length > 80 || !SLUG_PATTERN.test(slug)) {
    return NextResponse.json(
      { error: "Slug hanya boleh berisi huruf kecil, angka, dan tanda hubung (min. 3 karakter)." },
      { status: 400 },
    );
  }
  if (!status) {
    return NextResponse.json({ error: "Status harus Terbit atau Draf." }, { status: 400 });
  }

  const level = (LEVELS as readonly string[]).includes(String(data.level))
    ? (data.level as (typeof LEVELS)[number])
    : "Pemula";
  const accent = (ACCENTS as readonly string[]).includes(String(data.accent))
    ? (data.accent as (typeof ACCENTS)[number])
    : "cool";
  const icon = (ICONS as readonly string[]).includes(String(data.icon))
    ? (data.icon as (typeof ICONS)[number])
    : "thermometer";
  const readingTimeRaw = Number(data.readingTime);
  const readingTime =
    Number.isFinite(readingTimeRaw) && readingTimeRaw > 0
      ? Math.min(60, Math.max(1, Math.round(readingTimeRaw)))
      : 5;

  const content = Array.isArray(data.content) ? data.content.filter(isContentBlock) : [];
  if (content.length === 0) {
    return NextResponse.json({ error: "Isi materi minimal satu blok (paragraf atau judul)." }, { status: 400 });
  }
  if (JSON.stringify(content).length > 300_000) {
    return NextResponse.json({ error: "Isi materi terlalu besar (maks. sekitar 300 KB)." }, { status: 400 });
  }

  const simulationRaw = data.simulation as Record<string, unknown> | null | undefined;
  const simulationLabel = cleanText(simulationRaw?.label, 120);
  const simulationHref = cleanText(simulationRaw?.href, 200);

  const row = {
    slug,
    title,
    category,
    summary,
    status,
    level,
    accent,
    icon,
    reading_time: readingTime,
    tags: cleanList(data.tags, 10, 40),
    objectives: cleanList(data.objectives, 8, 180),
    formula_preview: cleanText(data.formulaPreview, 300),
    simulation_label: simulationLabel || null,
    simulation_href: simulationHref || null,
    content,
  };

  try {
    const { supabase } = admin.context;

    if (id) {
      const { data: updated, error } = await supabase
        .from("materials")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) {
        const mapped = errorMessage(error);
        return NextResponse.json({ error: mapped.error }, { status: mapped.status });
      }
      if (!updated) {
        return NextResponse.json({ error: "Materi tidak ditemukan di Supabase." }, { status: 404 });
      }
      return NextResponse.json({ ok: true, id: updated.id });
    }

    const { data: inserted, error } = await supabase
      .from("materials")
      .insert({
        ...row,
        ...(status === "published" ? { published_at: new Date().toISOString() } : {}),
      })
      .select("id")
      .single();
    if (error) {
      const mapped = errorMessage(error);
      return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    }
    return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
  } catch (error) {
    console.error("[admin/materials] kesalahan server:", error);
    return NextResponse.json({ error: "Gagal menyimpan materi ke Supabase." }, { status: 500 });
  }
}

/** Hapus baris materi di Supabase. Modul bawaan akan kembali ke versi kode. */
export async function DELETE(request: NextRequest) {
  const admin = await getAdminContext();
  if (!admin.ok) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "ID materi wajib diisi." }, { status: 400 });
  }

  try {
    const { data: deleted, error } = await admin.context.supabase
      .from("materials")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[admin/materials] gagal menghapus:", error.message);
      return NextResponse.json({ error: "Gagal menghapus materi dari Supabase." }, { status: 500 });
    }
    if (!deleted) {
      return NextResponse.json({ error: "Materi tidak ditemukan di Supabase." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/materials] kesalahan server:", error);
    return NextResponse.json({ error: "Gagal menghapus materi dari Supabase." }, { status: 500 });
  }
}
