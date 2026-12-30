import { NextResponse, type NextRequest } from "next/server";
import type { ArticleBlock } from "@/lib/articles";
import { getAdminContext } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const ACCENTS = ["cool", "warm", "mixed"] as const;
const ICONS = ["sparkles", "flask", "book", "history", "train", "globe"] as const;
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function cleanText(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function cleanTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return Array.from(
    new Set(
      value
        .filter((item): item is string => typeof item === "string")
        .map((item) => item.trim().toLowerCase().slice(0, 30))
        .filter(Boolean),
    ),
  ).slice(0, 6);
}

function cleanContent(value: unknown): ArticleBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: ArticleBlock[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const block = raw as Record<string, unknown>;
    const heading = cleanText(block.heading, 140);
    const paragraphs = Array.isArray(block.paragraphs)
      ? block.paragraphs
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
    const bullets = Array.isArray(block.bullets)
      ? block.bullets
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean)
      : [];
    if (paragraphs.length === 0 && bullets.length === 0) continue;
    blocks.push({
      ...(heading ? { heading } : {}),
      paragraphs,
      ...(bullets.length > 0 ? { bullets } : {}),
    });
    if (blocks.length >= 60) break;
  }
  return blocks;
}

function cleanDate(value: unknown): string {
  const text = typeof value === "string" ? value.trim().slice(0, 10) : "";
  if (DATE_PATTERN.test(text) && !Number.isNaN(new Date(`${text}T00:00:00Z`).getTime())) {
    return `${text}T00:00:00.000Z`;
  }
  return new Date().toISOString();
}

function errorMessage(error: { code?: string }): { status: number; error: string } {
  if (error.code === "23505") {
    return { status: 409, error: "Slug sudah dipakai artikel lain. Gunakan slug yang berbeda." };
  }
  if (error.code === "42501" || error.code === "42P01") {
    return { status: 500, error: "Tabel articles belum siap. Jalankan supabase/schema.sql di Supabase." };
  }
  return { status: 500, error: "Gagal menyimpan artikel ke Supabase." };
}

/** Simpan (buat/perbarui) artikel. Hanya admin yang login. */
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
  const excerpt = cleanText(data.excerpt, 320);
  const category = cleanText(data.category, 40) || "Fenomena";
  const author = cleanText(data.author, 60) || "Ira Juwita";
  const status = data.status === "Terbit" ? "published" : data.status === "Draf" ? "draft" : null;

  if (title.length < 3) {
    return NextResponse.json({ error: "Judul artikel minimal 3 karakter." }, { status: 400 });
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

  const content = cleanContent(data.content);
  if (content.length === 0) {
    return NextResponse.json({ error: "Isi artikel minimal satu paragraf." }, { status: 400 });
  }
  if (!excerpt) {
    return NextResponse.json({ error: "Ringkasan artikel wajib diisi." }, { status: 400 });
  }

  const accent = (ACCENTS as readonly string[]).includes(String(data.accent))
    ? (data.accent as (typeof ACCENTS)[number])
    : "cool";
  const icon = (ICONS as readonly string[]).includes(String(data.icon))
    ? (data.icon as (typeof ICONS)[number])
    : "book";
  const readingTimeRaw = Number(data.readingTime);
  const readingTime =
    Number.isFinite(readingTimeRaw) && readingTimeRaw > 0
      ? Math.min(60, Math.max(1, Math.round(readingTimeRaw)))
      : 4;

  const row = {
    slug,
    title,
    excerpt,
    category,
    tags: cleanTags(data.tags),
    author,
    reading_time: readingTime,
    accent,
    icon,
    content,
    status,
    published_at: cleanDate(data.publishedAt),
  };

  try {
    const { supabase } = admin.context;

    if (id) {
      const { data: updated, error } = await supabase
        .from("articles")
        .update(row)
        .eq("id", id)
        .select("id")
        .maybeSingle();
      if (error) {
        const mapped = errorMessage(error);
        return NextResponse.json({ error: mapped.error }, { status: mapped.status });
      }
      if (!updated) {
        return NextResponse.json({ error: "Artikel tidak ditemukan di Supabase." }, { status: 404 });
      }
      return NextResponse.json({ ok: true, id: updated.id });
    }

    const { data: inserted, error } = await supabase
      .from("articles")
      .insert(row)
      .select("id")
      .single();
    if (error) {
      const mapped = errorMessage(error);
      return NextResponse.json({ error: mapped.error }, { status: mapped.status });
    }
    return NextResponse.json({ ok: true, id: inserted.id }, { status: 201 });
  } catch (error) {
    console.error("[admin/articles] kesalahan server:", error);
    return NextResponse.json({ error: "Gagal menyimpan artikel ke Supabase." }, { status: 500 });
  }
}

/** Hapus baris artikel di Supabase. Artikel contoh bawaan akan muncul lagi. */
export async function DELETE(request: NextRequest) {
  const admin = await getAdminContext();
  if (!admin.ok) {
    return NextResponse.json({ error: admin.error }, { status: admin.status });
  }

  const id = request.nextUrl.searchParams.get("id")?.trim();
  if (!id) {
    return NextResponse.json({ error: "ID artikel wajib diisi." }, { status: 400 });
  }

  try {
    const { data: deleted, error } = await admin.context.supabase
      .from("articles")
      .delete()
      .eq("id", id)
      .select("id")
      .maybeSingle();
    if (error) {
      console.error("[admin/articles] gagal menghapus:", error.message);
      return NextResponse.json({ error: "Gagal menghapus artikel dari Supabase." }, { status: 500 });
    }
    if (!deleted) {
      return NextResponse.json({ error: "Artikel tidak ditemukan di Supabase." }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[admin/articles] kesalahan server:", error);
    return NextResponse.json({ error: "Gagal menghapus artikel dari Supabase." }, { status: 500 });
  }
}
