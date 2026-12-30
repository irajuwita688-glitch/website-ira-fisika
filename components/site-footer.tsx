import { ArrowUpRight, GraduationCap, Mail } from "lucide-react";
import Link from "next/link";
import { ContactTrigger } from "@/components/contact/contact-provider";
import { CONTACT_EMAIL } from "@/lib/contact";

const explore = [
  { href: "/materi", label: "Semua materi" },
  { href: "/materi/suhu-dan-pengukurannya", label: "Suhu & pengukuran" },
  { href: "/materi/asas-black", label: "Asas Black" },
  { href: "/simulasi", label: "Lab simulasi 3D" },
  { href: "/berita", label: "Berita & artikel" },
];

const about = [
  { href: "/tentang", label: "Profil Ira" },
  { href: "/simulasi", label: "Cara memakai lab simulasi" },
  { href: "/admin/login", label: "Ruang admin" },
  { href: "/admin/login", label: "Kelola artikel & statistik" },
];

export function SiteFooter() {
  return (
    <footer className="relative mt-24 overflow-hidden border-t border-slate-900/8 bg-white/60">
      <div className="pointer-events-none absolute -left-24 -top-24 h-64 w-64 rounded-full bg-blue-300/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-64 w-64 rounded-full bg-orange-300/25 blur-3xl" />
      <div className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-14 sm:px-8">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-2xl bg-thermal text-white">
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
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
              <span className="font-display text-lg font-bold text-slate-900">
                Ira Juwita
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
              Ruang belajar fisika yang hangat dan menyenangkan. Dibangun untuk
              membantu siswa memahami Suhu dan Kalor lewat materi runtut, lab
              simulasi 3D, kuis, dan eksperimen virtual yang bisa dicoba dari
              mana saja.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/8 bg-white px-3 py-1.5 text-xs font-medium text-slate-600">
                <GraduationCap className="h-3.5 w-3.5 text-blue-600" />
                Universitas Nurul Huda
              </span>
              <ContactTrigger className="inline-flex items-center gap-2 rounded-full border border-slate-900/8 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-900/20">
                <Mail className="h-3.5 w-3.5 text-red-500" />
                Sapa &amp; beri saran
              </ContactTrigger>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="font-medium text-slate-600 underline decoration-slate-300 underline-offset-4 transition hover:text-slate-900"
              >
                {CONTACT_EMAIL}
              </a>
            </p>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Jelajahi
            </p>
            <ul className="mt-4 space-y-2.5">
              {explore.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-slate-600 transition hover:text-slate-900"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition group-hover:opacity-60" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Informasi
            </p>
            <ul className="mt-4 space-y-2.5">
              {about.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="text-sm text-slate-600 transition hover:text-slate-900"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-5 rounded-2xl border border-slate-900/8 bg-white/80 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Kutipan favorit
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                “Fisika bukan tentang menghafal rumus, tetapi tentang belajar
                bertanya dengan lebih baik.”
              </p>
            </div>
          </div>
        </div>

        <div className="hairline my-8" />

        <div className="flex flex-col gap-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ira Juwita. Dibuat untuk pembelajaran.</p>
          <p className="flex items-center gap-2">
            <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            Next.js · Tailwind CSS · Framer Motion · Three.js · Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
