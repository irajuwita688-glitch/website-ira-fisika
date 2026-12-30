"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Expand,
  Flame,
  Gauge,
  Scale,
  Thermometer,
  Waves,
} from "lucide-react";
import Link from "next/link";
import { BookmarkButton } from "@/components/bookmark-button";
import { Formula } from "@/components/formula";
import { useLearning } from "@/components/learning-provider";
import type { Material, MaterialIcon as MaterialIconName } from "@/lib/materials";
import { cn } from "@/lib/utils";

const icons = {
  thermometer: Thermometer,
  gauge: Gauge,
  flame: Flame,
  scale: Scale,
  waves: Waves,
  expand: Expand,
} satisfies Record<MaterialIconName, typeof Thermometer>;

const accents = {
  cool: {
    cover: "from-blue-600 via-sky-500 to-cyan-400",
    glow: "group-hover:shadow-[0_28px_60px_-30px_rgba(37,99,235,0.65)]",
    text: "text-blue-600",
    soft: "bg-blue-50 text-blue-700",
  },
  warm: {
    cover: "from-red-600 via-orange-500 to-amber-400",
    glow: "group-hover:shadow-[0_28px_60px_-30px_rgba(239,68,68,0.6)]",
    text: "text-red-500",
    soft: "bg-orange-50 text-orange-700",
  },
  mixed: {
    cover: "from-blue-600 via-violet-500 to-orange-500",
    glow: "group-hover:shadow-[0_28px_60px_-30px_rgba(124,58,237,0.55)]",
    text: "text-violet-600",
    soft: "bg-violet-50 text-violet-700",
  },
} as const;

export function MaterialCard({
  material,
  index = 0,
}: {
  material: Material;
  index?: number;
}) {
  const accent = accents[material.accent];
  const Icon = icons[material.icon] ?? Thermometer;
  const { ready, completed, reading, quiz } = useLearning();
  const done = ready && completed.includes(material.slug);
  const percent = ready ? (reading[material.slug] ?? 0) : 0;
  const quizResult = ready ? quiz[material.slug] : undefined;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-900/8 bg-white transition-all duration-300 hover:-translate-y-1.5",
        accent.glow,
      )}
    >
      <Link
        href={`/materi/${material.slug}`}
        className="flex h-full flex-col outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        aria-label={`Baca materi ${material.title}`}
      >
        <div
          className={cn(
            "relative h-40 overflow-hidden bg-gradient-to-br sm:h-44",
            accent.cover,
          )}
        >
          <div className="absolute inset-0 bg-grid opacity-[0.18]" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-white/10" />
          <svg
            className="absolute -right-6 -top-8 h-44 w-44 text-white/15"
            viewBox="0 0 200 200"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="100" cy="100" r="78" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="54" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="100" cy="100" r="28" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="178" cy="100" r="5" fill="currentColor" />
            <circle cx="46" cy="100" r="4" fill="currentColor" />
            <circle cx="100" cy="46" r="4" fill="currentColor" />
          </svg>

          <div className="relative flex h-full flex-col justify-between p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/25 bg-white/15 text-white shadow-inner backdrop-blur-sm">
                <Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-sm">
                {material.level}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
                {material.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-950/25 px-2.5 py-1 text-[10px] font-medium text-white/85 backdrop-blur-sm">
                <Clock className="h-3 w-3" />
                {material.readingTime} menit
              </span>
              {done && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400 px-2.5 py-1 text-[10px] font-bold text-emerald-950">
                  <CheckCircle2 className="h-3 w-3" />
                  Selesai
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3 pr-11">
            <h3 className="font-display text-lg font-bold leading-snug text-slate-900 transition group-hover:text-slate-950 sm:text-xl">
              {material.title}
            </h3>
          </div>

          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-slate-600">
            {material.summary}
          </p>

          <div className="mt-auto space-y-3 pt-5">
            <div className="rounded-2xl border border-slate-900/6 bg-slate-50/80 px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Inti rumus
                </span>
                <span className={cn("text-[10px] font-semibold", accent.text)}>
                  #{String(index + 1).padStart(2, "0")}
                </span>
              </div>
              <div className="mt-1 overflow-x-auto text-slate-700 thin-scrollbar [&_.katex]:text-[0.92rem]">
                <Formula latex={material.formulaPreview} />
              </div>
            </div>

            {(percent > 0 || quizResult) && (
              <div className="flex items-center gap-3 text-[10px] font-semibold text-slate-500">
                {percent > 0 && (
                  <span className="flex flex-1 items-center gap-2">
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
                      <span
                        className="block h-full rounded-full bg-thermal"
                        style={{ width: `${percent}%` }}
                      />
                    </span>
                    <span className="tabular-nums">{percent}%</span>
                  </span>
                )}
                {quizResult && (
                  <span className="rounded-full bg-emerald-50 px-2 py-1 text-emerald-700">
                    Kuis {quizResult.score}/{quizResult.total}
                  </span>
                )}
              </div>
            )}

            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
              <span>Baca modul</span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-slate-900/8 text-slate-400 transition group-hover:border-slate-900/20 group-hover:bg-slate-900 group-hover:text-white">
                <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>

      <BookmarkButton
        slug={material.slug}
        title={material.title}
        className="absolute right-4 top-[6.75rem] z-10 sm:top-[7.75rem]"
      />
    </article>
  );
}
