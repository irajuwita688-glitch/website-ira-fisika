"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ExternalLink,
  FileText,
  LogOut,
  Menu,
  Newspaper,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnalyticsPanel } from "@/components/admin/analytics-panel";
import { ArticlesManager } from "@/components/admin/articles-manager";
import { MaterialsManager } from "@/components/admin/materials-manager";
import type {
  AdminArticleRow,
  AdminMaterialRow,
} from "@/lib/admin-types";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

export type AdminTab = "materi" | "artikel" | "statistik";

const TABS: {
  id: AdminTab;
  label: string;
  icon: typeof FileText;
  eyebrow: string;
  title: string;
  description: string;
}[] = [
  {
    id: "materi",
    label: "Materi",
    icon: FileText,
    eyebrow: "Manajemen konten",
    title: "Materi fisika",
    description:
      "Kelola modul Suhu & Kalor yang tampil di situs publik, termasuk status terbit dan ringkasannya.",
  },
  {
    id: "artikel",
    label: "Artikel",
    icon: Newspaper,
    eyebrow: "Berita & artikel",
    title: "Artikel fisika",
    description:
      "Tulis artikel baru atau ganti artikel contoh bawaan. Artikel berstatus Terbit langsung muncul di halaman Berita.",
  },
  {
    id: "statistik",
    label: "Statistik",
    icon: BarChart3,
    eyebrow: "Analitik ramah privasi",
    title: "Statistik pengunjung",
    description:
      "Lihat halaman populer, jumlah kunjungan, dan perangkat pengunjung tanpa mengumpulkan data pribadi.",
  },
];

type ToastState = {
  id: number;
  message: string;
} | null;

export function AdminDashboard({
  initialMaterials,
  initialArticles,
  supabaseReady,
  userEmail: initialEmail,
}: {
  initialMaterials: AdminMaterialRow[];
  initialArticles: AdminArticleRow[];
  supabaseReady: boolean;
  userEmail: string | null;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<AdminTab>("materi");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toast, setToast] = useState<ToastState>(null);
  const [userEmail, setUserEmail] = useState<string | null>(initialEmail);
  const toastTimer = useRef<number | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let active = true;
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (active && data.user?.email) setUserEmail(data.user.email);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const pushToast = useCallback((message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message });
    toastTimer.current = window.setTimeout(() => setToast(null), 4500);
  }, []);

  const refresh = useCallback(() => {
    router.refresh();
  }, [router]);

  const signOut = async () => {
    if (isSupabaseConfigured) {
      await createClient().auth.signOut();
      router.replace("/admin/login");
      router.refresh();
      return;
    }
    router.push("/admin/login");
  };

  const activeTab = TABS.find((item) => item.id === tab) ?? TABS[0];

  return (
    <div className="min-h-screen bg-[#f6f8fb] dark:bg-[#0a1020]">
      <div className="flex">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-900/8 bg-white lg:flex">
          <SidebarContent
            tab={tab}
            onSelect={setTab}
            supabaseReady={supabaseReady}
          />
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
                  tab={tab}
                  onSelect={(next) => {
                    setTab(next);
                    setSidebarOpen(false);
                  }}
                  onNavigate={() => setSidebarOpen(false)}
                  supabaseReady={supabaseReady}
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
                <span className="font-medium text-slate-700">{activeTab.label}</span>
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
                      {userEmail ?? (supabaseReady ? "Admin" : "Mode pratinjau")}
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
                  {activeTab.eyebrow}
                </p>
                <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {activeTab.title}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm text-slate-500">
                  {activeTab.description}
                </p>
              </div>
              <div
                role="tablist"
                aria-label="Bagian dashboard"
                className="flex shrink-0 rounded-2xl border border-slate-900/8 bg-white p-1 shadow-sm"
              >
                {TABS.map((item) => {
                  const Icon = item.icon;
                  const selected = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setTab(item.id)}
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition",
                        selected
                          ? "bg-slate-900 text-white shadow-sm"
                          : "text-slate-500 hover:text-slate-900",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5">
              {tab === "materi" && (
                <MaterialsManager
                  initialRows={initialMaterials}
                  supabaseReady={supabaseReady}
                  onToast={pushToast}
                  onRefresh={refresh}
                />
              )}
              {tab === "artikel" && (
                <ArticlesManager
                  initialRows={initialArticles}
                  supabaseReady={supabaseReady}
                  onToast={pushToast}
                  onRefresh={refresh}
                />
              )}
              {tab === "statistik" && <AnalyticsPanel />}
            </div>
          </main>
        </div>
      </div>

      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            role="status"
            className="fixed bottom-5 left-1/2 z-[60] flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 px-4 py-3 shadow-2xl dark:border-[#243352] dark:bg-[#162036]"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check className="h-3.5 w-3.5" />
            </span>
            <p className="flex-1 text-xs font-medium text-white/90">{toast.message}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarContent({
  tab,
  onSelect,
  onNavigate,
  supabaseReady,
}: {
  tab: AdminTab;
  onSelect: (tab: AdminTab) => void;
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
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium transition",
                active
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:bg-slate-100 hover:text-slate-800",
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
        <Link
          href="/simulasi"
          onClick={onNavigate}
          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
        >
          <ExternalLink className="h-4 w-4" />
          Lab Simulasi
        </Link>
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
                  Pratinjau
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
        <p className="mt-2 flex items-center gap-1.5 px-3 text-[10px] text-slate-400">
          <ShieldCheck className="h-3 w-3" />
          Akses khusus pemilik
        </p>
      </div>
    </>
  );
}
