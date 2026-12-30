"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BookmarkButton } from "@/components/bookmark-button";
import { useLearning } from "@/components/learning-provider";
import { useProfessor } from "@/components/professor/professor-provider";
import { cn } from "@/lib/utils";

/**
 * Bilah tipis di bawah header yang menunjukkan posisi bacaan saat ini.
 * Progres dihitung dari elemen #materi-awal sampai #materi-selesai lalu
 * disimpan (nilai tertinggi) lewat LearningProvider.
 */
export function ReadingProgressBar({ slug }: { slug: string }) {
  const { ready, setReading } = useLearning();
  const [percent, setPercent] = useState(0);
  const lastSaved = useRef(0);

  useEffect(() => {
    if (!ready) return;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const start = document.getElementById("materi-awal");
      const end = document.getElementById("materi-selesai");
      if (!start || !end) return;

      const startY = start.getBoundingClientRect().top + window.scrollY - 110;
      const endY =
        end.getBoundingClientRect().top +
        window.scrollY -
        window.innerHeight +
        140;
      const span = Math.max(1, endY - startY);
      const next = Math.max(
        0,
        Math.min(100, Math.round(((window.scrollY - startY) / span) * 100)),
      );
      setPercent(next);
      if (next - lastSaved.current >= 2) {
        lastSaved.current = next;
        setReading(slug, next);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    lastSaved.current = 0;
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ready, setReading, slug]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed left-0 right-0 top-[72px] z-40 h-1"
    >
      <div
        className="h-full origin-left bg-thermal transition-[width] duration-150 ease-out"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** Kartu aksi di akhir materi: bookmark dan tandai selesai. */
export function MaterialActions({
  slug,
  title,
}: {
  slug: string;
  title: string;
}) {
  const { ready, isCompleted, toggleBookmark, markCompleted } = useLearning();
  const { praise } = useProfessor();
  const done = ready && isCompleted(slug);

  const handleToggle = () => {
    if (!ready) return;
    if (!done) {
      markCompleted(slug, true);
      praise(
        `Hebat! Kamu selesai membaca “${title}”. Lanjut ke kuis atau modul berikutnya, ya!`,
      );
    } else {
      markCompleted(slug, false);
    }
  };

  return (
    <div className="mt-8 flex flex-col gap-4 rounded-[24px] border border-slate-900/8 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="min-w-0">
        <p className="font-display text-base font-bold text-slate-900">
          {done ? "Modul ini sudah selesai dibaca" : "Sudah sampai di akhir modul?"}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-500">
          {done
            ? "Progres tersimpan di perangkat ini. Kerjakan kuis di bawah untuk menguji pemahamanmu."
            : "Tandai selesai agar progresmu tercatat di halaman Materi dan kamu bisa lanjut ke kuis."}
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2">
        <BookmarkButton slug={slug} title={title} variant="full" />
        <button
          type="button"
          onClick={handleToggle}
          disabled={!ready}
          aria-pressed={done}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition disabled:opacity-60",
            done
              ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:border-emerald-400"
              : "border-slate-900 bg-slate-900 text-white hover:bg-slate-800",
          )}
        >
          {done ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Check className="h-4 w-4" strokeWidth={3} />
          )}
          {done ? "Selesai dibaca" : "Tandai selesai"}
        </button>
      </div>
    </div>
  );
}

/** Ringkasan progres bacaan & kuis untuk sidebar halaman materi. */
export function ReadingStatus({ slug }: { slug: string }) {
  const { ready, reading, isCompleted, quiz } = useLearning();
  const percent = ready ? (reading[slug] ?? 0) : 0;
  const done = ready && isCompleted(slug);
  const best = ready ? quiz[slug] : undefined;

  return (
    <div className="rounded-[24px] border border-slate-900/8 bg-white p-5">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        Progres belajarmu
      </p>
      <div className="mt-3 flex items-center justify-between text-xs font-semibold text-slate-700">
        <span>Progres bacaan</span>
        <span className="tabular-nums">{percent}%</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-thermal transition-[width] duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] font-semibold">
        {done ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700">
            <CheckCircle2 className="h-3 w-3" />
            Selesai dibaca
          </span>
        ) : (
          <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-500">
            Belum ditandai selesai
          </span>
        )}
        {best && (
          <span className="rounded-full bg-violet-50 px-2.5 py-1 text-violet-700">
            Kuis terbaik {best.score}/{best.total}
          </span>
        )}
      </div>
      <p className="mt-3 text-[11px] leading-relaxed text-slate-500">
        Progres, bookmark, dan skor kuis tersimpan otomatis di perangkat ini.
      </p>
    </div>
  );
}
