"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ChevronDown, Info, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  materialContentToText,
  textToMaterialContent,
} from "@/components/admin/content-utils";
import type {
  AdminMaterialRow,
  AdminStatus,
  MaterialAccent,
  MaterialLevel,
  MaterialSavePayload,
} from "@/lib/admin-types";
import type { ContentBlock, MaterialIcon } from "@/lib/materials";
import { cn, slugify } from "@/lib/utils";

const LEVELS: MaterialLevel[] = ["Pemula", "Menengah", "Lanjutan"];
const ACCENTS: { value: MaterialAccent; label: string }[] = [
  { value: "cool", label: "Biru dingin" },
  { value: "warm", label: "Oranye panas" },
  { value: "mixed", label: "Campuran" },
];
const ICONS: { value: MaterialIcon; label: string }[] = [
  { value: "thermometer", label: "Termometer" },
  { value: "gauge", label: "Skala / pengukur" },
  { value: "flame", label: "Api (kalor)" },
  { value: "scale", label: "Neraca (Asas Black)" },
  { value: "waves", label: "Gelombang (perpindahan)" },
  { value: "expand", label: "Pemuaian" },
];

const INPUT =
  "mt-1 h-10 w-full rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none";
const LABEL = "text-[11px] font-semibold text-slate-700";

