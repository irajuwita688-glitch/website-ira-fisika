"use client";

import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";
import { useLearning } from "@/components/learning-provider";
import { cn } from "@/lib/utils";

/**
 * Tombol simpan/buka bookmark materi.
 * - variant "chip": tombol bulat kecil di atas cover kartu materi.
 * - variant "full": tombol berlabel untuk halaman detail materi.
 */
export function BookmarkButton({
  slug,
  title,
  variant = "chip",
  className,
}: {
  slug: string;
  title?: string;
  variant?: "chip" | "full";
  className?: string;
}) {
  const { ready, isBookmarked, toggleBookmark } = useLearning();
  const [toast, setToast] = useState<string | null>(null);
  const saved = ready && isBookmarked(slug);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const handleClick = () => {
    const added = toggleBookmark(slug);
    setToast(added ? "Disimpan ke bookmark" : "Bookmark dihapus");
  };

  if (variant === "full") {
    return (
      <span className={cn("relative inline-flex", className)}>
        <button
          type="button"
          onClick={handleClick}
          aria-pressed={saved}
          aria-label={saved ? "Hapus bookmark materi" : "Simpan materi ke bookmark"}
          className={cn(
            "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition",
            saved
              ? "border-amber-300 bg-amber-50 text-amber-800"
              : "border-slate-900/10 bg-white/80 text-slate-700 backdrop-blur hover:border-amber-300 hover:text-amber-800",
          )}
        >
          <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
          {saved ? "Tersimpan di bookmark" : "Simpan materi"}
        </button>
        {toast && (
          <span
            role="status"
            className="pointer-events-none absolute -top-9 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900 px-3 py-1 text-[10px] font-semibold text-white shadow-lg"
          >
            {toast}
          </span>
        )}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggleBookmark(slug);
      }}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Hapus bookmark ${title ?? "materi"}`
          : `Simpan ${title ?? "materi"} ke bookmark`
      }
      title={saved ? "Tersimpan di bookmark" : "Simpan ke bookmark"}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-full border border-white/30 bg-slate-950/30 text-white backdrop-blur transition hover:bg-slate-950/50",
        saved && "border-amber-200/60 bg-amber-400 text-slate-900 hover:bg-amber-300",
        className,
      )}
    >
      <Bookmark className={cn("h-4 w-4", saved && "fill-current")} />
    </button>
  );
}
