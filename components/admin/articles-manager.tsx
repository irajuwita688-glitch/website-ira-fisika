"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ExternalLink,
  Info,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArticleFormModal } from "@/components/admin/article-form-modal";
import type { AdminArticleRow, ArticleSavePayload } from "@/lib/admin-types";
import { ARTICLE_CATEGORIES, formatArticleDate } from "@/lib/articles";
import { cn } from "@/lib/utils";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export function ArticlesManager({
  initialRows,
  supabaseReady,
  onToast,
  onRefresh,
}: {
  initialRows: AdminArticleRow[];
  supabaseReady: boolean;
  onToast: (message: string) => void;
  onRefresh: () => void;
}) {
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [showBanner, setShowBanner] = useState(true);
  const [editing, setEditing] = useState<AdminArticleRow | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setRows(initialRows);
  }, [initialRows]);

  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set([
          "Semua",
          ...ARTICLE_CATEGORIES,
          ...rows.map((row) => row.category),
        ]),
      ),
    [rows],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchQuery =
        needle.length === 0 ||
        `${row.title} ${row.slug} ${row.category} ${row.tags.join(" ")}`
          .toLowerCase()
          .includes(needle);
      const matchCategory = category === "Semua" || row.category === category;
      return matchQuery && matchCategory;
    });
  }, [rows, query, category]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (row: AdminArticleRow) => {
    setEditing(row);
    setFormOpen(true);
  };

  const handleSave = async (payload: ArticleSavePayload): Promise<string | null> => {
    const editingRow = editing;
    const duplicate = rows.some(
      (row) => row.slug === payload.slug && row.id !== editingRow?.id,
    );
    if (duplicate) {
      return "Slug sudah dipakai artikel lain. Ubah sedikit slug-nya.";
    }

    let savedId: string | null = null;

    if (supabaseReady) {
      try {
        const response = await fetch("/api/admin/articles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await response.json().catch(() => ({}))) as {
          id?: string;
          error?: string;
        };
        if (!response.ok) {
          return data.error ?? "Gagal menyimpan artikel. Coba lagi.";
        }
        savedId = typeof data.id === "string" ? data.id : null;
      } catch {
        return "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
      }
    }

    const nextRow: AdminArticleRow = {
      id: savedId ?? editingRow?.id ?? `lokal:${payload.slug}`,
      dbId: savedId,
      slug: payload.slug,
      title: payload.title,
      excerpt: payload.excerpt,
      category: payload.category,
      tags: payload.tags,
      author: payload.author,
      readingTime: payload.readingTime,
      accent: payload.accent,
      icon: payload.icon,
      content: payload.content,
      status: payload.status,
      publishedAt: payload.publishedAt || todayIso(),
      builtIn: editingRow?.builtIn ?? false,
    };

    if (editingRow) {
      setRows((previous) =>
        previous.map((row) => (row.id === editingRow.id ? nextRow : row)),
      );
      onToast(
        supabaseReady
          ? `Artikel “${payload.title}” disimpan ke Supabase.`
          : `Artikel “${payload.title}” diperbarui (pratinjau).`,
      );
    } else {
      setRows((previous) => [nextRow, ...previous]);
      onToast(
        supabaseReady
          ? `Artikel “${payload.title}” ditambahkan sebagai ${payload.status.toLowerCase()}.`
          : `Artikel “${payload.title}” ditambahkan (pratinjau).`,
      );
    }

    if (supabaseReady) onRefresh();
    return null;
  };

  const handleDelete = async (row: AdminArticleRow) => {
    if (busyId) return;

    if (!supabaseReady) {
      setRows((previous) => previous.filter((item) => item.id !== row.id));
      onToast(
        row.builtIn
          ? `“${row.title}” disembunyikan dari daftar pratinjau. Artikel contoh tetap ada di situs publik.`
          : `Artikel “${row.title}” dihapus dari daftar pratinjau.`,
      );
      return;
    }

    if (!row.dbId) {
      onToast(
        row.builtIn
          ? "Artikel contoh bawaan tidak bisa dihapus dari kode. Terbitkan artikel pengganti dengan slug yang sama untuk menimpanya."
          : "Artikel ini belum tersimpan di Supabase.",
      );
      return;
    }

    const confirmed = window.confirm(
      row.builtIn
        ? `Hapus salinan Supabase untuk “${row.title}”? Artikel contoh dengan slug yang sama akan muncul lagi di halaman Berita.`
        : `Hapus artikel “${row.title}” dari Supabase? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBusyId(row.id);
    try {
      const response = await fetch(
        `/api/admin/articles?id=${encodeURIComponent(row.dbId)}`,
        { method: "DELETE" },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        onToast(data.error ?? "Gagal menghapus artikel.");
        return;
      }
      setRows((previous) => previous.filter((item) => item.id !== row.id));
      onToast(
        row.builtIn
          ? `Salinan “${row.title}” dihapus. Artikel contoh kembali tampil.`
          : `Artikel “${row.title}” dihapus dari Supabase.`,
      );
      onRefresh();
    } catch {
      onToast("Tidak dapat terhubung ke server. Coba lagi.");
    } finally {
      setBusyId(null);
    }
  };

  const publishedCount = rows.filter((row) => row.status === "Terbit").length;
  const draftCount = rows.length - publishedCount;
  const placeholderCount = rows.filter((row) => row.builtIn && !row.dbId).length;

  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Artikel baru
        </button>
      </div>

      <AnimatePresence>
        {showBanner && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                "mt-4 flex items-start gap-3 rounded-2xl border px-4 py-3.5",
                supabaseReady
                  ? "border-emerald-200/80 bg-emerald-50/80"
                  : "border-amber-200/80 bg-amber-50/80",
              )}
            >
              <Info
                className={cn(
                  "mt-0.5 h-4 w-4 shrink-0",
                  supabaseReady ? "text-emerald-600" : "text-amber-600",
                )}
              />
              <p
                className={cn(
                  "text-xs leading-relaxed",
                  supabaseReady ? "text-emerald-900" : "text-amber-900",
                )}
              >
                {supabaseReady ? (
                  <>
                    <strong className="font-semibold">Supabase aktif.</strong> Artikel
                    bertanda <span className="rounded bg-white/70 px-1 font-semibold">Contoh</span>{" "}
                    adalah artikel bawaan di kode. Menyimpan perubahan pada artikel
                    contoh akan membuat salinan di Supabase yang menggantikannya di
                    halaman Berita. Artikel berstatus <strong>Draf</strong> hanya
                    terlihat di admin.
                  </>
                ) : (
                  <>
                    <strong className="font-semibold">Mode pratinjau frontend.</strong>{" "}
                    Artikel contoh berasal dari <code className="rounded bg-white/60 px-1">lib/articles.ts</code>.
                    Perubahan di sini hanya tersimpan sementara di halaman ini (hilang
                    saat dimuat ulang atau berpindah tab) sampai Supabase dihubungkan
                    dan <code className="rounded bg-white/60 px-1">supabase/schema.sql</code>{" "}
                    dijalankan.
                  </>
                )}
              </p>
              <button
                type="button"
                onClick={() => setShowBanner(false)}
                aria-label="Tutup pemberitahuan"
                className={cn(
                  "ml-auto grid h-6 w-6 shrink-0 place-items-center rounded-lg transition",
                  supabaseReady
                    ? "text-emerald-600/70 hover:bg-emerald-100 hover:text-emerald-800"
                    : "text-amber-600/70 hover:bg-amber-100 hover:text-amber-800",
                )}
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[
          { label: "Total artikel", value: rows.length, hint: "di kelola admin" },
          { label: "Sudah terbit", value: publishedCount, hint: "tampil di Berita" },
          { label: "Draf", value: draftCount, hint: "hanya di admin" },
          { label: "Artikel contoh", value: placeholderCount, hint: "bawaan yang belum diganti" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm"
          >
            <div className="flex items-start justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                {stat.label}
              </p>
              <span className="h-1.5 w-1.5 rounded-full bg-thermal" />
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-slate-900">
              {stat.value}
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">{stat.hint}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/8 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-900/6 p-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari judul, slug, atau tag…"
              aria-label="Cari artikel"
              className="h-10 w-full rounded-xl border border-slate-900/8 bg-slate-50/70 pl-10 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter kategori artikel"
              className="h-10 rounded-xl border border-slate-900/8 bg-white px-3 text-xs font-medium text-slate-600 focus:outline-none"
            >
              {categoryOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "Semua" ? "Semua kategori" : item}
                </option>
              ))}
            </select>
            <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 sm:block">
              {filtered.length} dari {rows.length}
            </span>
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[760px] text-left">
            <thead>
              <tr className="border-b border-slate-900/6 bg-slate-50/60">
                {["Judul", "Kategori", "Status", "Tanggal terbit", ""].map(
                  (header, index) => (
                    <th
                      key={index}
                      scope="col"
                      className={cn(
                        "px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400",
                        index === 4 && "text-right",
                      )}
                    >
                      {header}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence initial={false}>
                {filtered.map((row) => (
                  <motion.tr
                    key={row.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="border-b border-slate-900/5 last:border-0 hover:bg-slate-50/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[9px] font-bold text-slate-500">
                          ART
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-slate-900">
                            {row.title}
                            {row.builtIn ? (
                              <span className="shrink-0 rounded-full bg-violet-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-violet-600">
                                {row.dbId ? "Contoh · disalin" : "Contoh"}
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-slate-400">
                            /berita/{row.slug}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-medium text-slate-600">
                        {row.category}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold",
                          row.status === "Terbit"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700",
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            row.status === "Terbit" ? "bg-emerald-500" : "bg-amber-500",
                          )}
                        />
                        {row.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[11px] text-slate-500">
                      {formatArticleDate(row.publishedAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {row.status === "Terbit" && (
                          <Link
                            href={`/berita/${row.slug}`}
                            target="_blank"
                            aria-label={`Buka artikel ${row.title}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(row)}
                          aria-label={`Ubah ${row.title}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(row)}
                          disabled={busyId === row.id}
                          aria-label={`Hapus ${row.title}`}
                          className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-slate-900/5 md:hidden">
          {filtered.map((row) => (
            <div key={row.id} className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">{row.title}</p>
                  <p className="mt-0.5 truncate text-[10px] text-slate-400">
                    /berita/{row.slug}
                    {row.builtIn ? " · contoh" : ""}
                  </p>
                </div>
                <span
                  className={cn(
                    "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    row.status === "Terbit"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700",
                  )}
                >
                  {row.status}
                </span>
              </div>
              <div className="mt-2.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
                    {row.category}
                  </span>
                  <span>{formatArticleDate(row.publishedAt)}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(row)}
                    aria-label={`Ubah ${row.title}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(row)}
                    disabled={busyId === row.id}
                    aria-label={`Hapus ${row.title}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500 disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center">
            <p className="text-sm font-semibold text-slate-700">
              Tidak ada artikel yang cocok
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ubah kata kunci atau tulis artikel baru.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Tulis artikel
            </button>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-900/6 px-4 py-3 text-[10px] text-slate-400">
          <span>
            Menampilkan {filtered.length} dari {rows.length} artikel
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                supabaseReady ? "bg-emerald-400" : "bg-amber-400",
              )}
            />
            {supabaseReady ? "Tersimpan di Supabase" : "Data lokal (pratinjau)"}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {formOpen && (
          <ArticleFormModal
            key={editing?.id ?? "new"}
            initial={editing}
            onClose={() => {
              setFormOpen(false);
              setEditing(null);
            }}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
