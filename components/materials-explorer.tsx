"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState } from "react";
import { MaterialCard } from "@/components/material-card";
import type { Material } from "@/lib/materials";
import { cn } from "@/lib/utils";

export function MaterialsExplorer({ items }: { items: Material[] }) {
  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(items.map((item) => item.category)))],
    [items],
  );
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((material) => {
      const matchCategory =
        category === "Semua" || material.category === category;
      const haystack = [
        material.title,
        material.summary,
        material.category,
        material.level,
        ...material.tags,
      ]
        .join(" ")
        .toLowerCase();
      const matchQuery = needle.length === 0 || haystack.includes(needle);
      return matchCategory && matchQuery;
    });
  }, [items, query, category]);

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-[28px] border border-slate-900/8 bg-white/80 p-4 shadow-sm backdrop-blur sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari materi, misalnya “asas black” atau “kalor jenis”"
              aria-label="Cari materi"
              className="h-12 w-full rounded-2xl border border-slate-900/8 bg-slate-50/80 pl-11 pr-10 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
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

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span className="font-medium">{filtered.length} modul ditemukan</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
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
            Coba kata kunci lain, atau kembalikan filter ke semua kategori.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("Semua");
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
