"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Info,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MaterialFormModal } from "@/components/admin/material-form-modal";
import type {
  AdminMaterialRow,
  MaterialSavePayload,
} from "@/lib/admin-types";
import { materialCategories } from "@/lib/materials";
import { cn } from "@/lib/utils";

const categories = materialCategories.filter((item) => item !== "Semua");

function todayLabel(): string {
  return new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function MaterialsManager({
  initialRows,
  supabaseReady,
  onToast,
  onRefresh,
}: {
  initialRows: AdminMaterialRow[];
  supabaseReady: boolean;
  onToast: (message: string) => void;
  onRefresh: () => void;
}) {
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [showBanner, setShowBanner] = useState(true);
  const [editing, setEditing] = useState<AdminMaterialRow | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    setRows(initialRows);
  }, [initialRows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      const matchQuery =
        needle.length === 0 ||
        `${row.title} ${row.slug} ${row.category}`.toLowerCase().includes(needle);
      const matchCategory = category === "Semua" || row.category === category;
      return matchQuery && matchCategory;
    });
  }, [rows, query, category]);

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (row: AdminMaterialRow) => {
    setEditing(row);
    setFormOpen(true);
  };

  const handleSave = async (payload: MaterialSavePayload): Promise<string | null> => {
    const editingRow = editing;
    const duplicate = rows.some(
      (row) => row.slug === payload.slug && row.id !== editingRow?.id,
    );
    if (duplicate) {
      return "Slug sudah dipakai materi lain. Ubah sedikit slug-nya.";
    }

    let savedId: string | null = null;

    if (supabaseReady) {
      try {
        const response = await fetch("/api/admin/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = (await response.json().catch(() => ({}))) as {
          id?: string;
          error?: string;
        };
        if (!response.ok) {
          return data.error ?? "Gagal menyimpan materi. Coba lagi.";
        }
        savedId = typeof data.id === "string" ? data.id : null;
      } catch {
        return "Tidak dapat terhubung ke server. Periksa koneksi lalu coba lagi.";
      }
    }

    const nextRow: AdminMaterialRow = {
      id: savedId ?? editingRow?.id ?? payload.slug,
      dbId: savedId ?? (supabaseReady ? null : editingRow?.dbId ?? null),
      slug: payload.slug,
      title: payload.title,
      category: payload.category,
      summary: payload.summary,
      status: payload.status,
      updatedAt: todayLabel(),
      builtIn: editingRow?.builtIn ?? false,
      level: payload.level,
      readingTime: payload.readingTime,
      accent: payload.accent,
      icon: payload.icon,
      tags: payload.tags,
      objectives: payload.objectives,
      formulaPreview: payload.formulaPreview,
      simulation: payload.simulation,
      content: payload.content,
    };

    if (editingRow) {
      setRows((previous) =>
        previous.map((row) => (row.id === editingRow.id ? nextRow : row)),
      );
      onToast(
        supabaseReady
          ? `Materi “${payload.title}” disimpan ke Supabase.`
          : `Materi “${payload.title}” diperbarui (pratinjau).`,
      );
    } else {
      setRows((previous) => [nextRow, ...previous]);
      onToast(
        supabaseReady
          ? `Materi “${payload.title}” ditambahkan sebagai ${payload.status.toLowerCase()}.`
          : `Materi “${payload.title}” ditambahkan (pratinjau).`,
      );
    }

    if (supabaseReady) onRefresh();
    return null;
  };

  const handleDelete = async (row: AdminMaterialRow) => {
    if (busyId) return;

    if (!supabaseReady) {
      setRows((previous) => previous.filter((item) => item.id !== row.id));
      onToast(
        row.builtIn
          ? `“${row.title}” disembunyikan dari daftar pratinjau. Modul bawaan tetap ada di situs publik.`
          : `Materi “${row.title}” dihapus dari daftar pratinjau.`,
      );
      return;
    }

    if (!row.dbId) {
      onToast(
        row.builtIn
          ? "Modul bawaan tidak bisa dihapus dari kode. Ubah statusnya menjadi Draf untuk menyembunyikannya dari situs."
          : "Materi ini belum tersimpan di Supabase.",
      );
      return;
    }

    const confirmed = window.confirm(
      row.builtIn
        ? `Hapus salinan Supabase untuk “${row.title}”? Modul akan kembali ke versi asli di kode.`
        : `Hapus materi “${row.title}” dari Supabase? Tindakan ini tidak bisa dibatalkan.`,
    );
    if (!confirmed) return;

    setBusyId(row.id);
    try {
      const response = await fetch(
        `/api/admin/materials?id=${encodeURIComponent(row.dbId)}`,
        { method: "DELETE" },
      );
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        onToast(data.error ?? "Gagal menghapus materi.");
        return;
      }
      setRows((previous) => previous.filter((item) => item.id !== row.id));
      onToast(
        row.builtIn
          ? `Salinan “${row.title}” dihapus. Modul kembali ke versi asli.`
          : `Materi “${row.title}” dihapus dari Supabase.`,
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

  return (
    <div>
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Materi baru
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
                    <strong className="font-semibold">Supabase aktif.</strong>{" "}
                    Perubahan materi disimpan ke database dan tampil di situs publik
                    sesuai status. Modul bertanda{" "}
                    <span className="rounded bg-white/70 px-1 font-semibold">Bawaan</span>{" "}
                    tetap memakai isi lengkap dari kode; mengubahnya akan membuat
                    salinan di Supabase yang menimpa versi kode.
                  </>
                ) : (
                  <>
                    <strong className="font-semibold">Mode pratinjau frontend.</strong>{" "}
                    Perubahan hanya tersimpan sementara di halaman ini dan hilang
                    saat dimuat ulang atau berpindah tab. Isi variabel Supabase di{" "}
                    <code className="rounded bg-white/60 px-1">.env.local</code>, jalankan{" "}
                    <code className="rounded bg-white/60 px-1">supabase/schema.sql</code>,
                    lalu masuk sebagai admin agar materi tersimpan permanen.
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
          { label: "Total materi", value: rows.length, hint: "modul aktif" },
          { label: "Sudah terbit", value: publishedCount, hint: "tampil di situs" },
          { label: "Draf", value: draftCount, hint: "belum dipublikasikan" },
          { label: "Lab simulasi", value: 9, hint: "6 lab 3D + 3 eksperimen 2D" },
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
              placeholder="Cari judul atau slug…"
              aria-label="Cari materi"
              className="h-10 w-full rounded-xl border border-slate-900/8 bg-slate-50/70 pl-10 pr-3 text-xs text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
            />
          </div>
          <div className="flex items-center gap-2">
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              aria-label="Filter kategori"
              className="h-10 rounded-xl border border-slate-900/8 bg-white px-3 text-xs font-medium text-slate-600 focus:outline-none"
            >
              <option value="Semua">Semua kategori</option>
              {Array.from(new Set([...categories, ...rows.map((row) => row.category)])).map(
                (item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ),
              )}
            </select>
            <span className="hidden rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-500 sm:block">
              {filtered.length} dari {rows.length}
            </span>
          </div>
        </div>

        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[720px] text-left">
            <thead>
              <tr className="border-b border-slate-900/6 bg-slate-50/60">
                {["Judul", "Kategori", "Status", "Diperbarui", ""].map(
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
                          MOD
                        </span>
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 truncate text-xs font-semibold text-slate-900">
                            {row.title}
                            {row.builtIn ? (
                              <span className="shrink-0 rounded-full bg-blue-50 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wide text-blue-600">
                                {row.dbId ? "Bawaan · disalin" : "Bawaan"}
                              </span>
                            ) : null}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-slate-400">
                            /materi/{row.slug}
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
                      {row.updatedAt}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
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
                    /materi/{row.slug}
                    {row.builtIn ? " · bawaan" : ""}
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
                  <span>{row.updatedAt}</span>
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
              Tidak ada materi yang cocok
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ubah kata kunci atau tambahkan materi baru.
            </p>
            <button
              type="button"
              onClick={openCreate}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Tambah materi
            </button>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-slate-900/6 px-4 py-3 text-[10px] text-slate-400">
          <span>
            Menampilkan {filtered.length} dari {rows.length} materi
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
          <MaterialFormModal
            key={editing?.id ?? "new"}
            initial={editing}
            categories={categories}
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
