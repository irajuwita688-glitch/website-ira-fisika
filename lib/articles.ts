import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createPublicClient } from "@/lib/supabase/public";

export type ArticleBlock = {
  heading?: string;
  paragraphs: string[];
  bullets?: string[];
};

export type ArticleAccent = "cool" | "warm" | "mixed";

export type ArticleIcon =
  | "sparkles"
  | "flask"
  | "book"
  | "history"
  | "train"
  | "globe";

export type Article = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  tags: string[];
  author: string;
  /** Tanggal terbit format ISO (YYYY-MM-DD). */
  publishedAt: string;
  readingTime: number;
  accent: ArticleAccent;
  icon: ArticleIcon;
  /** true untuk artikel bawaan yang masih berupa contoh. */
  isPlaceholder?: boolean;
  content: ArticleBlock[];
};

export const ARTICLE_CATEGORIES = [
  "Fenomena",
  "Eksperimen",
  "Tips Belajar",
  "Sejarah",
] as const;

/**
 * Artikel contoh (placeholder). Ganti atau tambah lewat panel Admin → Artikel
 * setelah Supabase dikonfigurasi, atau langsung di berkas ini.
 */
export const staticArticles: Article[] = [
  {
    slug: "mengapa-pagi-hari-terasa-dingin",
    title: "Mengapa Pagi Hari Terasa Dingin Padahal Matahari Sudah Terbit?",
    excerpt:
      "Udara pagi terasa menusuk kulit meski matahari baru muncul. Ternyata penjelasannya dekat dengan konsep radiasi dan konveksi.",
    category: "Fenomena",
    tags: ["radiasi", "konveksi", "suhu udara"],
    author: "Ira Juwita",
    publishedAt: "2026-12-18",
    readingTime: 4,
    accent: "cool",
    icon: "sparkles",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Pernah bangun pagi lalu bertanya, kenapa udara terasa lebih dingin dibanding siang hari, padahal matahari sudah terlihat? Jawabannya bukan sekadar “karena belum panas”. Ada beberapa proses perpindahan kalor yang bekerja bersamaan.",
          "Pada malam hari, tanah dan udara melepaskan kalor ke langit lewat radiasi. Karena tidak ada sinar matahari yang menggantikan kalor tersebut, suhu permukaan bumi turun sampai titik terendahnya menjelang matahari terbit.",
        ],
      },
      {
        heading: "Peran radiasi dan konveksi",
        paragraphs: [
          "Saat matahari mulai menyinari bumi, energi panas diterima permukaan melalui radiasi. Namun udara di sekitar kita tidak langsung menghangat: udara adalah penghantar panas yang buruk. Udara baru terasa hangat setelah permukaan tanah memanas dan memanaskan lapisan udara di dekatnya, lalu udara panas itu naik lewat konveksi.",
          "Itulah sebabnya pukul 05.00–06.00 sering menjadi waktu paling dingin, sementara puncak panas baru terasa beberapa jam setelah tengah hari.",
        ],
        bullets: [
          "Malam: bumi memancarkan radiasi ke langit sehingga permukaan mendingin.",
          "Pagi: sinar matahari mulai menghangatkan tanah, tetapi udara belum sempat menghangat.",
          "Siang: konveksi membawa udara hangat naik dan menyebar ke seluruh ruangan.",
        ],
      },
      {
        heading: "Coba di lab",
        paragraphs: [
          "Buka lab Radiasi di halaman Lab Simulasi, lalu ubah suhu sumber dan jarak pelat. Perhatikan bagaimana laju kalor yang diserap berubah sangat cepat ketika suhu dinaikkan — inilah hukum Stefan–Boltzmann yang juga berlaku pada bumi dan matahari.",
        ],
      },
    ],
  },
  {
    slug: "eksperimen-konduksi-sendok-di-rumah",
    title: "Eksperimen Sederhana: Mengapa Gagang Sendok Logam Cepat Panas?",
    excerpt:
      "Dengan tiga sendok dari bahan berbeda dan secangkir air panas, kamu bisa membuktikan konsep konduksi dalam lima menit.",
    category: "Eksperimen",
    tags: ["konduksi", "konduktor", "isolator"],
    author: "Ira Juwita",
    publishedAt: "2026-12-12",
    readingTime: 5,
    accent: "warm",
    icon: "flask",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Konduksi adalah perpindahan kalor melalui zat tanpa disertai perpindahan partikelnya. Untuk melihatnya langsung, kamu hanya perlu alat-alat yang ada di dapur.",
        ],
        bullets: [
          "Tiga sendok: logam (stainless steel), plastik, dan kayu.",
          "Secangkir air panas dan tiga potong mentega atau cokelat kecil.",
          "Stopwatch atau timer ponsel.",
        ],
      },
      {
        heading: "Langkah percobaan",
        paragraphs: [
          "Oleskan sedikit mentega di ujung gagang tiap sendok, lalu letakkan bagian mangkuk sendok ke dalam air panas. Amati sendok mana yang membuat mentega meleleh lebih dulu.",
        ],
      },
      {
        heading: "Apa yang terjadi?",
        paragraphs: [
          "Sendok logam akan melelehkan mentega paling cepat karena memiliki konduktivitas termal (k) paling besar. Partikel logam bergetar dan memindahkan energi ke partikel tetangganya dengan cepat. Sebaliknya, kayu dan plastik adalah isolator dengan k kecil sehingga gagangnya tetap dingin lebih lama.",
          "Ingin membandingkan angka k untuk tembaga, aluminium, besi, kaca, plastik, dan kayu? Coba lab Konduksi 3D di halaman Lab Simulasi!",
        ],
      },
    ],
  },
  {
    slug: "tips-mengerjakan-soal-asas-black",
    title: "5 Langkah Jitu Mengerjakan Soal Asas Black Tanpa Panik",
    excerpt:
      "Soal pencampuran zat sering membingungkan karena banyak variabel. Ikuti urutan ini agar perhitunganmu selalu rapi.",
    category: "Tips Belajar",
    tags: ["asas black", "soal", "strategi belajar"],
    author: "Ira Juwita",
    publishedAt: "2026-12-05",
    readingTime: 6,
    accent: "mixed",
    icon: "book",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Asas Black berbunyi: kalor yang dilepas oleh benda yang lebih panas sama dengan kalor yang diterima benda yang lebih dingin, selama tidak ada kalor yang hilang ke lingkungan. Kuncinya adalah mengenali peran setiap zat sebelum mulai menghitung.",
        ],
      },
      {
        heading: "Urutan pengerjaan",
        paragraphs: [
          "Gunakan langkah berikut setiap kali bertemu soal pencampuran:",
        ],
        bullets: [
          "1. Tulis yang diketahui: massa (ubah ke kg), suhu awal, dan kalor jenis tiap zat.",
          "2. Tentukan zat mana yang melepas kalor (suhu lebih tinggi) dan mana yang menerima.",
          "3. Tulis persamaan Q_lepas = Q_terima, lalu masukkan m · c · ΔT.",
          "4. Selesaikan untuk suhu akhir T_e.",
          "5. Periksa kewajaran jawaban: T_e harus berada di antara kedua suhu awal.",
        ],
      },
      {
        heading: "Latihan mandiri",
        paragraphs: [
          "Buka lab Asas Black 3D untuk mengecek hasil hitunganmu. Ubah massa dan suhu, lalu bandingkan nilai T_e yang dihitung dengan suhu kesetimbangan pada simulasi. Jika sudah sama, kamu siap mengerjakan soal tanpa alat bantu!",
        ],
      },
    ],
  },
  {
    slug: "sejarah-singkat-termometer",
    title: "Sejarah Singkat Termometer: Dari Galileo hingga Skala Celsius",
    excerpt:
      "Termometer hari ini melewati perjalanan panjang. Mengenal sejarahnya membuat skala suhu tidak lagi terasa seperti hafalan.",
    category: "Sejarah",
    tags: ["termometer", "sejarah", "skala suhu"],
    author: "Ira Juwita",
    publishedAt: "2026-11-28",
    readingTime: 5,
    accent: "cool",
    icon: "history",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Pada akhir abad ke-16, Galileo Galilei dikenal mengembangkan termoskop, sebuah tabung berisi zat cair yang naik-turunnya dipengaruhi suhu. Alat itu belum memiliki skala yang baku, sehingga hasil pengukuran belum bisa dibandingkan antarorang.",
          "Fahrenheit (1714) kemudian membuat termometer raksa dengan skala yang lebih teratur. Pada 1742, Anders Celsius memperkenalkan skala dengan titik beku 0 dan titik didih 100 derajat, yang kita pakai hingga sekarang.",
        ],
      },
      {
        heading: "Mengapa ada beberapa skala?",
        paragraphs: [
          "Setiap skala hanya kesepakatan titik acuan. Skala Kelvin, yang diusulkan Lord Kelvin pada abad ke-19, menetapkan nol mutlak sebagai titik nol sehingga sering dipakai dalam sains. Skala Réaumur sempat populer di Eropa sebelum digantikan Celsius.",
          "Memahami cara konversinya jauh lebih mudah daripada menghafal. Karena itu, lab Termometer 3D memungkinkanmu mengubah satu suhu dan melihat keempat skala bergerak bersamaan.",
        ],
      },
    ],
  },
  {
    slug: "mengapa-rel-kereta-bercelah",
    title: "Mengapa Rel Kereta Api Memiliki Celah di Setiap Sambungannya?",
    excerpt:
      "Celah kecil di antara batang rel bukan kelemahan konstruksi, melainkan ruang untuk pemuaian yang menyelamatkan perjalanan kereta.",
    category: "Fenomena",
    tags: ["pemuaian", "rel kereta", "bimetal"],
    author: "Ira Juwita",
    publishedAt: "2026-11-20",
    readingTime: 4,
    accent: "warm",
    icon: "train",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Batang rel baja memuai ketika suhunya naik. Untuk rel sepanjang 50 m dengan koefisien muai baja sekitar 11 × 10⁻⁶/°C, kenaikan suhu 40 °C sudah membuat tiap rel bertambah panjang sekitar 2,2 cm.",
          "Jika tidak ada celah di sambungan, pemuaian ini menimbulkan tegangan raksasa yang dapat membengkokkan rel — fenomena yang dikenal sebagai tekuk rel (buckling).",
        ],
      },
      {
        heading: "Dari rel ke setrika listrik",
        paragraphs: [
          "Prinsip yang sama dipakai pada strip bimetal: dua logam dengan koefisien muai berbeda disatukan. Ketika dipanaskan, logam dengan α lebih besar memanjang lebih dulu sehingga strip melengkung. Lengkungan ini bisa dipakai sebagai sakelar otomatis pada setrika, termostat, dan alarm kebakaran.",
          "Uji sendiri di lab Pemuaian 3D: pilih bahan rel, atur ΔT, dan temukan bahan yang membuat celah muai habis paling cepat.",
        ],
      },
    ],
  },
  {
    slug: "kalor-dan-pemanasan-global",
    title: "Menghubungkan Kalor dengan Isu Pemanasan Global",
    excerpt:
      "Konsep kalor jenis dan efek rumah kaca membantu kita memahami mengapa laut berperan besar dalam mengatur suhu bumi.",
    category: "Fenomena",
    tags: ["kalor jenis", "lingkungan", "efek rumah kaca"],
    author: "Ira Juwita",
    publishedAt: "2026-11-12",
    readingTime: 5,
    accent: "mixed",
    icon: "globe",
    isPlaceholder: true,
    content: [
      {
        paragraphs: [
          "Air memiliki kalor jenis yang sangat besar, sekitar 4.200 J/kg·°C — hampir lima kali kalor jenis aluminium dan sepuluh kali kalor jenis tembaga. Artinya, untuk menaikkan suhu 1 kg air sebesar 1 °C dibutuhkan energi yang jauh lebih banyak.",
          "Sifat inilah yang membuat laut berperan sebagai “penyimpan panas” raksasa di bumi. Laut menyerap banyak kalor tanpa mengalami kenaikan suhu yang drastis, sehingga iklim di sekitar wilayah pesisir lebih stabil dibanding daratan.",
        ],
      },
      {
        heading: "Efek rumah kaca dan radiasi",
        paragraphs: [
          "Gas rumah kaca di atmosfer menahan sebagian radiasi inframerah yang dipancarkan bumi. Semakin tinggi konsentrasinya, semakin banyak kalor yang terperangkap. Konsep radiasi dan emisivitas pada hukum Stefan–Boltzmann membantu ilmuwan menghitung keseimbangan energi bumi.",
          "Kamu bisa bereksperimen dengan suhu sumber dan jenis permukaan di lab Radiasi 3D untuk melihat bagaimana daya yang diserap berubah.",
        ],
      },
    ],
  },
];

