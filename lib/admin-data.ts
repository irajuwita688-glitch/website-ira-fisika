import "server-only";

import {
  mapArticleRow,
  staticArticles,
  type ArticleAccent,
  type ArticleBlock,
  type ArticleIcon,
  type ArticleRow,
} from "@/lib/articles";
import { getAdminContext } from "@/lib/admin-auth";
import type {
  AdminArticleRow,
  AdminDashboardData,
  AdminMaterialRow,
  AdminStatus,
} from "@/lib/admin-types";
import { mapMaterialRow, type MaterialRow } from "@/lib/content";
import { materials as staticMaterials, type Material } from "@/lib/materials";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const MATERIAL_COLUMNS = [
  "id",
  "slug",
  "title",
  "summary",
  "category",
  "level",
  "accent",
  "icon",
  "reading_time",
  "tags",
  "objectives",
  "formula_preview",
  "content",
  "simulation_label",
  "simulation_href",
  "status",
  "updated_at",
  "created_at",
].join(", ");

const ARTICLE_COLUMNS =
  "id, slug, title, excerpt, category, tags, author, reading_time, accent, icon, content, status, published_at, created_at";

const ARTICLE_ICONS: ArticleIcon[] = [
  "sparkles",
  "flask",
  "book",
  "history",
  "train",
  "globe",
];
const ARTICLE_ACCENTS: ArticleAccent[] = ["cool", "warm", "mixed"];

function formatDate(value: string | null | undefined): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusFromDb(value: string | null | undefined): AdminStatus {
  return value === "published" ? "Terbit" : "Draf";
}

function staticMaterialToRow(material: Material): AdminMaterialRow {
  return {
    id: material.slug,
    dbId: null,
    slug: material.slug,
    title: material.title,
    category: material.category,
    summary: material.summary,
    status: "Terbit",
    updatedAt: material.updatedAt,
    builtIn: true,
    level: material.level,
    readingTime: material.readingTime,
    accent: material.accent,
    icon: material.icon,
    tags: material.tags,
    objectives: material.objectives,
    formulaPreview: material.formulaPreview,
    simulation: material.simulation ?? null,
    content: material.content,
  };
}

function dbMaterialToRow(
  material: Material,
  raw: MaterialRow,
  builtIn: boolean,
): AdminMaterialRow {
  const dbId = raw.id ?? null;
  return {
    id: dbId ?? material.slug,
    dbId,
    slug: material.slug,
    title: material.title,
    category: material.category,
    summary: material.summary,
    status: statusFromDb(raw.status),
    updatedAt: formatDate(raw.updated_at ?? raw.created_at),
    builtIn,
    level: material.level,
    readingTime: material.readingTime,
    accent: material.accent,
    icon: material.icon,
    tags: material.tags,
    objectives: material.objectives,
    formulaPreview: material.formulaPreview,
    simulation: material.simulation ?? null,
    content: material.content,
  };
}

function staticArticleToRow(article: (typeof staticArticles)[number]): AdminArticleRow {
  return {
    id: `static:${article.slug}`,
    dbId: null,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    tags: article.tags,
    author: article.author,
    readingTime: article.readingTime,
    accent: article.accent,
    icon: article.icon,
    content: article.content,
    status: "Terbit",
    publishedAt: article.publishedAt,
    builtIn: true,
  };
}

function isArticleBlock(value: unknown): value is ArticleBlock {
  if (!value || typeof value !== "object") return false;
  const block = value as Record<string, unknown>;
  return (
    Array.isArray(block.paragraphs) &&
    block.paragraphs.every((item) => typeof item === "string")
  );
}

function dbArticleToRow(raw: ArticleRow, builtIn: boolean): AdminArticleRow | null {
  const article = mapArticleRow(raw);
  if (!article) return null;

  // Baris draf bisa menyimpan konten yang belum lolos validasi publik.
  const content = Array.isArray(raw.content)
    ? raw.content.filter(isArticleBlock)
    : [];
  const accent = ARTICLE_ACCENTS.includes(article.accent) ? article.accent : "cool";
  const icon = ARTICLE_ICONS.includes(article.icon) ? article.icon : "book";
  const dbId = raw.id ?? null;

  return {
    id: dbId ?? article.slug,
    dbId,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    category: article.category,
    tags: article.tags,
    author: article.author,
    readingTime: article.readingTime,
    accent,
    icon,
    content,
    status: statusFromDb(raw.status),
    publishedAt: article.publishedAt,
    builtIn,
  };
}

/**
 * Data awal dashboard admin. Tanpa Supabase, memakai modul & artikel bawaan
 * dalam mode pratinjau. Dengan Supabase, hanya admin yang lolos verifikasi
 * server yang menerima data (termasuk draf).
 */
export async function getAdminDashboardData(): Promise<AdminDashboardData> {
  const staticMaterialRows = staticMaterials.map(staticMaterialToRow);
  const staticArticleRows = staticArticles.map(staticArticleToRow);

  if (!isSupabaseConfigured) {
    return {
      supabaseReady: false,
      userEmail: null,
      materials: staticMaterialRows,
      articles: staticArticleRows,
    };
  }

  const admin = await getAdminContext();
  if (!admin.ok) {
    return {
      supabaseReady: true,
      userEmail: null,
      materials: [],
      articles: [],
    };
  }

  const { supabase, user } = admin.context;
  const [materialsResult, articlesResult] = await Promise.all([
    supabase
      .from("materials")
      .select(MATERIAL_COLUMNS)
      .order("created_at", { ascending: true }),
    supabase
      .from("articles")
      .select(ARTICLE_COLUMNS)
      .order("created_at", { ascending: true }),
  ]);

  const staticMaterialSlugs = new Set(staticMaterials.map((item) => item.slug));
  const materialMap = new Map<string, AdminMaterialRow>(
    staticMaterialRows.map((row) => [row.slug, row]),
  );
  if (!materialsResult.error && materialsResult.data) {
    for (const raw of materialsResult.data as unknown as MaterialRow[]) {
      const material = mapMaterialRow(raw);
      if (!material) continue;
      const builtIn = staticMaterialSlugs.has(material.slug);
      materialMap.set(material.slug, dbMaterialToRow(material, raw, builtIn));
    }
  }

  const staticArticleSlugs = new Set(staticArticles.map((item) => item.slug));
  const articleMap = new Map<string, AdminArticleRow>(
    staticArticleRows.map((row) => [row.slug, row]),
  );
  if (!articlesResult.error && articlesResult.data) {
    for (const raw of articlesResult.data as unknown as ArticleRow[]) {
      if (!raw.slug || !raw.title) continue;
      const builtIn = staticArticleSlugs.has(raw.slug);
      const row = dbArticleToRow(raw, builtIn);
      if (row) articleMap.set(row.slug, row);
    }
  }

  // Modul bawaan mempertahankan urutan kurikulum; modul baru Supabase di belakang.
  const orderedMaterials: AdminMaterialRow[] = [];
  for (const material of staticMaterials) {
    const row = materialMap.get(material.slug);
    if (row) orderedMaterials.push(row);
  }
  const knownMaterialSlugs = new Set(staticMaterials.map((item) => item.slug));
  for (const row of materialMap.values()) {
    if (!knownMaterialSlugs.has(row.slug)) orderedMaterials.push(row);
  }

  const orderedArticles = Array.from(articleMap.values()).sort((a, b) =>
    b.publishedAt.localeCompare(a.publishedAt),
  );

  return {
    supabaseReady: true,
    userEmail: user.email ?? null,
    materials: orderedMaterials,
    articles: orderedArticles,
  };
}
