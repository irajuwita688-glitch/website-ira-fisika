"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  CheckCircle2,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { MaterialCard } from "@/components/material-card";
import { useLearning } from "@/components/learning-provider";
import type { Material } from "@/lib/materials";
import { cn } from "@/lib/utils";

type ViewFilter = "all" | "saved" | "done";

export function MaterialsExplorer({ items }: { items: Material[] }) {
  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [view, setView] = useState<ViewFilter>("all");
  const { ready, completed, bookmarks, reading, quiz } = useLearning();

  const completedCount = items.filter((item) => completed.includes(item.slug)).length;
  const bookmarkedCount = items.filter((item) => bookmarks.includes(item.slug)).length;
  const startedCount = items.filter((item) => (reading[item.slug] ?? 0) > 0).length;
  const quizTaken = items.filter((item) => quiz[item.slug]).length;
  const percent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((material) => {
      const matchCategory =
        category === "Semua" || material.category === category;
      const matchView =
        view === "all" ||
        (view === "saved" && bookmarks.includes(material.slug)) ||
        (view === "done" && completed.includes(material.slug));
      if (!matchCategory || !matchView) return false;
      if (!needle) return true;
      const haystack = [
        material.title,
        material.summary,
        material.category,
        material.level,
        ...material.tags,
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [items, query, category, view, bookmarks, completed]);

  const views: { id: ViewFilter; label: string; count: number; icon: typeof Bookmark }[] = [
    { id: "all", label: "Semua modul", count: items.length, icon: Sparkles },
    { id: "saved", label: "Disimpan", count: bookmarkedCount, icon: Bookmark },
    { id: "done", label: "Selesai dibaca", count: completedCount, icon: CheckCircle2 },
  ];

  return (
    <div>
      <div className="rounded-[28px] border border-slate-900/8 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Progres belajarmu
            </p>
            <p className="mt-1 font-display text-lg font-bold text-slate-900">
              {ready ? (
                <>
                  {completedCount} dari {items.length} modul selesai
                </>
              ) : (
                "Memuat progres..."
              )}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {startedCount} sedang dibaca · {bookmarkedCount} disimpan · {quizTaken} kuis
              dikerjakan. Tersimpan otomatis di perangkat ini.
            </p>
          </div>
          <div className="flex items-center gap-3 sm:min-w-[180px]">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-thermal transition-[width] duration-500"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="w-10 text-right font-display text-sm font-bold tabular-nums text-slate-900">
              {percent}%
            </span>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari materi, misalnya “asas black” atau “kalor jenis”"
              aria-label="Cari materi"
              className="h-11 w-full rounded-2xl border border-slate-900/8 bg-slate-50/80 pl-11 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Hapus pencarian"
                className="absolute right-3 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {views.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                    active
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                  <span
                    className={cn(
                      "rounded-full px-1.5 text-[10px] tabular-nums",
                      active ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500",
                    )}
                  >
                    {item.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2 border-t border-slate-900/6 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {categories.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                aria-pressed={category === item}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                  category === item
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
                )}
              >
                {item}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="font-medium">{filtered.length} modul ditemukan</span>
          </div>
        </div>
      </div>

      <div className="mt-7 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {filtered.map((material, index) => (
            <motion.div
              key={material.slug}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.3, delay: index * 0.03 }}
              className="h-full"
            >
              <MaterialCard material={material} index={index} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="mt-7 rounded-[28px] border border-dashed border-slate-900/15 bg-white/60 px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-slate-800">
            Belum ada materi yang cocok
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
            {view === "saved"
              ? "Kamu belum menyimpan materi apa pun. Tekan ikon bookmark di kartu materi untuk menyimpannya."
              : view === "done"
                ? "Belum ada modul yang ditandai selesai. Buka materi lalu tekan “Tandai selesai” di akhir bacaan."
                : "Coba kata kunci lain, atau kembalikan filter ke semua kategori."}
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Semua");
              setView("all");
            }}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Tampilkan semua materi
          </button>
        </div>
      )}
    </div>
  );
}
