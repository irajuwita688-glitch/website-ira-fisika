import { ArrowRight, BookOpen, FlaskConical, Sigma } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MaterialsExplorer } from "@/components/materials-explorer";
import { getPublishedMaterials } from "@/lib/content";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Materi Suhu & Kalor",
  description:
    "Enam modul Suhu dan Kalor: pengertian suhu, skala termometer, pemuaian zat, kalor jenis, Asas Black, dan perpindahan kalor — lengkap dengan analogi, mini simulasi, dan kuis.",
};

export default async function MaterialsPage() {
  const materials = await getPublishedMaterials();

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 sm:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">Materi</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/8 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-thermal" />
            Modul pembelajaran
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-slate-900 sm:text-5xl">
            Ruang materi{" "}
            <span className="text-gradient-warm">Suhu &amp; Kalor</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Disusun berurutan, dari memahami apa yang diukur termometer sampai
            menghitung laju perpindahan kalor. Setiap sub-bab dilengkapi analogi
            sehari-hari, mini simulasi, rumus bertahap, contoh soal, dan kuis.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: BookOpen, value: String(materials.length), label: "Modul" },
            { icon: Sigma, value: "KaTeX", label: "Rumus" },
            { icon: FlaskConical, value: "9", label: "Lab" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-900/8 bg-white/80 px-3 py-3.5 text-center backdrop-blur"
              >
                <Icon className="mx-auto h-4 w-4 text-slate-400" />
                <p className="mt-2 font-display text-sm font-bold text-slate-900">
                  {item.value}
                </p>
                <p className="text-[10px] text-slate-500">{item.label}</p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-7 flex flex-wrap gap-2">
        {materials.map((material, index) => (
          <Link
            key={material.slug}
            href={`/materi/${material.slug}`}
            className="group flex shrink-0 items-center gap-2 rounded-full border border-slate-900/8 bg-white/70 px-3.5 py-2 text-xs font-medium text-slate-600 backdrop-blur transition hover:border-slate-900/20 hover:text-slate-900"
          >
            <span className="text-[10px] font-bold text-slate-300">
              {String(index + 1).padStart(2, "0")}
            </span>
            {material.title}
            <ArrowRight className="h-3 w-3 text-slate-300 transition group-hover:text-slate-600" />
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <MaterialsExplorer items={materials} />
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-[28px] border border-slate-900/8 bg-thermal-soft px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-white text-red-500 shadow-sm">
            <FlaskConical className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">
              Sudah membaca? Saatnya mencoba.
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Simulasi membantu konsep yang sudah dibaca berubah menjadi pengalaman.
            </p>
          </div>
        </div>
        <Link
          href="/simulasi"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Buka lab simulasi
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
