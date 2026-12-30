import type { ArticleAccent, ArticleBlock, ArticleIcon } from "@/lib/articles";
import type { ContentBlock, Material, MaterialIcon } from "@/lib/materials";

export type AdminStatus = "Terbit" | "Draf";
export type MaterialLevel = Material["level"];
export type MaterialAccent = Material["accent"];

export type AdminMaterialRow = {
  /** Kunci unik di UI: id database atau slug untuk modul bawaan. */
  id: string;
  /** UUID baris Supabase; null bila modul masih murni berasal dari kode. */
  dbId: string | null;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: AdminStatus;
  updatedAt: string;
  /** true untuk modul bawaan yang konten lengkapnya dikelola di kode. */
  builtIn: boolean;
  level: MaterialLevel;
  readingTime: number;
  accent: MaterialAccent;
  icon: MaterialIcon;
  tags: string[];
  objectives: string[];
  formulaPreview: string;
  simulation: { href: string; label: string } | null;
  content: ContentBlock[];
};

export type AdminArticleRow = {
  id: string;
  dbId: string | null;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  author: string;
  readingTime: number;
  accent: ArticleAccent;
  icon: ArticleIcon;
  content: ArticleBlock[];
  status: AdminStatus;
  /** Tanggal terbit format YYYY-MM-DD. */
  publishedAt: string;
  builtIn: boolean;
};

export type AdminDashboardData = {
  supabaseReady: boolean;
  userEmail: string | null;
  materials: AdminMaterialRow[];
  articles: AdminArticleRow[];
};

export type MaterialSavePayload = {
  id?: string | null;
  slug: string;
  title: string;
  category: string;
  summary: string;
  status: AdminStatus;
  level: MaterialLevel;
  readingTime: number;
  accent: MaterialAccent;
  icon: MaterialIcon;
  tags: string[];
  objectives: string[];
  formulaPreview: string;
  simulation: { href: string; label: string } | null;
  content: ContentBlock[];
};

export type ArticleSavePayload = {
  id?: string | null;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  author: string;
  readingTime: number;
  accent: ArticleAccent;
  icon: ArticleIcon;
  content: ArticleBlock[];
  status: AdminStatus;
  publishedAt: string;
};
