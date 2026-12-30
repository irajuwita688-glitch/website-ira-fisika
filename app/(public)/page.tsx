import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  BrainCircuit,
  Check,
  Clock,
  GraduationCap,
  LineChart,
  Mail,
  Search,
  Sparkles,
  Target,
  Thermometer,
  Waves,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Hero } from "@/components/hero";
import { MaterialCard } from "@/components/material-card";
import { ArticleCover } from "@/components/news-explorer";
import { ProfessorGreeter } from "@/components/professor/professor-greeter";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { ThermalScale } from "@/components/thermal-scale";
import {
  formatArticleDate,
  getPublishedArticles,
  type Article,
} from "@/lib/articles";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getPublishedMaterials } from "@/lib/content";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

const features = [
  {
    icon: BookOpen,
    title: "Materi runtut & ramah",
    text: "Dari konsep dasar sampai lanjutan, ditulis dengan bahasa sehari-hari dan rumus yang diturunkan langkah demi langkah.",
    tone: "bg-blue-50 text-blue-600",
  },
  {
    icon: Thermometer,
    title: "6 lab simulasi 3D",
    text: "Termometer, pemuaian, Asas Black, konduksi, konveksi, dan radiasi — lengkap dengan slider, pilihan bahan, dan misi.",
    tone: "bg-orange-50 text-orange-600",
  },
  {
    icon: BrainCircuit,
    title: "Prof. Kalor 3D",
    text: "Maskot interaktif yang menyapa, memuji saat kamu berhasil, menyemangati saat belum tepat, dan memberi tips saat diklik.",
    tone: "bg-violet-50 text-violet-600",
  },
  {
    icon: LineChart,
    title: "Data real-time",
    text: "Grafik suhu, kalor, dan laju hantaran berubah langsung saat kamu menggeser variabel — seperti laboratorium sungguhan.",
    tone: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Target,
    title: "Kuis dengan umpan balik",
    text: "Uji pemahaman di akhir setiap modul. Jawaban langsung dinilai dengan penjelasan, bukan sekadar benar atau salah.",
    tone: "bg-red-50 text-red-600",
  },
  {
    icon: Bookmark,
    title: "Progres & bookmark",
    text: "Tandai modul favorit, lacak materi yang sudah dibaca, dan lihat kemajuan belajarmu tersimpan di perangkat ini.",
    tone: "bg-amber-50 text-amber-600",
  },
];

const labHighlights = [
  {
    id: "thermo",
    icon: Thermometer,
    title: "Termometer",
    text: "C, F, K, dan Réaumur bergerak bersamaan. Pilih raksa atau alkohol.",
    tone: "from-blue-600 to-cyan-500",
  },
  {
    id: "expansion",
    icon: Waves,
    title: "Pemuaian",
    text: "Rel kereta & strip bimetal yang melengkung saat dipanaskan.",
    tone: "from-orange-500 to-amber-400",
  },
  {
    id: "black",
    icon: LineChart,
    title: "Asas Black",
    text: "Campurkan dua zat dan ikuti grafik suhu-waktu secara real-time.",
    tone: "from-violet-600 to-fuchsia-500",
  },
  {
    id: "conduction",
    icon: Thermometer,
    title: "Konduksi",
    text: "Bandingkan enam bahan dari tembaga sampai kayu.",
    tone: "from-red-600 to-orange-500",
  },
  {
    id: "convection",
    icon: Waves,
    title: "Konveksi",
    text: "Amati arus panas naik di tengah dan dingin turun di tepi.",
    tone: "from-sky-600 to-blue-500",
  },
  {
    id: "radiation",
    icon: Sparkles,
    title: "Radiasi",
    text: "Uji hukum Stefan–Boltzmann dengan suhu, jarak, dan warna permukaan.",
    tone: "from-amber-500 to-yellow-400",
  },
];

