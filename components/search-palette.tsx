"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Compass,
  CornerDownLeft,
  FlaskConical,
  Newspaper,
  Search,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type SearchItemType = "materi" | "lab" | "artikel" | "halaman";

export type SearchItem = {
  type: SearchItemType;
  title: string;
  subtitle?: string;
  href: string;
  keywords?: string;
};

const TYPE_META: Record<
  SearchItemType,
  { label: string; icon: typeof BookOpen; tone: string }
> = {
  materi: { label: "Materi", icon: BookOpen, tone: "bg-blue-50 text-blue-600" },
  lab: {
    label: "Lab simulasi",
    icon: FlaskConical,
    tone: "bg-orange-50 text-orange-600",
  },
  artikel: {
    label: "Artikel",
    icon: Newspaper,
    tone: "bg-violet-50 text-violet-600",
  },
  halaman: { label: "Halaman", icon: Compass, tone: "bg-slate-100 text-slate-600" },
};

const TYPE_ORDER: SearchItemType[] = ["materi", "lab", "artikel", "halaman"];

const EMPTY_LIMITS: Record<SearchItemType, number> = {
  materi: 6,
  lab: 6,
  artikel: 3,
  halaman: 5,
};

const QUERY_LIMITS: Record<SearchItemType, number> = {
  materi: 8,
  lab: 8,
  artikel: 6,
  halaman: 5,
};

/**
 * Palet pencarian global. Dibuka lewat tombol cari di header, Ctrl/Cmd+K,
 * atau event window "ira:open-search".
 */
