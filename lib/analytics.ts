/**
 * Analitik pengunjung yang ramah privasi.
 *
 * Yang disimpan hanya: jalur halaman, judul halaman, tipe halaman, asal
 * kunjungan (domain saja), jenis perangkat kasar, ID anonim acak dari
 * localStorage, dan ID akun bila pengunjung sedang masuk. Tidak ada alamat IP,
 * user-agent lengkap, atau data pribadi lain yang disimpan oleh aplikasi.
 */

export type PageType =
  | "beranda"
  | "materi"
  | "lab"
  | "berita"
  | "tentang"
  | "lainnya";

export const PAGE_TYPE_LABELS: Record<PageType, string> = {
  beranda: "Beranda",
  materi: "Materi",
  lab: "Lab Simulasi",
  berita: "Berita",
  tentang: "Tentang",
  lainnya: "Lainnya",
};

export const DEVICE_LABELS: Record<string, string> = {
  mobile: "Ponsel",
  tablet: "Tablet",
  desktop: "Komputer",
  unknown: "Tidak diketahui",
};

export const DEVICE_OPTIONS = ["mobile", "tablet", "desktop", "unknown"] as const;
export type DeviceType = (typeof DEVICE_OPTIONS)[number];

export const VISITOR_STORAGE_KEY = "ira-visitor-id";

/** Baris tabel public.page_views di Supabase. */
export type PageViewRow = {
  id: number;
  created_at: string;
  path: string;
  title: string | null;
  referrer: string | null;
  visitor_id: string | null;
  user_id: string | null;
  device: string | null;
};

export type DailyPoint = {
  date: string;
  label: string;
  views: number;
  visitors: number;
};

export type TopPage = {
  path: string;
  title: string;
  type: PageType;
  views: number;
  visitors: number;
};

export type RecentView = {
  id: number;
  createdAt: string;
  path: string;
  title: string;
  type: PageType;
  visitor: string;
  signedIn: boolean;
  device: string;
  referrer: string;
};

export type Breakdown = {
  key: string;
  label: string;
  count: number;
};

export type AnalyticsSummary = {
  configured: boolean;
  days: number;
  totalViews: number;
  uniqueVisitors: number;
  todayViews: number;
  series: DailyPoint[];
  topPages: TopPage[];
  recent: RecentView[];
  devices: Breakdown[];
  types: Breakdown[];
  generatedAt: string;
};

export function pageTypeFor(path: string): PageType {
  const clean = path.split(/[?#]/)[0];
  if (clean === "/" || clean === "") return "beranda";
  if (clean.startsWith("/materi")) return "materi";
  if (clean.startsWith("/simulasi")) return "lab";
  if (clean.startsWith("/berita")) return "berita";
  if (clean.startsWith("/tentang")) return "tentang";
  return "lainnya";
}

/**
 * Membersihkan jalur yang dikirim klien. Hanya jalur relatif situs publik
 * yang diterima; parameter `lab` pada /simulasi dipertahankan agar lab
 * terpopuler ikut terlihat di statistik.
 */
export function normalizeTrackedPath(input: unknown): string | null {
  if (typeof input !== "string") return null;
  let raw = input.trim();
  if (!raw) return null;
  if (raw.length > 400) return null;
  try {
    if (/^https?:\/\//i.test(raw)) raw = new URL(raw).href;
    const url = new URL(raw, "https://lokal.invalid");
    const path = url.pathname;
    if (!path.startsWith("/")) return null;
    if (
      path.startsWith("/admin") ||
      path.startsWith("/api") ||
      path.startsWith("/_next")
    ) {
      return null;
    }
    const lab = url.searchParams.get("lab");
    if (path === "/simulasi" && lab && /^[a-z-]{1,20}$/.test(lab)) {
      return `/simulasi?lab=${lab}`;
    }
    return path.slice(0, 180);
  } catch {
    return null;
  }
}

export function normalizeVisitorId(input: unknown): string | null {
  if (typeof input !== "string") return null;
  const value = input.trim();
  if (!/^[a-zA-Z0-9-]{8,64}$/.test(value)) return null;
  return value;
}

export function normalizeDevice(input: unknown): DeviceType | null {
  if (typeof input !== "string") return null;
  return (DEVICE_OPTIONS as readonly string[]).includes(input)
    ? (input as DeviceType)
    : null;
}

/** Asal kunjungan: hanya hostname (tanpa path/query) agar tetap anonim. */
export function normalizeReferrer(input: unknown): string {
  if (typeof input !== "string") return "langsung";
  const value = input.trim();
  if (!value || value === "internal" || value === "langsung") {
    return value === "internal" ? "internal" : "langsung";
  }
  try {
    const host = new URL(value).hostname.replace(/^www\./, "");
    return host.slice(0, 80) || "langsung";
  } catch {
    return "langsung";
  }
}

export function parseRangeDays(value: unknown): number {
  const number = Number(value);
  return number === 7 || number === 30 || number === 90 ? number : 30;
}

export function emptySummary(
  days: number,
  configured: boolean,
): AnalyticsSummary {
  return {
    configured,
    days,
    totalViews: 0,
    uniqueVisitors: 0,
    todayViews: 0,
    series: buildEmptySeries(days),
    topPages: [],
    recent: [],
    devices: [],
    types: [],
    generatedAt: new Date().toISOString(),
  };
}

function utcDayKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function utcDayStart(daysAgo: number): Date {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - daysAgo),
  );
}

function dayLabel(dateKey: string): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateKey;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function buildEmptySeries(days: number): DailyPoint[] {
  const points: DailyPoint[] = [];
  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const key = utcDayKey(utcDayStart(offset));
    points.push({ date: key, label: dayLabel(key), views: 0, visitors: 0 });
  }
  return points;
}

