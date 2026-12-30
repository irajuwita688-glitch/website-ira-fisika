"use client";

import { motion } from "framer-motion";
import { AlertTriangle, ChevronDown, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  articleContentToText,
  parseCommaList,
  textToArticleContent,
} from "@/components/admin/content-utils";
import type { AdminArticleRow, AdminStatus, ArticleSavePayload } from "@/lib/admin-types";
import {
  ARTICLE_CATEGORIES,
  type ArticleAccent,
  type ArticleBlock,
  type ArticleIcon,
} from "@/lib/articles";
import { cn, slugify } from "@/lib/utils";

const ACCENTS: { value: ArticleAccent; label: string }[] = [
  { value: "cool", label: "Biru dingin" },
  { value: "warm", label: "Oranye panas" },
  { value: "mixed", label: "Campuran" },
];
const ICONS: { value: ArticleIcon; label: string }[] = [
  { value: "sparkles", label: "Kilau (fenomena)" },
  { value: "flask", label: "Lab (eksperimen)" },
  { value: "book", label: "Buku (tips belajar)" },
  { value: "history", label: "Sejarah" },
  { value: "train", label: "Kereta (pemuaian)" },
  { value: "globe", label: "Bumi (lingkungan)" },
];

const INPUT =
  "mt-1 h-10 w-full rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none";
