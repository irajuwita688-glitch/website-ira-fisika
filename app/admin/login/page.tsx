import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, BarChart3, BookOpen, PenLine, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/admin/login-form";

export const metadata: Metadata = {
  title: "Ruang Admin",
  description: "Halaman masuk untuk mengelola konten pembelajaran fisika.",
  robots: { index: false, follow: false },
};

export default function AdminLoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <aside className="relative hidden overflow-hidden bg-slate-950 p-10 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-blue-600/30 blur-[100px]" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-80 w-80 rounded-full bg-red-500/30 blur-[100px]" />
        <div className="absolute inset-0 bg-grid opacity-[0.08]" />

        <div className="relative">
          <Link href="/" className="inline-flex items-center gap-3">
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
            <span className="font-display text-lg font-bold text-white">
              Ira Juwita
            </span>
          </Link>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
            <ShieldCheck className="h-3 w-3" />
            Ruang admin
          </span>
          <h2 className="mt-5 font-display text-4xl font-bold leading-tight text-white">
            Satu tempat untuk <br />
            materi, artikel, dan statistik.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/55">
            Tulis modul dan artikel fisika, atur status terbit, lalu pantau
            halaman populer tanpa menyentuh kode. Perubahan langsung tampil di
            halaman belajar siswa.
          </p>

          <div className="mt-8 space-y-3">
            {[
              { icon: PenLine, label: "Editor materi & artikel" },
              { icon: BarChart3, label: "Statistik pengunjung ramah privasi" },
              { icon: BookOpen, label: "Publikasi sekali klik" },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-white/10 text-white/70">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-xs font-medium text-white/70">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative flex items-center justify-between text-[11px] text-white/35">
          <span>© {new Date().getFullYear()} Ira Juwita</span>
          <Link href="/" className="inline-flex items-center gap-1.5 transition hover:text-white/70">
            <ArrowLeft className="h-3 w-3" />
            Lihat situs publik
          </Link>
        </div>
      </aside>

      <main className="flex flex-col items-center justify-center bg-paper px-5 py-10 sm:px-8">
        <div className="mb-8 flex w-full max-w-md items-center justify-between lg:hidden">
          <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            <ShieldCheck className="h-3 w-3" />
            Akses pemilik
          </span>
        </div>

        <LoginForm />

        <p className="mt-8 max-w-md text-center text-[11px] leading-relaxed text-slate-400">
          Dengan masuk, kamu menyetujui bahwa konten yang diunggah menjadi bagian
          dari media pembelajaran Ira Juwita.
        </p>
      </main>
    </div>
  );
}