const ARTICLE_COLUMNS =
  "slug, title, excerpt, category, tags, author, reading_time, accent, icon, content, published_at";

export type ArticleRow = {
  id?: string;
  slug: string;
  title: string;
  excerpt: string | null;
  category: string | null;
  tags: string[] | null;
  author: string | null;
  reading_time: number | null;
  accent: string | null;
  icon: string | null;
  content: unknown;
  status?: string | null;
  published_at: string | null;
  created_at?: string | null;
};

const ACCENTS: ArticleAccent[] = ["cool", "warm", "mixed"];
const ICONS: ArticleIcon[] = ["sparkles", "flask", "book", "history", "train", "globe"];

function isArticleBlock(value: unknown): value is ArticleBlock {
  if (!value || typeof value !== "object") return false;
  const block = value as Record<string, unknown>;
  if (!Array.isArray(block.paragraphs)) return false;
  if (!block.paragraphs.every((p) => typeof p === "string")) return false;
  if (
    block.bullets !== undefined &&
    (!Array.isArray(block.bullets) || !block.bullets.every((b) => typeof b === "string"))
  ) {
    return false;
  }
  return block.heading === undefined || typeof block.heading === "string";
}

export function mapArticleRow(row: ArticleRow): Article | null {
  if (!row.slug || !row.title) return null;
  const content = Array.isArray(row.content)
    ? row.content.filter(isArticleBlock)
    : [];
  const plainText = content
    .flatMap((block) => [block.heading ?? "", ...block.paragraphs, ...(block.bullets ?? [])])
    .join(" ");
  const words = plainText.split(/\s+/).filter(Boolean).length;
  const accent = ACCENTS.includes(row.accent as ArticleAccent)
    ? (row.accent as ArticleAccent)
    : "cool";
  const icon = ICONS.includes(row.icon as ArticleIcon)
    ? (row.icon as ArticleIcon)
    : "book";
  return {
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? "",
    category: row.category ?? ARTICLE_CATEGORIES[0],
    tags: Array.isArray(row.tags) ? row.tags : [],
    author: row.author ?? "Ira Juwita",
    publishedAt: (row.published_at ?? new Date().toISOString()).slice(0, 10),
    readingTime: row.reading_time ?? Math.max(1, Math.round(words / 180)),
    accent,
    icon,
    content,
  };
}

