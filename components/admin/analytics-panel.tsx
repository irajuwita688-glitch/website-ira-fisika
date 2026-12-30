"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Database,
  Eye,
  Globe,
  Info,
  Layers,
  Loader2,
  MonitorSmartphone,
  RefreshCw,
  ShieldCheck,
  TrendingUp,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  DEVICE_LABELS,
  PAGE_TYPE_LABELS,
  type AnalyticsSummary,
  type Breakdown,
  type PageType,
} from "@/lib/analytics";
import { cn } from "@/lib/utils";

type RangeDays = 7 | 30 | 90;

const RANGES: { value: RangeDays; label: string }[] = [
  { value: 7, label: "7 hari" },
  { value: 30, label: "30 hari" },
  { value: 90, label: "90 hari" },
];

const numberFormat = new Intl.NumberFormat("id-ID");

function formatNumber(value: number): string {
  return numberFormat.format(value);
}

function formatUpdated(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function formatVisitTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function typeBadgeClass(type: PageType): string {
  switch (type) {
    case "beranda":
      return "bg-slate-900 text-white";
    case "materi":
      return "bg-blue-50 text-blue-700";
    case "lab":
      return "bg-violet-50 text-violet-700";
    case "berita":
      return "bg-emerald-50 text-emerald-700";
    case "tentang":
      return "bg-orange-50 text-orange-700";
    default:
      return "bg-slate-100 text-slate-600";
  }
}

function referrerLabel(value: string): string {
  if (!value || value === "langsung") return "Langsung";
  if (value === "internal") return "Navigasi internal";
  return value;
}

/* ----------------------------- Kartu metrik ----------------------------- */

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof Eye;
  tone: "blue" | "emerald" | "orange" | "violet";
}) {
  const tones: Record<typeof tone, string> = {
    blue: "bg-blue-50 text-blue-600",
    emerald: "bg-emerald-50 text-emerald-600",
    orange: "bg-orange-50 text-orange-600",
    violet: "bg-violet-50 text-violet-600",
  };
  return (
    <div className="rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
          {label}
        </p>
        <span className={cn("grid h-8 w-8 shrink-0 place-items-center rounded-xl", tones[tone])}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </p>
      <p className="mt-1 text-[11px] leading-snug text-slate-400">{hint}</p>
    </div>
  );
}

function StatSkeleton() {
  return (
    <div className="animate-pulse rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <span className="h-2.5 w-20 rounded-full bg-slate-200/70" />
        <span className="h-8 w-8 rounded-xl bg-slate-100" />
      </div>
      <span className="mt-4 block h-7 w-16 rounded-lg bg-slate-200/70" />
      <span className="mt-2 block h-2.5 w-28 rounded-full bg-slate-100" />
    </div>
  );
}

/* ----------------------------- Grafik harian ----------------------------- */