export function MaterialFormModal({
  initial,
  categories,
  onClose,
  onSave,
}: {
  initial: AdminMaterialRow | null;
  categories: string[];
  onClose: () => void;
  onSave: (payload: MaterialSavePayload) => Promise<string | null>;
}) {
  const builtIn = initial?.builtIn ?? false;
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [category, setCategory] = useState(initial?.category ?? categories[0] ?? "Konsep Dasar");
  const [level, setLevel] = useState<MaterialLevel>(initial?.level ?? "Pemula");
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [readingTime, setReadingTime] = useState(String(initial?.readingTime ?? 6));
  const [accent, setAccent] = useState<MaterialAccent>(initial?.accent ?? "cool");
  const [icon, setIcon] = useState<MaterialIcon>(initial?.icon ?? "thermometer");
  const [contentText, setContentText] = useState(
    initial && !initial.builtIn ? materialContentToText(initial.content) : "",
  );
  const [status, setStatus] = useState<AdminStatus>(initial?.status ?? "Draf");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, saving]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    setError(null);

    const cleanTitle = title.trim();
    const cleanSlug = slug.trim();
    const cleanSummary = summary.trim() || "Ringkasan materi belum diisi.";

    if (cleanTitle.length < 3) {
      setError("Judul materi minimal 3 karakter.");
      return;
    }
    if (cleanSlug.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      setError("Slug minimal 3 karakter dan hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
      return;
    }

    let content: ContentBlock[];
    if (builtIn) {
      // Isi lengkap modul bawaan (rumus, tabel, contoh) tidak diubah dari form ini.
      content = initial?.content ?? [];
    } else {
      content = textToMaterialContent(contentText);
      if (content.length === 0) {
        setError("Isi materi minimal satu paragraf. Gunakan “## Judul” untuk sub-bab dan “- ” untuk daftar.");
        return;
      }
    }

    const timeNumber = Number(readingTime);
    const payload: MaterialSavePayload = {
      id: initial?.dbId ?? null,
      slug: cleanSlug,
      title: cleanTitle,
      category: category.trim() || "Kalor",
      summary: cleanSummary,
      status,
      level,
      readingTime: Number.isFinite(timeNumber) && timeNumber > 0 ? Math.round(timeNumber) : 6,
      accent,
      icon,
      tags: initial?.tags ?? [],
      objectives: initial?.objectives ?? [],
      formulaPreview: initial?.formulaPreview ?? "",
      simulation: initial?.simulation ?? null,
      content,
    };

    setSaving(true);
    const message = await onSave(payload);
    if (message) {
      setError(message);
      setSaving(false);
      return;
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => !saving && onClose()}
        className="absolute inset-0 bg-slate-950/45 backdrop-blur-sm"
      />
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="material-form-title"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between border-b border-slate-900/6 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {initial ? "Ubah materi" : "Materi baru"}
            </p>
            <h2
              id="material-form-title"
              className="mt-0.5 font-display text-lg font-bold text-slate-900"
            >
              {initial ? initial.title : "Tulis modul baru"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Tutup"
            className="grid h-8 w-8 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={submit}
          className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4"
        >
          <div className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="f-title" className={LABEL}>
                  Judul materi
                </label>
                <input
                  id="f-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (!slugTouched) setSlug(slugify(event.target.value));
                  }}
                  placeholder="Contoh: Pengenalan Asas Black"
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="f-slug" className={LABEL}>
                  Slug URL
                </label>
                <div className="mt-1 flex items-center overflow-hidden rounded-xl border border-slate-900/10 bg-slate-50/70 focus-within:border-blue-400/60 focus-within:bg-white">
                  <span className="pl-3 text-[10px] text-slate-400">/materi/</span>
                  <input
                    id="f-slug"
                    value={slug}
                    onChange={(event) => {
                      setSlug(slugify(event.target.value));
                      setSlugTouched(true);
                    }}
                    placeholder="asas-black"
                    className="h-10 min-w-0 flex-1 bg-transparent px-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="f-category" className={LABEL}>
                  Kategori
                </label>
                <input
                  id="f-category"
                  list="material-categories"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  placeholder="Konsep Dasar"
                  className={INPUT}
                />
                <datalist id="material-categories">
                  {categories.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="f-level" className={LABEL}>
                  Tingkat
                </label>
                <div className="relative">
                  <select
                    id="f-level"
                    value={level}
                    onChange={(event) => setLevel(event.target.value as MaterialLevel)}
                    className={cn(INPUT, "appearance-none pr-8 text-xs")}
                  >
                    {LEVELS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <div>
                <label htmlFor="f-reading" className={LABEL}>
                  Estimasi baca (menit)
                </label>
                <input
                  id="f-reading"
                  type="number"
                  min={1}
                  max={60}
                  value={readingTime}
                  onChange={(event) => setReadingTime(event.target.value)}
                  className={INPUT}
                />
              </div>
            </div>

            <div>
              <label htmlFor="f-summary" className={LABEL}>
                Ringkasan singkat
              </label>
              <textarea
                id="f-summary"
                value={summary}
                onChange={(event) => setSummary(event.target.value)}
                rows={2}
                placeholder="Satu atau dua kalimat yang muncul di kartu materi."
                className="mt-1 w-full resize-none rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="f-accent" className={LABEL}>
                  Warna sampul
                </label>
                <div className="relative">
                  <select
                    id="f-accent"
                    value={accent}
                    onChange={(event) => setAccent(event.target.value as MaterialAccent)}
                    className={cn(INPUT, "appearance-none pr-8 text-xs")}
                  >
                    {ACCENTS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
              <div>
                <label htmlFor="f-icon" className={LABEL}>
                  Ikon modul
                </label>
                <div className="relative">
                  <select
                    id="f-icon"
                    value={icon}
                    onChange={(event) => setIcon(event.target.value as MaterialIcon)}
                    className={cn(INPUT, "appearance-none pr-8 text-xs")}
                  >
                    {ICONS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            {builtIn ? (
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/70 bg-blue-50/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-blue-900">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>
                  <strong>Modul bawaan.</strong> Isi lengkap (rumus, tabel, contoh
                  soal, gambar) tetap memakai versi asli di kode. Form ini mengubah
                  judul, slug, kategori, ringkasan, tingkat, warna, ikon, estimasi
                  baca, dan status terbit. Menyimpan akan membuat salinan modul di
                  Supabase.
                </span>
              </div>
            ) : (
              <div>
                <label htmlFor="f-content" className={LABEL}>
                  Isi materi
                </label>
                <textarea
                  id="f-content"
                  value={contentText}
                  onChange={(event) => setContentText(event.target.value)}
                  rows={9}
                  placeholder={
                    "Tulis isi materi di sini.\n\n## Judul sub-bab\nParagraf penjelasan...\n\n- poin pertama\n- poin kedua"
                  }
                  className="thin-scrollbar mt-1 w-full resize-y rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
                />
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
                  Format sederhana: <code>## Judul</code> untuk sub-bab,{" "}
                  <code>- poin</code> untuk daftar, baris kosong sebagai pemisah
                  paragraf. Rumus KaTeX dan tabel lanjutan bisa ditambahkan lewat
                  berkas <code>lib/materials.ts</code>.
                </p>
              </div>
            )}

            <div className="flex items-center justify-between rounded-xl border border-slate-900/8 bg-white px-3.5 py-2.5">
              <div>
                <p className="text-[11px] font-semibold text-slate-700">Publikasikan</p>
                <p className="text-[10px] text-slate-400">
                  Terbitkan langsung atau simpan sebagai draf.
                </p>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-0.5">
                {(["Draf", "Terbit"] as AdminStatus[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatus(option)}
                    aria-pressed={status === option}
                    className={cn(
                      "rounded-md px-2.5 py-1.5 text-[10px] font-semibold transition",
                      status === option
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-500",
                    )}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600"
              >
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="flex-1 rounded-xl border border-slate-900/10 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-900/25 disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex flex-[1.4] items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-70"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {saving
                ? "Menyimpan…"
                : initial
                  ? "Simpan perubahan"
                  : "Simpan materi"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
