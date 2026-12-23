import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  Database,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Mail,
  MapPin,
  PenLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { ContactTrigger } from "@/components/contact/contact-provider";
import { Hero } from "@/components/hero";
import { MaterialCard } from "@/components/material-card";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { SimulationPreview } from "@/components/simulation-preview";
import { ThermalScale } from "@/components/thermal-scale";
import { CONTACT_EMAIL } from "@/lib/contact";
import { getPublishedMaterials } from "@/lib/content";

export const revalidate = 300;

const focusAreas = [
  "Materi fisika yang runtut dan mudah diikuti",
  "Simulasi virtual untuk menjelaskan konsep abstrak",
  "Media ajar yang bisa dipakai ulang di kelas",
];

const cmsFeatures = [
  {
    icon: PenLine,
    title: "Tulis dan perbarui materi",
    text: "Editor kaya teks untuk menambah modul baru tanpa menyentuh kode.",
  },
  {
    icon: ImageIcon,
    title: "Unggah aset pendukung",
    text: "Gambar, ilustrasi, dan cover materi tersimpan rapi di storage.",
  },
  {
    icon: ShieldCheck,
    title: "Akses terlindungi",
    text: "Hanya pemilik akun yang dapat masuk ke ruang pengelolaan konten.",
  },
];

