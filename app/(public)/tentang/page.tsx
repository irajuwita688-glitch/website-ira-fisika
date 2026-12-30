import {
  ArrowUpRight,
  BookOpen,
  Compass,
  GraduationCap,
  Heart,
  Mail,
  MapPin,
  Sparkles,
  Target,
} from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ContactTrigger } from "@/components/contact/contact-provider";
import { Reveal } from "@/components/reveal";
import { SectionHeading } from "@/components/section-heading";
import { CONTACT_EMAIL } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang Ira Juwita",
  description:
    "Kenali Ira Juwita, mahasiswa Pendidikan Fisika Universitas Nurul Huda: visi, misi, dan semangat di balik Ruang Belajar Suhu & Kalor.",
  alternates: { canonical: `${SITE_URL}/tentang` },
};

const values = [
  {
    icon: Compass,
    title: "Visi",
    text: "Membuat belajar fisika terasa hangat, dekat dengan kehidupan sehari-hari, dan bisa diakses siapa saja.",
  },
  {
    icon: Target,
    title: "Misi",
    text: "Menyusun materi Suhu & Kalor yang runtut, menurunkan rumus langkah demi langkah, dan menghadirkan simulasi virtual yang bisa dicoba langsung.",
  },
  {
    icon: Heart,
    title: "Nilai yang dipegang",
    text: "Bahasa yang ramah, jujur pada proses belajar, dan percaya bahwa salah adalah bagian penting dari memahami.",
  },
];

const focusAreas = [
  "Materi fisika yang runtut dan mudah diikuti",
  "Simulasi virtual untuk menjelaskan konsep abstrak",
  "Media ajar yang bisa dipakai ulang di kelas",
];

const journey = [
  {
    year: "Sekarang",
    title: "Ruang Belajar Suhu & Kalor",
    text: "Mengembangkan modul, lab simulasi 3D, dan kuis interaktif untuk siswa SMA dan guru.",
  },
  {
    year: "Kampus",
    title: "Pendidikan Fisika · Universitas Nurul Huda",
    text: "Mendalami cara mengajarkan konsep fisika agar mudah dipahami, bukan sekadar dihafalkan.",
  },
  {
    year: "Cita-cita",
    title: "Guru fisika yang membangun rasa penasaran",
    text: "Menjadi pendidik yang membuat siswa bertanya “kok bisa?” dan berani mencoba sendiri.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 sm:px-8">
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-2 text-xs text-slate-500"
      >
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">Tentang</span>
      </nav>

      <section className="mt-6 grid items-start gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28">
          <div className="relative">
            <div className="relative aspect-[3/4] overflow-hidden rounded-[36px] border border-white/80 bg-gradient-to-br from-blue-600 via-violet-500 to-orange-500 p-1 shadow-soft">
              <div className="relative h-full overflow-hidden rounded-[32px] bg-slate-900">
                <Image
                  src="/ira-juwita.png"
                  alt="Ira Juwita, mahasiswa Pendidikan Fisika Universitas Nurul Huda"
                  fill
                  priority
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
            as="h1"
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
              Halo! Saya <strong className="font-semibold text-slate-900">Ira Juwita</strong>,
              mahasiswa Pendidikan Fisika di Universitas Nurul Huda. Bagi saya,
              kesulitan belajar fisika jarang berasal dari matematikanya —
              sering kali dari cara konsep itu diperkenalkan.
            </p>
            <p>
              Karena itu, ruang ini saya bangun sebagai jembatan: materi yang
              runtut dari konsep dasar sampai lanjutan, bahasa yang ramah,
              rumus yang diturunkan langkah demi langkah, dan simulasi 3D yang
              membuat siapa pun bisa melihat sendiri apa yang terjadi ketika
              suhu berubah atau kalor berpindah.
            </p>
            <p>
              Saya percaya belajar fisika bukan tentang menghafal rumus, tetapi
              tentang melatih rasa penasaran. Semoga ruang kecil ini membantu
              lebih banyak siswa menikmati pelajaran fisika.
            </p>
          </div>

          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            {focusAreas.map((area) => (
              <div
                key={area}
                className="rounded-2xl border border-slate-900/8 bg-white/80 p-3.5"
              >
                <Sparkles className="h-4 w-4 text-orange-500" />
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
      </section>

      <section className="mt-20">
        <Reveal>
          <SectionHeading
            eyebrow="Visi & misi"
            title={
              <>
                Alasan ruang belajar ini <span className="text-gradient-cool">ada</span>.
              </>
            }
          />
        </Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {values.map((value, index) => {
            const Icon = value.icon;
            return (
              <Reveal key={value.title} delay={index * 0.08} className="h-full">
                <div className="h-full rounded-[28px] border border-slate-900/8 bg-white/80 p-6 backdrop-blur">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    {value.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {value.text}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mt-16">
        <Reveal>
          <SectionHeading
            eyebrow="Perjalanan singkat"
            title={
              <>
                Terus belajar, terus <span className="text-gradient-warm">berbagi</span>.
              </>
            }
          />
        </Reveal>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {journey.map((item, index) => (
            <Reveal key={item.title} delay={index * 0.08} className="h-full">
              <div className="relative h-full rounded-[28px] border border-slate-900/8 bg-white/70 p-5 backdrop-blur">
                <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-orange-700">
                  {item.year}
                </span>
                <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {item.text}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <Reveal className="mt-16 block">
        <div className="relative overflow-hidden rounded-[36px] border border-slate-900/8 bg-gradient-to-br from-blue-600 via-violet-500 to-orange-500 px-6 py-10 text-center sm:px-10 sm:py-12">
          <div className="absolute inset-0 bg-grid opacity-15" />
          <div className="pointer-events-none absolute -left-10 -top-10 h-56 w-56 rounded-full bg-white/20 blur-3xl" />
          <div className="relative mx-auto max-w-xl">
            <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
              Ada pertanyaan, saran, atau ingin berkolaborasi?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              Kirim pesan lewat formulir kontak atau email. Saya akan membalas
              secepatnya.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <ContactTrigger className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
                <Mail className="h-4 w-4" />
                Kirim pesan
              </ContactTrigger>
              <Link
                href="/simulasi"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
              >
                Coba lab simulasi
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </Reveal>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Ira Juwita",
            jobTitle: "Mahasiswa Pendidikan Fisika",
            email: CONTACT_EMAIL,
            url: `${SITE_URL}/tentang`,
            affiliation: {
              "@type": "CollegeOrUniversity",
              name: "Universitas Nurul Huda",
            },
            knowsAbout: ["Suhu dan Kalor", "Pendidikan Fisika", "Simulasi Fisika"],
          }),
        }}
      />
    </div>
  );
}
