import { Info, PenLine } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { NewsExplorer } from "@/components/news-explorer";
import { getPublishedArticles } from "@/lib/articles";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Berita & Artikel Fisika",
  description:
    "Kumpulan artikel, fenomena sehari-hari, eksperimen sederhana, dan tips belajar Suhu & Kalor dari Ira Juwita.",
};

export default async function NewsPage() {
  const articles = await getPublishedArticles();
  const categories = Array.from(new Set(articles.map((article) => article.category)));

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 sm:px-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-slate-500"
      >
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">Berita</span>
      </nav>

      <div className="mt-6 max-w-3xl">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/8 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-thermal" />
          Berita &amp; catatan belajar
        </span>
        <h1 className="mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-slate-900 sm:text-5xl">
          Fisika ada di <span className="text-gradient-warm">sekitar kita</span>.
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
          Jelajahi fenomena sehari-hari, ide eksperimen rumah, dan tips
          mengerjakan soal Suhu &amp; Kalor. Gunakan kategori atau kolom
          pencarian untuk menemukan bacaan yang kamu butuhkan.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-[24px] border border-blue-200/70 bg-blue-50/70 px-4 py-3.5 text-xs leading-relaxed text-blue-900 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-start gap-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
          <span>
            <strong>Catatan:</strong> artikel bertanda “Artikel contoh” adalah
            placeholder untuk mengisi tampilan. Artikel asli dapat ditambahkan
            lewat panel Admin → Artikel (atau dengan mengisi{" "}
            <code className="rounded bg-white/70 px-1 py-0.5 text-[11px]">
              lib/articles.ts
            </code>
            ).
          </span>
        </p>
        <Link
          href="/admin/login"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-blue-300 bg-white/80 px-4 py-2 text-[11px] font-semibold text-blue-800 transition hover:bg-white"
        >
          <PenLine className="h-3.5 w-3.5" />
          Kelola artikel
        </Link>
      </div>

      <div className="mt-8">
        <NewsExplorer articles={articles} categories={categories} />
      </div>
    </div>
  );
}