const byNewest = (a: Article, b: Article) =>
  b.publishedAt.localeCompare(a.publishedAt);

/** Artikel terbit: gabungan Supabase (bila ada) dan artikel contoh bawaan. */
export async function getPublishedArticles(): Promise<Article[]> {
  const fallback = [...staticArticles].sort(byNewest);
  if (!isSupabaseConfigured) return fallback;

  try {
    const supabase = createPublicClient();
    if (!supabase) return fallback;
    // Ambil semua baris: artikel Supabase yang terbit menggantikan artikel
    // contoh dengan slug sama, sedangkan versi draf menyembunyikannya.
    const { data, error } = await supabase
      .from("articles")
      .select(ARTICLE_COLUMNS)
      .order("published_at", { ascending: false });
    if (error || !data) return fallback;

    const rows = data as unknown as ArticleRow[];
    const overriddenSlugs = new Set(rows.map((row) => row.slug));
    const remote = rows
      .filter((row) => row.status === "published")
      .map(mapArticleRow)
      .filter((item): item is Article => item !== null)
      .sort(byNewest);
    const seen = new Set(remote.map((item) => item.slug));
    return [
      ...remote,
      ...fallback.filter(
        (item) => !seen.has(item.slug) && !overriddenSlugs.has(item.slug),
      ),
    ];
  } catch {
    return fallback;
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | null> {
  const articles = await getPublishedArticles();
  return articles.find((article) => article.slug === slug) ?? null;
}

export function formatArticleDate(iso: string) {
  const date = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