function DailyChart({ data }: { data: AnalyticsSummary }) {
  const maxViews = Math.max(1, ...data.series.map((point) => point.views));
  const maxVisitors = Math.max(1, ...data.series.map((point) => point.visitors));
  const totalPeriod = data.series.reduce((sum, point) => sum + point.views, 0);
  const busiest = data.series.reduce(
    (best, point) => (point.views > best.views ? point : best),
    data.series[0] ?? { date: "", label: "", views: 0, visitors: 0 },
  );
  const step = Math.max(1, Math.ceil(data.series.length / 8));
  const hasData = totalPeriod > 0;

  return (
    <section className="rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="font-display text-sm font-bold text-slate-900">Kunjungan harian</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            {data.days} hari terakhir · total {formatNumber(totalPeriod)} tampilan
            {hasData && busiest.views > 0
              ? ` · puncak ${formatShortDate(busiest.date)} (${formatNumber(busiest.views)})`
              : ""}
          </p>
        </div>
        <div className="flex items-center gap-4 text-[10px] font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />
            Tampilan
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Pengunjung unik
          </span>
        </div>
      </div>

      <div
        role="img"
        aria-label={`Grafik batang kunjungan harian selama ${data.days} hari terakhir, total ${totalPeriod} tampilan.`}
        className="mt-5 flex h-44 items-end gap-[3px] sm:gap-1.5"
      >
        {data.series.map((point, index) => {
          const viewHeight = point.views > 0 ? Math.max(4, Math.round((point.views / maxViews) * 100)) : 0;
          const visitorBottom = point.visitors > 0 ? (point.visitors / maxVisitors) * 100 : null;
          const showLabel = index === 0 || index === data.series.length - 1 || index % step === 0;
          return (
            <div
              key={point.date}
              className="group relative flex h-full min-w-0 flex-1 flex-col items-center justify-end"
              title={`${point.label}: ${formatNumber(point.views)} tampilan · ${formatNumber(point.visitors)} pengunjung unik`}
            >
              <div className="relative flex w-full flex-1 items-end justify-center">
                <div className="relative flex h-full w-full max-w-[26px] items-end justify-center">
                  {point.views > 0 ? (
                    <div
                      className="w-full rounded-t-[4px] bg-gradient-to-t from-blue-600 to-sky-400 opacity-90 transition group-hover:opacity-100"
                      style={{ height: `${viewHeight}%` }}
                    />
                  ) : (
                    <div className="h-[2px] w-full rounded-full bg-slate-200/70" />
                  )}
                  {visitorBottom !== null && (
                    <span
                      className="pointer-events-none absolute left-1/2 h-1.5 w-1.5 -translate-x-1/2 translate-y-1/2 rounded-full bg-emerald-500 ring-2 ring-white"
                      style={{ bottom: `${Math.min(100, visitorBottom)}%` }}
                    />
                  )}
                </div>
              </div>
              <span
                className={cn(
                  "mt-1.5 h-3.5 shrink-0 whitespace-nowrap text-[9px] tabular-nums text-slate-400",
                  data.series.length > 30 && !showLabel && "invisible",
                )}
              >
                {showLabel ? formatShortDate(point.date) : "·"}
              </span>
            </div>
          );
        })}
      </div>

      {!hasData && (
        <p className="mt-2 rounded-xl bg-slate-50/80 px-3 py-2 text-center text-[11px] text-slate-400">
          Belum ada kunjungan tercatat pada rentang ini. Data akan muncul setelah
          pengunjung membuka halaman situs publik.
        </p>
      )}
    </section>
  );
}

/* ----------------------------- Breakdown ----------------------------- */

