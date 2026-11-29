"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  ExternalLink,
  FileText,
  FlaskConical,
  Image as ImageIcon,
  Info,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { materialCategories, materials } from "@/lib/materials";
import { cn, slugify } from "@/lib/utils";

type Status = "Terbit" | "Draf";

type Row = {
  id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  status: Status;
  updatedAt: string;
};

const today = () =>
  new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const initialRows: Row[] = materials.map((material) => ({
  id: material.slug,
  title: material.title,
  slug: material.slug,
  category: material.category,
  summary: material.summary,
  status: "Terbit" as Status,
  updatedAt: material.updatedAt,
}));

const navItems = [
  { icon: LayoutDashboard, label: "Ringkasan", active: false },
  { icon: FileText, label: "Materi", active: true },
  { icon: FlaskConical, label: "Simulasi", active: false },
  { icon: ImageIcon, label: "Media", active: false },
  { icon: Settings, label: "Pengaturan", active: false },
];

const categories = materialCategories.filter((item) => item !== "Semua");

type ToastState = {
  id: number;
  message: string;
  undo?: () => void;
} | null;

export function AdminDashboard() {
  const router = useRouter();
  const [rows, setRows] = useState<Row[]>(initialRows);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [showBanner, setShowBanner] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editing, setEditing] = useState<Row | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (active) setUserEmail(data.user?.email ?? null);
      });
    return () => {
      active = false;
    };
  }, []);

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await createClient().auth.signOut();
      router.replace("/admin/login");
      router.refresh();
      return;
    }
    router.push("/admin/login");
  };


  const pushToast = (message: string, undo?: () => void) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, undo });
    toastTimer.current = window.setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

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

  const openEdit = (row: Row) => {
    setEditing(row);
    setFormOpen(true);
  };

  const handleSave = (values: {
    title: string;
    slug: string;
    category: string;
    summary: string;
    status: Status;
  }) => {
    const duplicate = rows.some(
      (row) => row.slug === values.slug && row.id !== editing?.id,
    );
    if (duplicate) {
      return "Slug sudah dipakai materi lain. Ubah sedikit slug-nya.";
    }

    if (editing) {
      setRows((previous) =>
        previous.map((row) =>
          row.id === editing.id
            ? { ...row, ...values, updatedAt: today() }
            : row,
        ),
      );
      pushToast(`Materi “${values.title}” diperbarui.`);
    } else {
      const newRow: Row = {
        id: `${values.slug}-${Date.now()}`,
        ...values,
        updatedAt: today(),
      };
      setRows((previous) => [newRow, ...previous]);
      pushToast(`Materi “${values.title}” ditambahkan sebagai ${values.status.toLowerCase()}.`);
    }

    setFormOpen(false);
    setEditing(null);
    return null;
  };

  const handleDelete = (row: Row) => {
    const index = rows.findIndex((item) => item.id === row.id);
    setRows((previous) => previous.filter((item) => item.id !== row.id));
    pushToast(`Materi “${row.title}” dihapus.`, () => {
      setRows((previous) => {
        const next = [...previous];
        next.splice(Math.max(0, index), 0, row);
        return next;
      });
      setToast(null);
    });
  };

  return (
    <div className="min-h-screen bg-[#f6f8fb]">
      <div className="flex">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-900/8 bg-white lg:flex">
          <SidebarContent supabaseReady={isSupabaseConfigured} />
        </aside>

        <AnimatePresence>
          {sidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSidebarOpen(false)}
                className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-sm lg:hidden"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", stiffness: 320, damping: 34 }}
                className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-white shadow-2xl lg:hidden"
              >
                <div className="flex items-center justify-end p-3">
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Tutup menu"
                    className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 hover:bg-slate-100"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <SidebarContent
                  onNavigate={() => setSidebarOpen(false)}
                  supabaseReady={isSupabaseConfigured}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        <div className="min-w-0 flex-1 lg:pl-64">
          <header className="sticky top-0 z-30 border-b border-slate-900/8 bg-white/85 backdrop-blur-xl">
            <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Buka menu"
                className="grid h-9 w-9 place-items-center rounded-xl border border-slate-900/8 text-slate-600 lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
                <span>Admin</span>
                <span className="text-slate-300">/</span>
                <span className="font-medium text-slate-700">Materi</span>
              </div>

              <div className="ml-auto flex items-center gap-2">
                <Link
                  href="/"
                  className="hidden items-center gap-1.5 rounded-xl border border-slate-900/8 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:border-slate-900/20 hover:text-slate-900 sm:inline-flex"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Lihat situs
                </Link>
                <div className="hidden h-8 w-px bg-slate-900/8 sm:block" />
                <div className="flex items-center gap-2.5">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-thermal text-[11px] font-bold text-white">
                    IJ
                  </span>
                  <div className="hidden max-w-[150px] leading-tight sm:block">
                    <p className="text-xs font-semibold text-slate-900">Ira Juwita</p>
                    <p className="truncate text-[10px] text-slate-400">
                      {userEmail ?? "Admin"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={signOut}
                  aria-label="Keluar"
                  className="ml-1 grid h-9 w-9 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-red-500"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          </header>

          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                  Manajemen konten
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  Materi fisika
                </h1>
                <p className="mt-1.5 text-sm text-slate-500">
                  Kelola modul Suhu &amp; Kalor yang tampil di situs publik.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <Plus className="h-4 w-4" />
                  Materi baru
                </button>
              </div>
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
                    className={`mt-5 flex items-start gap-3 rounded-2xl border px-4 py-3.5 ${
                      isSupabaseConfigured
                        ? "border-emerald-200/80 bg-emerald-50/80"
                        : "border-amber-200/80 bg-amber-50/80"
                    }`}
                  >
                    <Info
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isSupabaseConfigured ? "text-emerald-600" : "text-amber-600"
                      }`}
                    />
                    <p
                      className={`text-xs leading-relaxed ${
                        isSupabaseConfigured ? "text-emerald-900" : "text-amber-900"
                      }`}
                    >
                      {isSupabaseConfigured ? (
                        <>
                          <strong className="font-semibold">Supabase Auth aktif.</strong>{" "}
                          Sesi admin diverifikasi dari proyek Supabase. Penyimpanan
                          materi masih lokal di browser sampai migrasi tabel{" "}
                          <code className="rounded bg-white/60 px-1">materials</code>{" "}
                          diselesaikan.
                        </>
                      ) : (
                        <>
                          <strong className="font-semibold">Mode pratinjau frontend.</strong>{" "}
                          Perubahan disimpan di memori browser. Autentikasi Supabase,
                          database PostgreSQL, dan storage akan dihubungkan pada tahap
                          backend.
                        </>
                      )}
                    </p>
                    <button
                      type="button"
                      onClick={() => setShowBanner(false)}
                      aria-label="Tutup pemberitahuan"
                      className={`ml-auto grid h-6 w-6 shrink-0 place-items-center rounded-lg transition ${
                        isSupabaseConfigured
                          ? "text-emerald-600/70 hover:bg-emerald-100 hover:text-emerald-800"
                          : "text-amber-600/70 hover:bg-amber-100 hover:text-amber-800"
                      }`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="mt-5 grid grid-cols-2 gap-3 xl:grid-cols-4">
              {[
                { label: "Total materi", value: rows.length, hint: "modul aktif" },
                {
                  label: "Sudah terbit",
                  value: rows.filter((row) => row.status === "Terbit").length,
                  hint: "tampil di situs",
                },
                {
                  label: "Draf",
                  value: rows.filter((row) => row.status === "Draf").length,
                  hint: "belum dipublikasikan",
                },
                { label: "Simulasi", value: 2, hint: "terhubung ke materi" },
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

            <div className="mt-5 overflow-hidden rounded-2xl border border-slate-900/8 bg-white shadow-sm">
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
                  <div className="relative">
                    <select
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      aria-label="Filter kategori"
                      className="h-10 appearance-none rounded-xl border border-slate-900/8 bg-white pl-3 pr-9 text-xs font-medium text-slate-600 focus:outline-none"
                    >
                      <option value="Semua">Semua kategori</option>
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  </div>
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
                          exit={{ opacity: 0, backgroundColor: "#fef2f2" }}
                          className="border-b border-slate-900/5 last:border-0 hover:bg-slate-50/60"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2.5">
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-[9px] font-bold text-slate-500">
                                MOD
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-xs font-semibold text-slate-900">
                                  {row.title}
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
                                  row.status === "Terbit"
                                    ? "bg-emerald-500"
                                    : "bg-amber-500",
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
                                onClick={() => handleDelete(row)}
                                aria-label={`Hapus ${row.title}`}
                                className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 transition hover:bg-red-50 hover:text-red-500"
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
                <AnimatePresence initial={false}>
                  {filtered.map((row) => (
                    <motion.div
                      key={row.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-slate-900">
                            {row.title}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-slate-400">
                            /materi/{row.slug}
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
                            onClick={() => handleDelete(row)}
                            aria-label={`Hapus ${row.title}`}
                            className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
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
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Data lokal (pratinjau)
                </span>
              </div>
            </div>

            <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-[10px] text-slate-400">
              <BookOpen className="h-3 w-3" />
              Konten akan tersinkron dengan Supabase pada tahap integrasi backend.
            </p>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {formOpen && (
          <MaterialFormModal
            key={editing?.id ?? "new"}
            initial={editing}
            onClose={() => {
              setFormOpen(false);
              setEditing(null);
            }}
            onSave={(values) => {
              const error = handleSave(values);
              return error ?? null;
            }}
            onUploadHint={() =>
              pushToast("Unggah aset memerlukan Supabase Storage (tahap backend).")
            }
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            className="fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 shadow-2xl"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-3.5 w-3.5" />
            </span>
            <p className="flex-1 text-xs font-medium text-white/90">{toast.message}</p>
            {toast.undo && (
              <button
                type="button"
                onClick={toast.undo}
                className="shrink-0 text-[11px] font-semibold text-orange-300 hover:text-orange-200"
              >
                Urungkan
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarContent({
  onNavigate,
  supabaseReady,
}: {
  onNavigate?: () => void;
  supabaseReady: boolean;
}) {
  return (
    <>
      <div className="flex h-16 items-center gap-3 border-b border-slate-900/6 px-5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-thermal text-white">
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M12 3v11.2a4.2 4.2 0 1 0 0 5.6" />
            <path d="M12 8h2.4M12 11.5h3.2" />
          </svg>
        </span>
        <div className="leading-tight">
          <p className="font-display text-sm font-bold text-slate-900">Ira Juwita</p>
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Ruang admin
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        <p className="px-3 pb-1.5 pt-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
          Menu
        </p>
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={onNavigate}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition",
                item.active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
              {!item.active && (
                <span className="ml-auto rounded-full bg-slate-100 px-1.5 py-0.5 text-[8px] font-semibold uppercase tracking-wide text-slate-400">
                  soon
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3">
        <div className="rounded-2xl border border-slate-900/8 bg-slate-50/80 p-3.5">
          <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            Status sistem
          </p>
          <div className="mt-2.5 space-y-2 text-[10px]">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Frontend</span>
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Siap
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Supabase</span>
              {supabaseReady ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Terhubung
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Menyusul
                </span>
              )}
            </div>
          </div>
        </div>
        <Link
          href="/"
          className="mt-2.5 flex items-center justify-between rounded-2xl px-3 py-2 text-[11px] font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          Lihat halaman publik
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </>
  );
}

function MaterialFormModal({
  initial,
  onClose,
  onSave,
  onUploadHint,
}: {
  initial: Row | null;
  onClose: () => void;
  onSave: (values: {
    title: string;
    slug: string;
    category: string;
    summary: string;
    status: Status;
  }) => string | null;
  onUploadHint: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(initial));
  const [category, setCategory] = useState(initial?.category ?? categories[0]);
  const [summary, setSummary] = useState(initial?.summary ?? "");
  const [status, setStatus] = useState<Status>(initial?.status ?? "Draf");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    if (title.trim().length < 3) {
      setError("Judul materi minimal 3 karakter.");
      return;
    }
    if (slug.trim().length < 3) {
      setError("Slug minimal 3 karakter.");
      return;
    }
    const message = onSave({
      title: title.trim(),
      slug: slug.trim(),
      category,
      summary: summary.trim() || "Ringkasan materi belum diisi.",
      status,
    });
    if (message) setError(message);
  };

  return (
    <div className="fixed inset-0 z-[55] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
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
        className="relative w-full max-w-lg overflow-hidden rounded-t-[28px] bg-white shadow-2xl sm:rounded-[28px]"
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
            aria-label="Tutup"
            className="grid h-8 w-8 place-items-center rounded-xl text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={submit} className="max-h-[70vh] overflow-y-auto px-5 py-4 thin-scrollbar">
          <div className="space-y-3.5">
            <div>
              <label htmlFor="f-title" className="text-[11px] font-semibold text-slate-700">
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
                className="mt-1 h-10 w-full rounded-xl border border-slate-900/10 bg-slate-50/70 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="f-slug" className="text-[11px] font-semibold text-slate-700">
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
              <div>
                <label htmlFor="f-category" className="text-[11px] font-semibold text-slate-700">
                  Kategori
                </label>
                <div className="relative mt-1">
                  <select
                    id="f-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    className="h-10 w-full appearance-none rounded-xl border border-slate-900/10 bg-slate-50/70 pl-3 pr-9 text-xs text-slate-800 focus:border-blue-400/60 focus:bg-white focus:outline-none"
                  >
                    {categories.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="f-summary" className="text-[11px] font-semibold text-slate-700">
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

            <div>
              <label htmlFor="f-content" className="text-[11px] font-semibold text-slate-700">
                Isi materi
              </label>
              <div className="mt-1 rounded-xl border border-slate-900/10 bg-slate-50/70 focus-within:border-blue-400/60 focus-within:bg-white">
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-900/6 px-2 py-1.5 text-[10px] text-slate-400">
                  {["B", "I", "H2", "∑ Rumus", "List"].map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md px-2 py-1 hover:bg-slate-100 hover:text-slate-600"
                    >
                      {tool}
                    </span>
                  ))}
                  <span className="ml-auto text-[9px] text-slate-300">
                    editor kaya teks · tahap berikutnya
                  </span>
                </div>
                <textarea
                  id="f-content"
                  rows={4}
                  placeholder="Tulis isi materi di sini. Mendukung teks dan rumus LaTeX pada tahap integrasi."
                  className="w-full resize-none bg-transparent px-3 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onUploadHint}
              className="flex w-full items-center gap-3 rounded-xl border border-dashed border-slate-900/15 bg-slate-50/50 px-4 py-3 text-left transition hover:border-slate-900/25 hover:bg-slate-50"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white text-slate-400 shadow-sm">
                <Upload className="h-4 w-4" />
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold text-slate-700">
                  Unggah cover materi
                </span>
                <span className="block text-[10px] text-slate-400">
                  PNG/JPG maks. 2 MB · butuh Supabase Storage
                </span>
              </span>
            </button>

            <div className="flex items-center justify-between rounded-xl border border-slate-900/8 bg-white px-3.5 py-2.5">
              <div>
                <p className="text-[11px] font-semibold text-slate-700">Publikasikan</p>
                <p className="text-[10px] text-slate-400">
                  Terbitkan langsung atau simpan sebagai draf.
                </p>
              </div>
              <div className="flex rounded-lg bg-slate-100 p-0.5">
                {(["Draf", "Terbit"] as Status[]).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setStatus(option)}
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
              <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-[11px] font-medium text-red-600">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-900/10 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-slate-900/25"
            >
              Batal
            </button>
            <button
              type="submit"
              className="flex-[1.4] rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {initial ? "Simpan perubahan" : "Simpan materi"}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