export function SearchPalette({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOpen = () => {
      setQuery("");
      setActive(0);
      setOpen(true);
    };
    window.addEventListener("ira:open-search", onOpen);
    return () => window.removeEventListener("ira:open-search", onOpen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      document.documentElement.style.overflow = previousOverflow;
    };
  }, [open]);

  const { groups, flat } = useMemo(() => {
    const tokens = query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const matched = items.filter((item) => {
      if (tokens.length === 0) return true;
      const haystack =
        `${item.title} ${item.subtitle ?? ""} ${item.keywords ?? ""} ${TYPE_META[item.type].label}`.toLowerCase();
      return tokens.every((token) => haystack.includes(token));
    });

    const limits = tokens.length === 0 ? EMPTY_LIMITS : QUERY_LIMITS;
    const nextGroups: { type: SearchItemType; items: SearchItem[] }[] = [];
    const nextFlat: SearchItem[] = [];
    for (const type of TYPE_ORDER) {
      const list = matched
        .filter((item) => item.type === type)
        .slice(0, limits[type]);
      if (list.length > 0) {
        nextGroups.push({ type, items: list });
        nextFlat.push(...list);
      }
    }
    return { groups: nextGroups, flat: nextFlat };
  }, [items, query]);

  const safeActive = flat.length === 0 ? -1 : Math.min(active, flat.length - 1);

  useEffect(() => {
    if (safeActive < 0 || !open) return;
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${safeActive}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [safeActive, open]);

  const close = () => setOpen(false);

  const go = (item: SearchItem) => {
    setOpen(false);
    router.push(item.href);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (flat.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((safeActive + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((safeActive - 1 + flat.length) % flat.length);
    } else if (event.key === "Home") {
      event.preventDefault();
      setActive(0);
    } else if (event.key === "End") {
      event.preventDefault();
      setActive(flat.length - 1);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const item = flat[safeActive];
      if (item) go(item);
    }
  };

  let runningIndex = -1;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="search-palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-slate-950/50 px-4 pb-8 pt-[10vh] backdrop-blur-sm sm:pt-[13vh]"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Pencarian global"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            onKeyDown={onKeyDown}
            className="w-full max-w-xl overflow-hidden rounded-[26px] border border-slate-900/8 bg-white shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-slate-900/8 px-4 sm:px-5">
              <Search className="h-5 w-5 shrink-0 text-slate-400" />
              <input
                ref={inputRef}
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="search-results"
                aria-autocomplete="list"
                aria-activedescendant={
                  safeActive >= 0 ? `search-option-${safeActive}` : undefined
                }
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setActive(0);
                }}
                placeholder="Cari materi, lab, artikel, atau halaman..."
                className="h-14 min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400 sm:text-[15px]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setActive(0);
                    inputRef.current?.focus();
                  }}
                  aria-label="Hapus pencarian"
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={close}
                aria-label="Tutup pencarian"
                className="hidden shrink-0 rounded-md border border-slate-900/10 bg-slate-50 px-2 py-1 text-[10px] font-semibold text-slate-500 transition hover:text-slate-800 sm:inline-flex"
              >
                Esc
              </button>
            </div>

            <div
              ref={listRef}
              id="search-results"
              role="listbox"
              aria-label="Hasil pencarian"
              className="thin-scrollbar max-h-[min(58vh,440px)] overflow-y-auto p-2.5"
            >
              {flat.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-400">
                    <Search className="h-5 w-5" />
                  </span>
                  <p className="mt-3 font-display text-base font-bold text-slate-900">
                    Tidak ada hasil untuk “{query.trim()}”
                  </p>
                  <p className="mx-auto mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                    Coba kata lain seperti “asas black”, “pemuaian”,
                    “konversi”, atau “konduksi”.
                  </p>
                </div>
              ) : (
                groups.map((group) => {
                  const meta = TYPE_META[group.type];
                  const Icon = meta.icon;
                  return (
                    <div key={group.type} className="mb-1 last:mb-0">
                      <p className="px-3 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
                        {meta.label}
                      </p>
                      {group.items.map((item) => {
                        runningIndex += 1;
                        const index = runningIndex;
                        const selected = index === safeActive;
                        return (
                          <button
                            key={`${item.type}:${item.href}`}
                            id={`search-option-${index}`}
                            data-index={index}
                            type="button"
                            role="option"
                            aria-selected={selected}
                            onMouseEnter={() => setActive(index)}
                            onClick={() => go(item)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors",
                              selected
                                ? "bg-[#0f172a] text-white dark:bg-[#243352] dark:text-white"
                                : "text-slate-700 hover:bg-slate-50",
                            )}
                          >
                            <span
                              className={cn(
                                "grid h-9 w-9 shrink-0 place-items-center rounded-xl",
                                selected
                                  ? "bg-white/15 text-white"
                                  : meta.tone,
                              )}
                            >
                              <Icon className="h-4 w-4" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-semibold">
                                {item.title}
                              </span>
                              {item.subtitle && (
                                <span
                                  className={cn(
                                    "mt-0.5 block truncate text-[11px]",
                                    selected
                                      ? "text-white/65"
                                      : "text-slate-500",
                                  )}
                                >
                                  {item.subtitle}
                                </span>
                              )}
                            </span>
                            {selected && (
                              <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-white/60" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between gap-3 border-t border-slate-900/8 bg-slate-50/70 px-4 py-2.5 text-[10px] text-slate-500 sm:px-5">
              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-slate-900/10 bg-white px-1.5 py-0.5 font-semibold">
                    ↑
                  </kbd>
                  <kbd className="rounded border border-slate-900/10 bg-white px-1.5 py-0.5 font-semibold">
                    ↓
                  </kbd>
                  pilih
                </span>
                <span className="inline-flex items-center gap-1">
                  <kbd className="rounded border border-slate-900/10 bg-white px-1.5 py-0.5 font-semibold">
                    ↵
                  </kbd>
                  buka
                </span>
                <span className="hidden items-center gap-1 sm:inline-flex">
                  <kbd className="rounded border border-slate-900/10 bg-white px-1.5 py-0.5 font-semibold">
                    Esc
                  </kbd>
                  tutup
                </span>
              </span>
              <span className="shrink-0 font-medium text-slate-400">
                {flat.length} hasil
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
