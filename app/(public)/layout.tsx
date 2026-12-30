import { AiraAssistant } from "@/components/aira/aira-assistant";
import { AnalyticsTracker } from "@/components/analytics-tracker";
import { ContactProvider } from "@/components/contact/contact-provider";
import { LearningProvider } from "@/components/learning-provider";
import { ProfessorProvider } from "@/components/professor/professor-provider";
import { SearchPalette, type SearchItem } from "@/components/search-palette";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getPublishedArticles } from "@/lib/articles";
import { getPublishedMaterials } from "@/lib/content";

const LAB_ITEMS: SearchItem[] = [
  {
    type: "lab",
    title: "Lab Termometer 3D",
    subtitle: "C, R, F, K · pilih zat pengisi",
    href: "/simulasi?lab=thermo",
    keywords: "suhu skala celsius fahrenheit kelvin reamur termometer raksa alkohol",
  },
  {
    type: "lab",
    title: "Lab Pemuaian 3D",
    subtitle: "Celah rel kereta & strip bimetal",
    href: "/simulasi?lab=expansion",
    keywords: "muai panjang luas volume rel bimetal termostat",
  },
  {
    type: "lab",
    title: "Lab Asas Black 3D",
    subtitle: "Pencampuran zat + grafik suhu",
    href: "/simulasi?lab=black",
    keywords: "pencampuran kesetimbangan termal kalorimeter suhu campuran",
  },
  {
    type: "lab",
    title: "Lab Konduksi 3D",
    subtitle: "Balapan hantaran panas antar logam",
    href: "/simulasi?lab=conduction",
    keywords: "konduksi konduktor isolator hantaran termal tembaga besi kayu",
  },
  {
    type: "lab",
    title: "Lab Konveksi 3D",
    subtitle: "Arus zat cair saat dipanaskan",
    href: "/simulasi?lab=convection",
    keywords: "konveksi arus angin laut asap massa jenis",
  },
  {
    type: "lab",
    title: "Lab Radiasi 3D",
    subtitle: "Stefan–Boltzmann · warna permukaan",
    href: "/simulasi?lab=radiation",
    keywords: "radiasi emisivitas stefan boltzmann warna hitam perak",
  },
  {
    type: "lab",
    title: "Eksperimen Pemanasan",
    subtitle: "Suhu & gerak partikel (2D)",
    href: "/simulasi?lab=heating",
    keywords: "pemanasan api partikel suhu energi kinetik",
  },
  {
    type: "lab",
    title: "Eksperimen Pencampuran",
    subtitle: "Asas Black (2D)",
    href: "/simulasi?lab=mixing",
    keywords: "pencampuran air panas dingin kesetimbangan",
  },
  {
    type: "lab",
    title: "Eksperimen Es Mencair",
    subtitle: "Kalor lebur (2D)",
    href: "/simulasi?lab=ice",
    keywords: "es melebur kalor lebur es teh suhu 0",
  },
];

const PAGE_ITEMS: SearchItem[] = [
  {
    type: "halaman",
    title: "Beranda",
    subtitle: "Halaman utama",
    href: "/",
    keywords: "home depan utama",
  },
  {
    type: "halaman",
    title: "Materi",
    subtitle: "Semua modul Suhu dan Kalor",
    href: "/materi",
    keywords: "modul bab belajar ringkasan",
  },
  {
    type: "halaman",
    title: "Lab Simulasi",
    subtitle: "Enam lab 3D dan tiga eksperimen 2D",
    href: "/simulasi",
    keywords: "simulasi praktikum laboratorium virtual",
  },
  {
    type: "halaman",
    title: "Berita",
    subtitle: "Artikel fisika & tips belajar",
    href: "/berita",
    keywords: "artikel kabar informasi",
  },
  {
    type: "halaman",
    title: "Tentang",
    subtitle: "Profil, visi misi, dan kontak Ira Juwita",
    href: "/tentang",
    keywords: "profil ira juwita kontak penulis guru",
  },
];

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [materials, articles] = await Promise.all([
    getPublishedMaterials(),
    getPublishedArticles(),
  ]);

  const searchItems: SearchItem[] = [
    ...materials.map<SearchItem>((material) => ({
      type: "materi",
      title: material.title,
      subtitle: `${material.category} · ${material.readingTime} menit baca`,
      href: `/materi/${material.slug}`,
      keywords: `${material.summary} ${material.tags.join(" ")}`,
    })),
    ...LAB_ITEMS,
    ...articles.map<SearchItem>((article) => ({
      type: "artikel",
      title: article.title,
      subtitle: `${article.category} · ${article.readingTime} menit baca`,
      href: `/berita/${article.slug}`,
      keywords: `${article.excerpt} ${article.tags.join(" ")}`,
    })),
    ...PAGE_ITEMS,
  ];

  return (
    <ContactProvider>
      <LearningProvider>
        <ProfessorProvider>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </div>
          <SearchPalette items={searchItems} />
          <AiraAssistant />
          <AnalyticsTracker />
        </ProfessorProvider>
      </LearningProvider>
    </ContactProvider>
  );
}