export default async function HomePage() {
  const allMaterials = await getPublishedMaterials();

  return (
    <>
      <Hero materialCount={allMaterials.length} />

      <ThermalScale />

      <section id="materi" className="mx-auto mt-20 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <SectionHeading
            eyebrow="Ruang materi"
            title={
              <>
                Mulai dari konsep yang <span className="text-gradient-cool">paling dekat</span>.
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
                icon: "01",
                title: "Konsep dulu, rumus kemudian",
                text: "Setiap modul dibuka dengan fenomena yang bisa diamati.",
              },
              {
                icon: "02",
                title: "Rumus diturunkan, bukan dihafal",
                text: "Persamaan muncul dari penalaran, lengkap dengan contoh soal.",
              },
              {
                icon: "03",
                title: "Langsung diuji di simulasi",
                text: "Setiap materi tersambung ke eksperimen virtual terkait.",
              },
            ].map((item) => (
              <div key={item.icon} className="flex gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-900 text-[10px] font-bold text-white">
                  {item.icon}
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

      <section id="simulasi" className="mx-auto mt-24 w-full max-w-7xl px-5 sm:px-8">
        <div className="relative overflow-hidden rounded-[40px] border border-slate-900/8 bg-white/60 px-5 py-10 backdrop-blur sm:px-8 sm:py-12 lg:px-12">
          <div className="pointer-events-none absolute -left-16 top-0 h-64 w-64 rounded-full bg-blue-300/25 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-64 w-64 rounded-full bg-orange-300/25 blur-3xl" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
            <Reveal>
              <SectionHeading
                eyebrow="Lab virtual"
                title={
                  <>
                    Rasakan kalor, <br />
                    bukan hanya membaca <span className="text-gradient-warm">rumusnya</span>.
                  </>
                }
                description="Tiga simulasi interaktif membantu menjelaskan konsep yang paling sering membuat siswa bingung: kecepatan partikel saat dipanaskan, pertukaran kalor saat dua zat dicampur, dan es yang melebur di suhu tetap."
              />

              <ul className="mt-6 space-y-3">
                {[
                  "Geser intensitas api dan lihat termometer bergerak secara real-time.",
                  "Ubah massa serta suhu dua zat, lalu amati suhu kesetimbangannya.",
                  "Ikuti es teh di meja: suhu bertahan 0 °C sampai seluruh es melebur.",
                  "Cocok dipakai sebagai demonstrasi di kelas maupun belajar mandiri.",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-600">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/simulasi"
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  <Sparkles className="h-4 w-4" />
                  Buka lab simulasi
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/materi/asas-black"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
                >
                  <BookOpen className="h-4 w-4" />
                  Baca Asas Black
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <SimulationPreview />
              <p className="mt-3 flex items-center justify-between px-1 text-[11px] text-slate-500">
                <span>Pratinjau langsung · berjalan di browser</span>
                <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                  <Layers className="h-3 w-3" />
                  Canvas 2D
                </span>
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="tentang" className="mx-auto mt-24 w-full max-w-7xl px-5 sm:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <Reveal className="lg:sticky lg:top-28">
            <div className="relative">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[36px] border border-white/80 bg-gradient-to-br from-blue-600 via-violet-500 to-orange-500 p-1 shadow-soft">
                <div className="relative h-full overflow-hidden rounded-[32px] bg-slate-900">
                  <Image
                    src="/ira-juwita.png"
                    alt="Ira Juwita, mahasiswa Pendidikan Fisika Universitas Nurul Huda"
                    fill
                    sizes="(max-width: 1024px) 100vw, 460px"
                    className="object-cover object-center"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-slate-950/15" />
                  <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.07]" />

                  <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
                    <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white backdrop-blur">
                      Profil
                    </span>
                    <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-[10px] font-medium text-white/85 backdrop-blur">
                      Ira Juwita
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/60">
                      Pendidikan Fisika
                    </p>
                    <p className="mt-1 font-display text-xl font-bold text-white">
                      Universitas Nurul Huda
                    </p>
                    <p className="mt-1 text-[11px] text-white/55">
                      Ruang belajar Suhu &amp; Kalor
                    </p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-5 -right-3 rounded-2xl border border-slate-900/8 bg-white px-4 py-3 shadow-soft sm:-right-5">
                <div className="flex items-center gap-2">
                  <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-blue-600">
                    <GraduationCap className="h-4 w-4" />
                  </span>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                      Kampus
                    </p>
                    <p className="text-xs font-bold text-slate-800">
                      Universitas Nurul Huda
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <SectionHeading
              eyebrow="Tentang Ira"
              title={
                <>
                  Percaya bahwa kelas fisika <br className="hidden sm:block" />
                  harus terasa <span className="text-gradient-warm">hidup</span>.
                </>
              }
            />

            <div className="mt-5 space-y-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              <p>
                Saya Ira Juwita, mahasiswa Universitas Nurul Huda yang sedang
                mendalami pendidikan fisika. Bagi saya, kesulitan belajar fisika
                jarang berasal dari matematikanya — sering kali dari cara konsep
                itu diperkenalkan.
              </p>
              <p>
                Karena itu, ruang ini saya bangun sebagai jembatan: materi yang
                runtut, bahasa yang ramah, dan simulasi yang membuat siswa bisa
                melihat sendiri apa yang terjadi ketika suhu berubah atau kalor
                berpindah.
              </p>
            </div>

            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {focusAreas.map((area) => (
                <div
                  key={area}
                  className="rounded-2xl border border-slate-900/8 bg-white/80 p-3.5"
                >
                  <Check className="h-4 w-4 text-emerald-500" strokeWidth={3} />
                  <p className="mt-2 text-xs font-medium leading-relaxed text-slate-600">
                    {area}
                  </p>
                </div>
              ))}
            </div>

            <dl className="mt-7 divide-y divide-slate-900/6 rounded-3xl border border-slate-900/8 bg-white/80 px-5">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <GraduationCap className="h-4 w-4 text-slate-400" /> Program studi
                </dt>
                <dd className="text-sm font-semibold text-slate-900">
                  Pendidikan Fisika
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <MapPin className="h-4 w-4 text-slate-400" /> Kampus
                </dt>
                <dd className="text-sm font-semibold text-slate-900">
                  Universitas Nurul Huda
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3.5">
                <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
                  <BookOpen className="h-4 w-4 text-slate-400" /> Fokus saat ini
                </dt>
                <dd className="text-sm font-semibold text-slate-900">
                  Modul Suhu &amp; Kalor
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ContactTrigger className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
                <Mail className="h-4 w-4" />
                Sapa saya
              </ContactTrigger>
              <Link
                href="/materi"
                className="inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
              >
                Lihat materi
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
            <p className="mt-4 text-xs text-slate-500">
              Suka, punya saran, atau ingin bertanya?{" "}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-4 transition hover:text-red-600 hover:decoration-red-300"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto mt-24 w-full max-w-7xl px-5 sm:px-8">
        <Reveal>
          <div className="relative overflow-hidden rounded-[40px] bg-slate-950 px-5 py-10 shadow-soft sm:px-8 sm:py-12 lg:px-12">
            <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-blue-500/25 blur-[80px]" />
            <div className="pointer-events-none absolute -right-16 bottom-0 h-72 w-72 rounded-full bg-red-500/25 blur-[80px]" />
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.07]" />

            <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  <Database className="h-3 w-3" />
                  CMS internal
                </span>
                <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-white sm:text-4xl">
                  Materi tumbuh, kelas ikut berkembang.
                </h2>
                <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/60">
                  Halaman admin dirancang agar Ira dapat menambah modul baru,
                  memperbarui isi, dan mengunggah aset tanpa bantuan developer.
                  Semua konten tersimpan di database dan langsung tampil di situs.
                </p>

                <ul className="mt-6 space-y-3">
                  {cmsFeatures.map((feature) => {
                    const Icon = feature.icon;
                    return (
                      <li key={feature.title} className="flex items-start gap-3">
                        <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-white/12 bg-white/10 text-white/80">
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-white">
                            {feature.title}
                          </p>
                          <p className="mt-0.5 text-xs leading-relaxed text-white/50">
                            {feature.text}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/admin/login"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                  >
                    Masuk ruang admin
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  <span className="inline-flex items-center rounded-full border border-white/12 px-4 py-3 text-xs font-medium text-white/50">
                    Pratinjau antarmuka · Supabase menyusul
                  </span>
                </div>
              </div>

              <div className="relative">
                <div className="overflow-hidden rounded-2xl border border-white/12 bg-white/5 backdrop-blur">
                  <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
                    <span className="h-2 w-2 rounded-full bg-red-400/80" />
                    <span className="h-2 w-2 rounded-full bg-amber-400/80" />
                    <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
                    <span className="ml-2 text-[10px] font-medium text-white/40">
                      admin / materi
                    </span>
                  </div>

                  <div className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold text-white">Daftar materi</p>
                        <p className="mt-0.5 text-[10px] text-white/40">
                          5 modul · 3 simulasi terhubung
                        </p>
                      </div>
                      <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold text-slate-900">
                        + Materi baru
                      </span>
                    </div>

                    <div className="mt-4 space-y-2">
                      {[
                        { title: "Suhu dan Pengukurannya", tag: "Dasar", tone: "bg-blue-400/20 text-blue-100" },
                        { title: "Kalor Jenis & Kapasitas", tag: "Kalor", tone: "bg-orange-400/20 text-orange-100" },
                        { title: "Asas Black", tag: "Kalor", tone: "bg-violet-400/20 text-violet-100" },
                      ].map((row) => (
                        <div
                          key={row.title}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/10 text-[9px] font-bold text-white/60">
                              PDF
                            </span>
                            <p className="text-[11px] font-medium text-white/85">
                              {row.title}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${row.tone}`}
                          >
                            {row.tag}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {[
                        { label: "Materi", value: "5" },
                        { label: "Simulasi", value: "3" },
                        { label: "Draf", value: "0" },
                      ].map((stat) => (
                        <div
                          key={stat.label}
                          className="rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2"
                        >
                          <p className="font-display text-base font-bold text-white">
                            {stat.value}
                          </p>
                          <p className="text-[9px] text-white/40">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-xl border border-white/12 bg-slate-900/80 px-3 py-2 text-[10px] font-medium text-white/70 backdrop-blur sm:flex">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  Akses terlindungi
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto mt-24 w-full max-w-7xl px-5 sm:px-8">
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
                  href="/materi/suhu-dan-pengukurannya"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  <BookOpen className="h-4 w-4" />
                  Mulai belajar
                </Link>
                <Link
                  href="/simulasi"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
                >
                  Coba simulasi
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <p className="mt-5 text-[11px] font-medium text-white/60">
                Gratis · Tanpa login · Responsif di ponsel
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