const LABEL = "text-[11px] font-semibold text-slate-700";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ArticleFormModal({
  initial,
  onClose,
  onSave,
}: {
  initial: AdminArticleRow | null;
  onClose: () => void;
  onSave: (payload: ArticleSavePayload) => Promise<string | null>;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [category, setCategory] = useState(initial?.category ?? ARTICLE_CATEGORIES[0]);
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [author, setAuthor] = useState(initial?.author ?? "Ira Juwita");
  const [readingTime, setReadingTime] = useState(String(initial?.readingTime ?? 4));
  const [accent, setAccent] = useState<ArticleAccent>(initial?.accent ?? "cool");
  const [icon, setIcon] = useState<ArticleIcon>(initial?.icon ?? "book");
  const [publishedAt, setPublishedAt] = useState(initial?.publishedAt ?? todayIso());
  const [contentText, setContentText] = useState(
    initial ? articleContentToText(initial.content) : "",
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

    if (cleanTitle.length < 3) {
      setError("Judul artikel minimal 3 karakter.");
      return;
    }
    if (cleanSlug.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(cleanSlug)) {
      setError("Slug minimal 3 karakter dan hanya boleh berisi huruf kecil, angka, dan tanda hubung.");
      return;
    }
    if (excerpt.trim().length < 3) {
      setError("Ringkasan artikel wajib diisi — tampil di kartu Berita dan mesin pencari.");
      return;
    }

    const content: ArticleBlock[] = textToArticleContent(contentText);
    if (content.length === 0) {
      setError("Isi artikel minimal satu paragraf. Gunakan “## Sub-bab” untuk judul bagian dan “- ” untuk daftar.");
      return;
    }

    const timeNumber = Number(readingTime);
    const payload: ArticleSavePayload = {
      id: initial?.dbId ?? null,
      slug: cleanSlug,
      title: cleanTitle,
      excerpt: excerpt.trim(),
      category: category.trim() || ARTICLE_CATEGORIES[0],
      tags: parseCommaList(tags),
      author: author.trim() || "Ira Juwita",
      readingTime: Number.isFinite(timeNumber) && timeNumber > 0 ? Math.round(timeNumber) : 4,
      accent,
      icon,
      content,
      status,
      publishedAt: /^\d{4}-\d{2}-\d{2}$/.test(publishedAt) ? publishedAt : todayIso(),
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
        aria-labelledby="article-form-title"
        className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
      >
        <div className="flex items-start justify-between border-b border-slate-900/6 px-5 py-4">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              {initial ? "Ubah artikel" : "Artikel baru"}
            </p>
            <h2
              id="article-form-title"
              className="mt-0.5 font-display text-lg font-bold text-slate-900"
            >
              {initial ? initial.title : "Tulis artikel fisika"}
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

        <form onSubmit={submit} className="thin-scrollbar flex-1 overflow-y-auto px-5 py-4">
          <div className="space-y-3.5">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="a-title" className={LABEL}>
                  Judul artikel
                </label>
                <input
                  id="a-title"
                  value={title}
                  onChange={(event) => {
                    setTitle(event.target.value);
                    if (!slugTouched) setSlug(slugify(event.target.value));
                  }}
                  placeholder="Contoh: Mengapa langit senja berwarna jingga?"
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="a-slug" className={LABEL}>
                  Slug URL
                </label>
                <div className="mt-1 flex items-center overflow-hidden rounded-xl border border-slate-900/10 bg-slate-50/70 focus-within:border-blue-400/60 focus-within:bg-white">
                  <span className="pl-3 text-[10px] text-slate-400">/berita/</span>
                  <input
                    id="a-slug"
                    value={slug}
                    onChange={(event) => {
                      setSlug(slugify(event.target.value));
                      setSlugTouched(true);
                    }}
                    placeholder="langit-senja-jingga"
                    className="h-10 min-w-0 flex-1 bg-transparent px-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="a-excerpt" className={LABEL}>
                Ringkasan (tampil di kartu Berita)
              </label>
              <textarea
                id="a-excerpt"
                value={excerpt}
                onChange={(event) => setExcerpt(event.target.value)}
                rows={2}
                placeholder="Satu atau dua kalimat yang membuat pembaca ingin membaca."
                className="mt-1 w-full resize-none rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-3">
              <div>
                <label htmlFor="a-category" className={LABEL}>
                  Kategori
                </label>
                <input
                  id="a-category"
                  list="article-categories"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                  className={INPUT}
                />
                <datalist id="article-categories">
                  {ARTICLE_CATEGORIES.map((item) => (
                    <option key={item} value={item} />
                  ))}
                </datalist>
              </div>
              <div>
                <label htmlFor="a-tags" className={LABEL}>
                  Tag (pisahkan koma)
                </label>
                <input
                  id="a-tags"
                  value={tags}
                  onChange={(event) => setTags(event.target.value)}
                  placeholder="radiasi, warna"
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="a-author" className={LABEL}>
                  Penulis
                </label>
                <input
                  id="a-author"
                  value={author}
                  onChange={(event) => setAuthor(event.target.value)}
                  className={INPUT}
                />
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-4">
              <div>
                <label htmlFor="a-date" className={LABEL}>
                  Tanggal terbit
                </label>
                <input
                  id="a-date"
                  type="date"
                  value={publishedAt}
                  onChange={(event) => setPublishedAt(event.target.value)}
                  className={cn(INPUT, "text-xs")}
                />
              </div>
              <div>
                <label htmlFor="a-reading" className={LABEL}>
                  Estimasi baca (menit)
                </label>
                <input
                  id="a-reading"
                  type="number"
                  min={1}
                  max={60}
                  value={readingTime}
                  onChange={(event) => setReadingTime(event.target.value)}
                  className={INPUT}
                />
              </div>
              <div>
                <label htmlFor="a-accent" className={LABEL}>
                  Warna sampul
                </label>
                <div className="relative">
                  <select
                    id="a-accent"
                    value={accent}
                    onChange={(event) => setAccent(event.target.value as ArticleAccent)}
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
                <label htmlFor="a-icon" className={LABEL}>
                  Ikon
                </label>
                <div className="relative">
                  <select
                    id="a-icon"
                    value={icon}
                    onChange={(event) => setIcon(event.target.value as ArticleIcon)}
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

            <div>
              <label htmlFor="a-content" className={LABEL}>
                Isi artikel
              </label>
              <textarea
                id="a-content"
                value={contentText}
                onChange={(event) => setContentText(event.target.value)}
                rows={10}
                placeholder={
                  "Tulis pembuka artikel di sini.\n\n## Sub-bab pertama\nParagraf penjelasan...\n\n- poin pertama\n- poin kedua\n\n## Sub-bab kedua\nParagraf penutup..."
                }
                className="thin-scrollbar mt-1 w-full resize-y rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
              <p className="mt-1.5 text-[10.5px] leading-relaxed text-slate-400">
                Format: <code>## Sub-bab</code> untuk judul bagian,{" "}
                <code>- poin</code> untuk daftar, baris kosong sebagai pemisah
                paragraf. Estimasi waktu baca otomatis dihitung ulang oleh sistem
                bila nilainya tidak diisi.
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-slate-900/8 bg-white px-3.5 py-2.5">
              <div>
                <p className="text-[11px] font-semibold text-slate-700">Publikasikan</p>
                <p className="text-[10px] text-slate-400">
                  Terbit langsung tampil di halaman Berita; draf hanya terlihat di admin.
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
                      status === option ? "bg-white text-slate-900 shadow-sm" : "text-slate-500",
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
              {saving ? "Menyimpan…" : initial ? "Simpan perubahan" : "Simpan artikel"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
