"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Clock,
  FlaskConical,
  Globe2,
  History,
  Search,
  Sparkles,
  TrainFront,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { formatArticleDate, type Article, type ArticleIcon } from "@/lib/articles";
import { cn } from "@/lib/utils";

const iconMap: Record<ArticleIcon, typeof Sparkles> = {
  sparkles: Sparkles,
  flask: FlaskConical,
  book: BookOpen,
  history: History,
  train: TrainFront,
  globe: Globe2,
};

const accents: Record<
  Article["accent"],
  { cover: string; badge: string; icon: string; border: string }
> = {
  cool: {
    cover: "from-blue-600 via-sky-500 to-cyan-400",
    badge: "bg-blue-50 text-blue-700",
    icon: "bg-white/20 text-white",
    border: "hover:border-blue-300",
  },
  warm: {
    cover: "from-red-600 via-orange-500 to-amber-400",
    badge: "bg-orange-50 text-orange-700",
    icon: "bg-white/20 text-white",
    border: "hover:border-orange-300",
  },
  mixed: {
    cover: "from-blue-600 via-violet-500 to-orange-500",
    badge: "bg-violet-50 text-violet-700",
    icon: "bg-white/20 text-white",
    border: "hover:border-violet-300",
  },
};

export function ArticleCover({
  article,
  className,
}: {
  article: Article;
  className?: string;
}) {
  const tone = accents[article.accent];
  const Icon = iconMap[article.icon] ?? BookOpen;
  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br",
        tone.cover,
        className,
      )}
    >
      <div className="absolute inset-0 bg-grid opacity-20" />
      <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/20 blur-2xl" />
      <div className="absolute -bottom-12 -left-8 h-36 w-36 rounded-full bg-slate-950/20 blur-2xl" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="grid h-16 w-16 place-items-center rounded-3xl border border-white/25 bg-white/15 text-white shadow-[0_18px_40px_-18px_rgba(15,23,42,0.6)] backdrop-blur">
          <Icon className="h-7 w-7" />
        </span>
      </div>
      <span className="absolute left-4 top-4 rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
        {article.category}
      </span>
      {article.isPlaceholder && (
        <span className="absolute bottom-4 right-4 rounded-full border border-white/25 bg-slate-950/35 px-2.5 py-1 text-[10px] font-medium text-white/90 backdrop-blur">
          Artikel contoh
        </span>
      )}
    </div>
  );
}

export function NewsExplorer({
  articles,
  categories,
}: {
  articles: Article[];
  categories: string[];
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return articles.filter((article) => {
      const matchCategory =
        category === "Semua" || article.category === category;
      if (!matchCategory) return false;
      if (!needle) return true;
      return [
        article.title,
        article.excerpt,
        article.category,
        ...article.tags,
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [articles, category, query]);

  return (
    <div>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Kategori artikel"
          className="flex flex-wrap gap-1.5"
        >
          {["Semua", ...categories].map((item) => {
            const active = category === item;
            const count =
              item === "Semua"
                ? articles.length
                : articles.filter((article) => article.category === item).length;
            return (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(item)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-900/10 bg-white/80 text-slate-600 backdrop-blur hover:border-slate-900/25 hover:text-slate-900",
                )}
              >
                {item}
                <span
                  className={cn(
                    "rounded-full px-1.5 text-[10px] tabular-nums",
                    active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <label className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari artikel, topik, atau tag..."
            aria-label="Cari artikel"
            className="w-full rounded-full border border-slate-900/10 bg-white/85 py-2.5 pl-10 pr-9 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 grid h-6 w-6 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-10 rounded-[28px] border border-dashed border-slate-300 bg-white/60 px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-slate-900">
            Belum ada artikel yang cocok
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
            Coba kata kunci lain, atau pilih kategori “Semua” untuk melihat semua
            tulisan.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Semua");
            }}
            className="mt-5 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        <motion.div layout className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {filtered.map((article) => {
              const tone = accents[article.accent];
              const Icon = iconMap[article.icon] ?? BookOpen;
              return (
                <motion.article
                  key={article.slug}
                  layout
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  className="h-full"
                >
                  <Link
                    href={`/berita/${article.slug}`}
                    className={cn(
                      "group flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-900/8 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-soft",
                      tone.border,
                    )}
                  >
                    <ArticleCover article={article} className="h-40" />
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center gap-3 text-[11px] text-slate-500">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-semibold",
                            tone.badge,
                          )}
                        >
                          <Icon className="h-3 w-3" />
                          {article.category}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {article.readingTime} menit
                        </span>
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                        {article.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
                        {article.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-900/6 pt-3.5 text-[11px] text-slate-500">
                        <span>{formatArticleDate(article.publishedAt)}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-slate-800 transition group-hover:text-blue-700">
                          Baca
                          <ArrowUpRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}