function BreakdownCard({
  title,
  icon: Icon,
  items,
  emptyText,
  colorClass,
}: {
  title: string;
  icon: typeof Eye;
  items: Breakdown[];
  emptyText: string;
  colorClass: string;
}) {
  const total = items.reduce((sum, item) => sum + item.count, 0);
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <section className="rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm sm:p-5">
      <div className="flex items-center gap-2">
        <Icon className="h-4 w-4 text-slate-400" />
        <h2 className="font-display text-sm font-bold text-slate-900">{title}</h2>
      </div>
      {items.length === 0 ? (
        <p className="mt-4 text-[11px] text-slate-400">{emptyText}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const percent = total > 0 ? Math.round((item.count / total) * 100) : 0;
            return (
              <li key={item.key}>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-medium text-slate-700">
                    {item.key === "unknown" ? DEVICE_LABELS.unknown : item.label}
                  </span>
                  <span className="tabular-nums text-slate-400">
                    {formatNumber(item.count)} · {percent}%
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={cn("h-full rounded-full", colorClass)}
                    style={{ width: `${Math.max(4, Math.round((item.count / max) * 100))}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/* ----------------------------- Panel utama ----------------------------- */

export function AnalyticsPanel() {
  const [days, setDays] = useState<RangeDays>(7);
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; status: number | null } | null>(null);

  const load = useCallback(() => setRefreshKey((value) => value + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`/api/analytics?days=${days}`, { cache: "no-store" })
      .then(async (response) => {
        const body = (await response.json().catch(() => null)) as
          | (AnalyticsSummary & { error?: string })
          | null;
        if (!response.ok || !body) {
          throw Object.assign(new Error(body?.error ?? "Gagal memuat statistik pengunjung."), {
            status: response.status,
          });
        }
        return body;
      })
      .then((summary) => {
        if (!active) return;
        setData(summary);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        const status =
          cause && typeof cause === "object" && "status" in cause
            ? Number((cause as { status?: unknown }).status)
            : null;
        const message =
          cause instanceof Error ? cause.message : "Gagal memuat statistik pengunjung.";
        setError({ message, status: Number.isFinite(status) ? status : null });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [days, refreshKey]);

  const topPage = data?.topPages[0];
  const totalTop = topPage ? topPage.views : 0;
  const rangeLabel = RANGES.find((item) => item.value === days)?.label ?? `${days} hari`;

  const maxTopViews = useMemo(
    () => Math.max(1, ...(data?.topPages.map((page) => page.views) ?? [1])),
    [data],
  );

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Rentang waktu statistik"
          className="inline-flex w-fit rounded-xl border border-slate-900/8 bg-white p-1 shadow-sm"
        >
          {RANGES.map((range) => (
            <button
              key={range.value}
              type="button"
              onClick={() => setDays(range.value)}
              aria-pressed={days === range.value}
              className={cn(
                "rounded-lg px-3.5 py-1.5 text-[11px] font-semibold transition",
                days === range.value
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-900",
              )}
            >
              {range.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {data && !loading && !error && (
            <span className="text-[10px] text-slate-400">
              Diperbarui {formatUpdated(data.generatedAt)}
            </span>
          )}
          <button
            type="button"
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-900/8 bg-white px-3 py-2 text-[11px] font-semibold text-slate-600 shadow-sm transition hover:border-slate-900/20 hover:text-slate-900 disabled:opacity-60"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", loading && "animate-spin")} />
            Muat ulang
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 rounded-2xl border border-red-200/80 bg-red-50/80 p-5"
        >
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-red-100 text-red-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-sm font-bold text-red-700">
                {error.status === 401
                  ? "Sesi admin berakhir"
                  : error.status === 403
                    ? "Akses ditolak"
                    : "Statistik belum bisa dimuat"}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-red-700/90">{error.message}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={load}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-[11px] font-semibold text-white"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Coba lagi
                </button>
                {(error.status === 401 || error.status === 403) && (
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-[11px] font-semibold text-red-700"
                  >
                    Ke halaman masuk
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : !data && loading ? (
        <>
          <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
            <StatSkeleton />
          </div>
          <div className="mt-4 flex h-64 animate-pulse items-center justify-center rounded-2xl border border-slate-900/8 bg-white shadow-sm">
            <span className="inline-flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin" />
              Memuat data kunjungan…
            </span>
          </div>
        </>
      ) : data && !data.configured ? (
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-900/8 bg-white shadow-sm">
          <div className="border-b border-slate-900/6 bg-slate-50/60 px-5 py-6 sm:px-6">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-amber-50 text-amber-600">
              <Database className="h-5 w-5" />
            </span>
            <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
              Statistik pengunjung belum aktif
            </h2>
            <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-slate-500">
              Pelacak kunjungan sudah terpasang di seluruh halaman publik, tetapi
              datanya baru tersimpan setelah proyek Supabase dihubungkan. Tanpa
              Supabase, tidak ada data yang dikumpulkan dan panel ini sengaja
              dibiarkan kosong.
            </p>
          </div>
          <ol className="divide-y divide-slate-900/5">
            {[
              {
                title: "Isi kredensial Supabase",
                body: (
                  <>
                    Salin <code className="rounded bg-slate-100 px-1">.env.example</code> menjadi{" "}
                    <code className="rounded bg-slate-100 px-1">.env.local</code>, lalu isi{" "}
                    <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_URL</code> dan{" "}
                    <code className="rounded bg-slate-100 px-1">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
                    dari Supabase → Project Settings → API.
                  </>
                ),
              },
              {
                title: "Jalankan skema database",
                body: (
                  <>
                    Buka SQL Editor Supabase dan jalankan seluruh isi{" "}
                    <code className="rounded bg-slate-100 px-1">supabase/schema.sql</code>. Skrip ini
                    membuat tabel <code className="rounded bg-slate-100 px-1">page_views</code>,{" "}
                    <code className="rounded bg-slate-100 px-1">articles</code>, dan kebijakan RLS-nya.
                  </>
                ),
              },
              {
                title: "Masuk sebagai admin",
                body: (
                  <>
                    Buat pengguna di Supabase → Authentication, lalu pastikan barisnya di{" "}
                    <code className="rounded bg-slate-100 px-1">profiles</code> memiliki{" "}
                    <code className="rounded bg-slate-100 px-1">role = &apos;admin&apos;</code>.
                    Setelah masuk lewat halaman admin, statistik kunjungan akan tampil di sini.
                  </>
                ),
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-4 px-5 py-4 sm:px-6">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-slate-900 text-[11px] font-bold text-white">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800">{step.title}</p>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex items-start gap-2.5 border-t border-slate-900/6 bg-emerald-50/50 px-5 py-4 sm:px-6">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <p className="text-[11px] leading-relaxed text-emerald-900">
              <strong className="font-semibold">Ramah privasi.</strong> Setelah aktif,
              yang disimpan hanya jalur &amp; judul halaman, domain asal kunjungan,
              jenis perangkat kasar, ID anonim acak di peramban, dan ID akun bila
              pengunjung sedang masuk. Tidak ada alamat IP atau user-agent lengkap
              yang disimpan, dan data hanya bisa dibaca oleh admin.
            </p>
          </div>
        </div>
      ) : data ? (
        <div className="mt-4 space-y-4">
          <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
            <StatCard
              label="Total tampilan"
              value={formatNumber(data.totalViews)}
              hint={`${rangeLabel} terakhir`}
              icon={Eye}
              tone="blue"
            />
            <StatCard
              label="Pengunjung unik"
              value={formatNumber(data.uniqueVisitors)}
              hint="ID anonim atau akun yang sama dihitung sekali"
              icon={Users}
              tone="emerald"
            />
            <StatCard
              label="Hari ini"
              value={formatNumber(data.todayViews)}
              hint="Tampilan halaman sejak 00.00 UTC"
              icon={CalendarDays}
              tone="orange"
            />
            <StatCard
              label="Halaman terpopuler"
              value={topPage ? formatNumber(totalTop) : "0"}
              hint={topPage ? topPage.title : "Belum ada kunjungan"}
              icon={TrendingUp}
              tone="violet"
            />
          </div>

          <DailyChart data={data} />

          <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
            <section className="overflow-hidden rounded-2xl border border-slate-900/8 bg-white shadow-sm">
              <div className="flex items-center justify-between gap-3 border-b border-slate-900/6 px-4 py-4 sm:px-5">
                <div>
                  <h2 className="font-display text-sm font-bold text-slate-900">
                    Halaman terpopuler
                  </h2>
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Diurutkan berdasarkan jumlah tampilan
                  </p>
                </div>
                <Layers className="h-4 w-4 text-slate-300" />
              </div>
              {data.topPages.length === 0 ? (
                <p className="px-5 py-10 text-center text-xs text-slate-400">
                  Belum ada halaman yang tercatat pada rentang ini.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[520px] text-left">
                    <thead>
                      <tr className="border-b border-slate-900/6 bg-slate-50/60">
                        {["#", "Halaman", "Tipe", "Tampilan", "Pengunjung"].map((header) => (
                          <th
                            key={header}
                            scope="col"
                            className={cn(
                              "px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400",
                              (header === "Tampilan" || header === "Pengunjung") && "text-right",
                            )}
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {data.topPages.map((page, index) => (
                        <tr
                          key={page.path}
                          className="border-b border-slate-900/5 last:border-0 hover:bg-slate-50/60"
                        >
                          <td className="px-4 py-3 text-[11px] font-semibold tabular-nums text-slate-400">
                            {String(index + 1).padStart(2, "0")}
                          </td>
                          <td className="px-4 py-3">
                            <p className="max-w-[260px] truncate text-xs font-semibold text-slate-900">
                              {page.title}
                            </p>
                            <p className="mt-0.5 max-w-[260px] truncate text-[10px] text-slate-400">
                              {page.path}
                            </p>
                            <div className="mt-1.5 h-1 w-full max-w-[200px] overflow-hidden rounded-full bg-slate-100">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-sky-400"
                                style={{
                                  width: `${Math.max(6, Math.round((page.views / maxTopViews) * 100))}%`,
                                }}
                              />
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={cn(
                                "rounded-full px-2 py-0.5 text-[9px] font-semibold",
                                typeBadgeClass(page.type),
                              )}
                            >
                              {PAGE_TYPE_LABELS[page.type]}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-right text-xs font-semibold tabular-nums text-slate-800">
                            {formatNumber(page.views)}
                          </td>
                          <td className="px-4 py-3 text-right text-xs tabular-nums text-slate-500">
                            {formatNumber(page.visitors)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <div className="space-y-4">
              <BreakdownCard
                title="Perangkat"
                icon={MonitorSmartphone}
                items={data.devices}
                emptyText="Belum ada data perangkat."
                colorClass="bg-gradient-to-r from-violet-500 to-fuchsia-400"
              />
              <BreakdownCard
                title="Tipe halaman"
                icon={Globe}
                items={data.types}
                emptyText="Belum ada data tipe halaman."
                colorClass="bg-gradient-to-r from-blue-500 to-sky-400"
              />
            </div>
          </div>

          <section className="overflow-hidden rounded-2xl border border-slate-900/8 bg-white shadow-sm">
            <div className="flex items-center justify-between gap-3 border-b border-slate-900/6 px-4 py-4 sm:px-5">
              <div>
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Kunjungan terbaru
                </h2>
                <p className="mt-0.5 text-[11px] text-slate-400">
                  {Math.min(data.recent.length, 12)} kunjungan terakhir pada rentang ini
                </p>
              </div>
              <Clock className="h-4 w-4 text-slate-300" />
            </div>
            {data.recent.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-slate-400">
                Belum ada kunjungan tercatat.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-slate-900/6 bg-slate-50/60">
                      {["Waktu", "Halaman", "Pengunjung", "Perangkat", "Asal"].map((header) => (
                        <th
                          key={header}
                          scope="col"
                          className="px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.recent.map((visit) => (
                      <tr
                        key={visit.id}
                        className="border-b border-slate-900/5 last:border-0 hover:bg-slate-50/60"
                      >
                        <td className="whitespace-nowrap px-4 py-3 text-[11px] tabular-nums text-slate-500">
                          {formatVisitTime(visit.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <p className="max-w-[240px] truncate text-xs font-semibold text-slate-900">
                            {visit.title}
                          </p>
                          <p className="mt-0.5 max-w-[240px] truncate text-[10px] text-slate-400">
                            {visit.path}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] text-slate-600">
                              {visit.visitor}
                            </code>
                            {visit.signedIn && (
                              <span className="rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-semibold text-emerald-700">
                                Akun
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-[11px] text-slate-500">
                          {DEVICE_LABELS[visit.device] ?? DEVICE_LABELS.unknown}
                        </td>
                        <td className="max-w-[180px] truncate px-4 py-3 text-[11px] text-slate-500">
                          {referrerLabel(visit.referrer)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="flex items-start gap-3 rounded-2xl border border-slate-900/8 bg-white p-4 shadow-sm sm:p-5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Privasi pengunjung
                </h2>
                <Info className="h-3.5 w-3.5 text-slate-300" />
              </div>
              <p className="mt-1 text-[11.5px] leading-relaxed text-slate-500">
                Setiap kunjungan hanya mencatat jalur dan judul halaman, domain asal
                kunjungan, jenis perangkat kasar (ponsel, tablet, atau komputer), ID
                anonim acak yang tersimpan di localStorage peramban{" "}
                <code className="rounded bg-slate-100 px-1">ira-visitor-id</code>, serta
                ID akun bila pengunjung sedang masuk. Tidak ada alamat IP, user-agent
                lengkap, atau cookie pelacak yang disimpan. Data hanya bisa dibaca oleh
                admin melalui kebijakan RLS Supabase dan dapat dihapus kapan saja.
              </p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
