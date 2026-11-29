import Link from "next/link";
import { ArrowLeft, BookOpen, FlaskConical } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 py-16">
      <div className="w-full max-w-lg text-center">
        <div className="relative mx-auto grid h-28 w-28 place-items-center">
          <div className="absolute inset-0 rounded-full bg-thermal opacity-20 blur-2xl" />
          <span className="relative grid h-24 w-24 place-items-center rounded-[28px] bg-thermal text-white shadow-soft">
            <FlaskConical className="h-10 w-10" />
          </span>
        </div>

        <p className="mt-6 font-display text-6xl font-bold text-gradient-warm">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-slate-900">
          Halaman ini belum ada di lab kami
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Mungkin tautannya salah, atau materi yang kamu cari sedang dipindahkan.
          Coba mulai dari daftar modul.
        </p>

        <div className="mt-7 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/materi"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            <BookOpen className="h-4 w-4" />
            Lihat materi
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