function visitorKey(row: PageViewRow): string {
  // Akun yang masuk dihitung sebagai satu pengunjung; tamu memakai ID anonim.
  return row.user_id ? `user:${row.user_id}` : `anon:${row.visitor_id ?? "tanpa-id"}`;
}

/**
 * Menghitung ringkasan dari daftar page view (sudah dibatasi rentang hari).
 * Fungsi murni agar mudah diuji dan dipakai di server.
 */
export function summarizePageViews(
  rows: PageViewRow[],
  days: number,
): AnalyticsSummary {
  const start = utcDayStart(days - 1);
  const startKey = utcDayKey(start);
  const todayKey = utcDayKey(new Date());

  const seriesMap = new Map<string, { views: number; visitors: Set<string> }>();
  for (const point of buildEmptySeries(days)) {
    seriesMap.set(point.date, { views: 0, visitors: new Set() });
  }

  const allVisitors = new Set<string>();
  const todayVisitors = new Set<string>();
  let totalViews = 0;
  let todayViews = 0;

  const pageMap = new Map<
    string,
    { views: number; visitors: Set<string>; title: string; type: PageType }
  >();
  const deviceCounts = new Map<string, number>();
  const typeCounts = new Map<PageType, number>();

  for (const row of rows) {
    if (!row || typeof row.path !== "string") continue;
    const created = new Date(row.created_at);
    if (Number.isNaN(created.getTime())) continue;
    const dayKey = utcDayKey(created);
    if (dayKey < startKey) continue;

    const key = visitorKey(row);
    totalViews += 1;
    allVisitors.add(key);

    const bucket = seriesMap.get(dayKey);
    if (bucket) {
      bucket.views += 1;
      bucket.visitors.add(key);
    }

    if (dayKey === todayKey) {
      todayViews += 1;
      todayVisitors.add(key);
    }

    const type = pageTypeFor(row.path);
    typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);

    const page = pageMap.get(row.path) ?? {
      views: 0,
      visitors: new Set<string>(),
      title: "",
      type,
    };
    page.views += 1;
    page.visitors.add(key);
    if (row.title) page.title = row.title;
    pageMap.set(row.path, page);

    const device =
      row.device && row.device in DEVICE_LABELS ? row.device : "unknown";
    deviceCounts.set(device, (deviceCounts.get(device) ?? 0) + 1);
  }

  const series: DailyPoint[] = Array.from(seriesMap.entries()).map(
    ([date, value]) => ({
      date,
      label: dayLabel(date),
      views: value.views,
      visitors: value.visitors.size,
    }),
  );

  const topPages: TopPage[] = Array.from(pageMap.entries())
    .map(([path, value]) => ({
      path,
      title: value.title || path,
      type: value.type,
      views: value.views,
      visitors: value.visitors.size,
    }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, 8);

  const recent: RecentView[] = [...rows]
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    )
    .slice(0, 12)
    .map((row) => ({
      id: row.id,
      createdAt: row.created_at,
      path: row.path,
      title: row.title || row.path,
      type: pageTypeFor(row.path),
      visitor: row.visitor_id ? row.visitor_id.slice(0, 8) : "—",
      signedIn: Boolean(row.user_id),
      device: row.device ?? "unknown",
      referrer: row.referrer || "langsung",
    }));

  const devices: Breakdown[] = Array.from(deviceCounts.entries())
    .map(([key, count]) => ({
      key,
      label: DEVICE_LABELS[key] ?? DEVICE_LABELS.unknown,
      count,
    }))
    .sort((a, b) => b.count - a.count);

  const types: Breakdown[] = Array.from(typeCounts.entries())
    .map(([key, count]) => ({
      key,
      label: PAGE_TYPE_LABELS[key],
      count,
    }))
    .sort((a, b) => b.count - a.count);

  return {
    configured: true,
    days,
    totalViews,
    uniqueVisitors: allVisitors.size,
    todayViews,
    series,
    topPages,
    recent,
    devices,
    types,
    generatedAt: new Date().toISOString(),
  };
}
