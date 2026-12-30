import { cache } from "react";
import {
  materials as staticMaterials,
  type ContentBlock,
  type Material,
  type MaterialIcon,
} from "@/lib/materials";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

const COLUMNS = [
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

export type MaterialRow = {
  id?: string;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  level: string | null;
  accent: string | null;
  icon: string | null;
  reading_time: number | null;
  tags: string[] | null;
  objectives: string[] | null;
  formula_preview: string | null;
  content: unknown;
  simulation_label: string | null;
  simulation_href: string | null;
  status?: string | null;
  updated_at: string | null;
  created_at: string | null;
};

const LEVELS = ["Pemula", "Menengah", "Lanjutan"] as const;
const ACCENTS = ["cool", "warm", "mixed"] as const;
const ICONS: MaterialIcon[] = [
  "thermometer",
  "gauge",
  "flame",
  "scale",
  "waves",
  "expand",
];

const CONTENT_TYPES = new Set([
  "paragraph",
  "heading",
  "formula",
  "list",
  "callout",
  "table",
  "steps",
  "example",
]);

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isContentBlock(value: unknown): value is ContentBlock {
  if (!value || typeof value !== "object") return false;
  const block = value as Record<string, unknown>;
  if (typeof block.type !== "string" || !CONTENT_TYPES.has(block.type)) return false;

  switch (block.type) {
    case "paragraph":
    case "heading":
      return typeof block.text === "string";
    case "formula":
      return typeof block.latex === "string";
    case "list":
      return isStringArray(block.items);
    case "callout":
      return typeof block.title === "string" && typeof block.text === "string";
    case "table":
      return isStringArray(block.headers) && Array.isArray(block.rows);
    case "steps":
      return (
        Array.isArray(block.items) &&
        block.items.every(
          (item) =>
            item &&
            typeof item === "object" &&
            typeof (item as Record<string, unknown>).title === "string" &&
            typeof (item as Record<string, unknown>).text === "string",
        )
      );
    case "example":
      return (
        typeof block.title === "string" &&
        typeof block.question === "string" &&
        typeof block.solution === "string"
      );
    default:
      return false;
  }
}

function sanitizeContent(value: unknown): ContentBlock[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isContentBlock);
}

function formatDate(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function mapMaterialRow(row: MaterialRow): Material | null {
  if (!row.slug || !row.title) return null;

  const level = LEVELS.includes(row.level as (typeof LEVELS)[number])
    ? (row.level as Material["level"])
    : "Pemula";
  const accent = ACCENTS.includes(row.accent as (typeof ACCENTS)[number])
    ? (row.accent as Material["accent"])
    : "cool";
  const icon = ICONS.includes(row.icon as MaterialIcon)
    ? (row.icon as MaterialIcon)
    : "thermometer";

  return {
    slug: row.slug,
    title: row.title,
    summary: row.summary ?? "",
    category: row.category ?? "Kalor",
    level,
    readingTime: row.reading_time && row.reading_time > 0 ? row.reading_time : 5,
    accent,
    icon,
    tags: row.tags ?? [],
    updatedAt: formatDate(row.updated_at ?? row.created_at),
    formulaPreview: row.formula_preview ?? "",
    objectives: row.objectives ?? [],
    simulation:
      row.simulation_href && row.simulation_label
        ? { href: row.simulation_href, label: row.simulation_label }
        : undefined,
    content: sanitizeContent(row.content),
  };
}

/**
 * Reads published materials from Supabase when configured. Falls back to the
 * bundled modules so the site (and local development) never depends on a
 * remote project being reachable.
 */
export const getPublishedMaterials = cache(async (): Promise<Material[]> => {
  if (!isSupabaseConfigured) return staticMaterials;

  try {
    const supabase = createPublicClient();
    if (!supabase) return staticMaterials;

    // Ambil semua baris (termasuk draf) agar draf yang menimpa modul bawaan
    // bisa menyembunyikannya dari publik, lalu gabungkan dengan modul statis.
    const { data, error } = await supabase
      .from("materials")
      .select(COLUMNS)
      .order("created_at", { ascending: true });

    if (error || !data) return staticMaterials;

    const mapped = (data as unknown as MaterialRow[])
      .map((row) => ({ row, material: mapMaterialRow(row) }))
      .filter(
        (item): item is { row: MaterialRow; material: Material } =>
          item.material !== null,
      );

    if (mapped.length === 0) return staticMaterials;

    const publishedBySlug = new Map(
      mapped
        .filter((item) => item.row.status === "published")
        .map((item) => [item.material.slug, item.material]),
    );
    const overriddenSlugs = new Set(mapped.map((item) => item.material.slug));
    const staticSlugs = new Set(staticMaterials.map((item) => item.slug));

    const merged: Material[] = staticMaterials
      .filter((item) => !overriddenSlugs.has(item.slug) || publishedBySlug.has(item.slug))
      .map((item) => publishedBySlug.get(item.slug) ?? item);

    for (const item of mapped) {
      if (item.row.status === "published" && !staticSlugs.has(item.material.slug)) {
        merged.push(item.material);
      }
    }

    return merged;
  } catch {
    return staticMaterials;
  }
});

export const getMaterialBySlug = cache(
  async (slug: string): Promise<Material | null> => {
    const all = await getPublishedMaterials();
    return all.find((material) => material.slug === slug) ?? null;
  },
);

export const getMaterialSlugs = cache(async (): Promise<string[]> => {
  const all = await getPublishedMaterials();
  return all.map((material) => material.slug);
});

export const getAdjacentMaterials = cache(
  async (slug: string): Promise<{ previous: Material | null; next: Material | null }> => {
    const all = await getPublishedMaterials();
    const index = all.findIndex((material) => material.slug === slug);
    return {
      previous: index > 0 ? all[index - 1] : null,
      next: index >= 0 && index < all.length - 1 ? all[index + 1] : null,
    };
  },
);