export default async function HomePage() {
  const [allMaterials, articles] = await Promise.all([
    getPublishedMaterials(),
    getPublishedArticles(),
  ]);
  const latestArticles: Article[] = articles.slice(0, 3);
  const firstMaterial = allMaterials[0];

  return (
    <>
      <ProfessorGreeter />
      <Hero materialCount={allMaterials.length} labCount={9} />

      <ThermalScale />

      <section id="fitur" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Fitur utama"
            title={
              <>
                Semua yang kamu butuhkan untuk{" "}
                <span className="text-gradient-cool">paham Suhu &amp; Kalor</span>.
              </>
            }
            description="Belajar tidak berhenti di membaca. Setiap fitur dirancang untuk membuat konsep terasa nyata dan mudah diingat."
          />
        </Reveal>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Reveal key={feature.title} delay={index * 0.05} className="h-full">
                <div className="group h-full rounded-[28px] border border-slate-900/8 bg-white/80 p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-soft">
                  <span
                    className={`grid h-11 w-11 place-items-center rounded-2xl ${feature.tone}`}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {feature.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section id="materi" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Ruang materi"
            title={
              <>
                Mulai dari konsep yang{" "}
                <span className="text-gradient-cool">paling dekat</span>.
              </>
            }
            description={`${allMaterials.length} modul Suhu dan Kalor disusun bertahap: dari memahami apa yang diukur termometer sampai menghitung perpindahan kalor.`}
            action={
              <Link
                href="/materi"
                className="group inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900/25"
              >
                Lihat semua materi
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {allMaterials.slice(0, 3).map((material, index) => (
            <Reveal key={material.slug} delay={index * 0.08} className="h-full">
              <MaterialCard material={material} index={index} />
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.1}>
          <div className="mt-5 grid gap-4 rounded-[28px] border border-slate-900/8 bg-white/70 p-5 backdrop-blur sm:grid-cols-3 sm:p-6">
            {[
              {
                step: "01",
                title: "Konsep dulu, rumus kemudian",
                text: "Setiap modul dibuka dengan fenomena yang bisa diamati dan analogi sehari-hari.",
              },
              {
                step: "02",
                title: "Rumus diturunkan, bukan dihafal",
                text: "Persamaan muncul dari penalaran, lengkap dengan contoh soal dan kuis.",
              },
              {
                step: "03",
                title: "Langsung diuji di simulasi",
                text: "Setiap materi tersambung ke lab virtual dan mini simulasi terkait.",
              },
            ].map((item) => (
              <div key={item.step} className="flex gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-900 text-[10px] font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="simulasi" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[40px] border border-slate-900/8 bg-white/60 px-5 py-10 backdrop-blur sm:px-8 sm:py-12 lg:px-12">
          <div className="pointer-events-none absolute -left-16 top-0 h-64 w-64 rounded-full bg-blue-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-orange-300/25 blur-3xl" />

          <div className="relative">
            <Reveal>
              <SectionHeading
                eyebrow="Lab simulasi 3D"
                title={
                  <>
                    Rasakan kalor, bukan hanya membaca{" "}
                    <span className="text-gradient-warm">rumusnya</span>.
                  </>
                }
                description="Enam laboratorium 3D interaktif bisa diputar dan diperbesar. Geser slider, pilih bahan, jalankan pemanas, dan selesaikan misi untuk memahami konsep yang paling sering membingungkan."
                action={
                  <Link
                    href="/simulasi"
                    className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    <Sparkles className="h-4 w-4" />
                    Buka semua lab
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                }
              />
            </Reveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {labHighlights.map((lab, index) => {
                const Icon = lab.icon;
                return (
                  <Reveal key={lab.id} delay={index * 0.06} className="h-full">
                    <Link
                      href={`/simulasi?lab=${lab.id}`}
                      className="group flex h-full flex-col rounded-[26px] border border-slate-900/8 bg-white/85 p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:shadow-soft"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={`grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br ${lab.tone} text-white shadow-sm`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full border border-slate-900/8 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
                          3D
                        </span>
                      </div>
                      <h3 className="mt-4 font-display text-base font-bold text-slate-900 group-hover:text-blue-700">
                        {lab.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-slate-600">
                        {lab.text}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-[11px] font-semibold text-slate-800 group-hover:text-blue-700">
                        Buka lab
                        <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  </Reveal>
                );
              })}
            </div>

            <Reveal delay={0.1}>
              <div className="mt-5 flex flex-col items-start gap-3 rounded-[24px] border border-slate-900/8 bg-white/70 px-4 py-3.5 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
                <p>
                  Masih ada 3 eksperimen 2D klasik: pemanasan air, pencampuran
                  zat, dan es mencair.
                </p>
                <Link
                  href="/simulasi?lab=heating"
                  className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-slate-800 transition hover:text-blue-700"
                >
                  Coba eksperimen 2D
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="berita" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Berita & artikel"
            title={
              <>
                Bacaan ringan seputar{" "}
                <span className="text-gradient-warm">fisika sehari-hari</span>.
              </>
            }
            description="Fenomena di sekitar kita, ide eksperimen rumah, dan tips belajar yang bisa langsung dipraktikkan."
            action={
              <Link
                href="/berita"
                className="group inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:border-slate-900/25"
              >
                Semua artikel
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {latestArticles.map((article, index) => (
            <Reveal key={article.slug} delay={index * 0.08} className="h-full">
              <Link
                href={`/berita/${article.slug}`}
                className="group flex h-full flex-col overflow-hidden rounded-[28px] border border-slate-900/8 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-blue-200 hover:shadow-soft"
              >
                <ArticleCover article={article} className="h-36" />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center gap-3 text-[11px] text-slate-500">
                    <span className="font-semibold uppercase tracking-[0.12em] text-blue-600">
                      {article.category}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {article.readingTime} menit
                    </span>
                  </div>
                  <h3 className="mt-2.5 font-display text-base font-bold leading-snug text-slate-900 group-hover:text-blue-700">
                    {article.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 flex-1 text-xs leading-relaxed text-slate-600">
                    {article.excerpt}
                  </p>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-900/6 pt-3 text-[11px] text-slate-500">
                    <span>{formatArticleDate(article.publishedAt)}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                      Baca
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
        <p className="mt-4 text-center text-[11px] text-slate-500">
          Artikel bertanda “Artikel contoh” adalah placeholder yang dapat diganti
          melalui panel Admin → Artikel.
        </p>
      </section>

      <section id="tentang" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="grid items-center gap-8 overflow-hidden rounded-[36px] border border-slate-900/8 bg-white/70 p-5 backdrop-blur sm:p-7 lg:grid-cols-[280px_1fr] lg:gap-10">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-[280px] overflow-hidden rounded-[28px] border border-white/80 bg-gradient-to-br from-blue-600 via-violet-500 to-orange-500 p-1 shadow-soft">
              <div className="relative h-full overflow-hidden rounded-[24px] bg-slate-900">
                <Image
                  src="/ira-juwita.png"
                  alt="Ira Juwita, mahasiswa Pendidikan Fisika Universitas Nurul Huda"
                  fill
                  sizes="280px"
                  className="object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4">
                  <p className="font-display text-lg font-bold text-white">Ira Juwita</p>
                  <p className="text-[11px] text-white/70">Pendidikan Fisika · UNH</p>
                </div>
              </div>
            </div>

            <div>
              <SectionHeading
                eyebrow="Tentang Ira"
                title={
                  <>
                    Percaya bahwa kelas fisika harus terasa{" "}
                    <span className="text-gradient-warm">hidup</span>.
                  </>
                }
                description="Saya Ira Juwita, mahasiswa Pendidikan Fisika Universitas Nurul Huda. Ruang ini saya bangun sebagai jembatan: materi yang runtut, bahasa yang ramah, dan simulasi yang membuat siswa bisa melihat sendiri apa yang terjadi ketika suhu berubah atau kalor berpindah."
              />

              <div className="mt-5 flex flex-wrap gap-2.5">
                {[
                  "Materi runtut & mudah diikuti",
                  "Simulasi untuk konsep abstrak",
                  "Media ajar siap pakai di kelas",
                ].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/8 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
                  >
                    <Check className="h-3.5 w-3.5 text-emerald-500" strokeWidth={3} />
                    {item}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/tentang"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <GraduationCap className="h-4 w-4" />
                  Profil lengkap & visi-misi
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/tentang"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
                >
                  <Mail className="h-4 w-4" />
                  Sapa saya
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[36px] border border-slate-900/8 bg-gradient-to-br from-blue-600 via-violet-500 to-orange-500 px-6 py-12 text-center sm:px-10 sm:py-16">
            <div className="absolute inset-0 bg-grid opacity-15" />
            <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -right-10 h-64 w-64 rounded-full bg-amber-200/30 blur-3xl" />

            <div className="relative mx-auto max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white backdrop-blur">
                <Sparkles className="h-3 w-3" />
                Mulai dari mana saja
              </span>
              <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-[2.75rem]">
                Siap membuat kelas fisika lebih hangat?
              </h2>
              <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
                Buka modul pertama, nyalakan pemanas virtual, dan biarkan rasa
                penasaran bekerja. Semua bisa diakses langsung dari browser.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href={
                    firstMaterial
                      ? `/materi/${firstMaterial.slug}`
                      : "/materi"
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  <BookOpen className="h-4 w-4" />
                  Mulai belajar
                </Link>
                <Link
                  href="/simulasi"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Coba lab simulasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="mt-5 text-[11px] font-medium text-white/60">
                Gratis · Tanpa login · Bisa dipasang di ponsel
              </p>
            </div>
          </div>
        </Reveal>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Ira Juwita",
            jobTitle: "Mahasiswa Pendidikan Fisika",
            email: CONTACT_EMAIL,
            affiliation: {
              "@type": "CollegeOrUniversity",
              name: "Universitas Nurul Huda",
            },
            knowsAbout: ["Suhu dan Kalor", "Pendidikan Fisika", "Simulasi Fisika"],
          }),
        }}
      />
    </>
  );
}
