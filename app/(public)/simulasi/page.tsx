import {
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Lightbulb,
  MessageSquare,
  MonitorSmartphone,
  MousePointerClick,
  Presentation,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SimulationLab } from "@/components/simulations/simulation-lab";
import { LAB_IDS, type LabId } from "@/lib/labs";

export const metadata: Metadata = {
  title: "Lab Simulasi Suhu & Kalor",
  description:
    "Sembilan laboratorium virtual interaktif: termometer, pemuaian rel & bimetal, Asas Black dengan grafik, konduksi, konveksi, radiasi, plus pemanasan, pencampuran, dan es mencair.",
};

const guide = [
  {
    icon: Lightbulb,
    title: "Prediksi dulu",
    text: "Minta siswa menebak apa yang terjadi sebelum slider digeser. Prediksi membuat mereka terlibat.",
  },
  {
    icon: MousePointerClick,
    title: "Ubah satu variabel",
    text: "Gerakkan satu kontrol, lalu amati. Diskusikan mengapa hasilnya berubah.",
  },
  {
    icon: MessageSquare,
    title: "Tutup dengan diskusi",
    text: "Hubungkan pengamatan dengan rumus Q = mcΔT atau Asas Black yang baru dipelajari.",
  },
];

export default async function SimulationPage({
  searchParams,
}: {
  searchParams: Promise<{ lab?: string | string[] }>;
}) {
  const { lab } = await searchParams;
  const requested = Array.isArray(lab) ? lab[0] : lab;
  const initialLab: LabId = LAB_IDS.includes(requested as LabId)
    ? (requested as LabId)
    : "thermo";

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 sm:px-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">Lab Simulasi</span>
      </nav>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr] lg:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-900/8 bg-white/80 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-600 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
            Lab simulasi virtual
          </span>
          <h1 className="mt-4 text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-slate-900 sm:text-5xl">
            Pegang variabelnya,{" "}
            <span className="text-gradient-warm">lihat hasilnya</span>.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
            Sembilan eksperimen virtual untuk Suhu dan Kalor — enam di antaranya
            berupa laboratorium 3D yang bisa diputar dan diperbesar. Geser slider,
            pilih bahan, jalankan pemanas, selesaikan misi, dan amati perubahan
            suhu, partikel, grafik, serta lengkungan logam secara langsung.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { icon: MonitorSmartphone, label: "Berjalan di browser" },
            { icon: CheckCircle2, label: "Responsif" },
            { icon: Presentation, label: "Siap untuk kelas" },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-900/8 bg-white/80 px-3 py-1.5 text-[11px] font-medium text-slate-600 backdrop-blur"
              >
                <Icon className="h-3.5 w-3.5 text-slate-400" />
                {item.label}
              </span>
            );
          })}
        </div>
      </div>

      <div className="mt-7">
        <SimulationLab initialLab={initialLab} />
      </div>

      <section className="mt-10 grid gap-4 sm:grid-cols-3">
        {guide.map((step, index) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="rounded-[24px] border border-slate-900/8 bg-white/80 p-5 backdrop-blur"
            >
              <div className="flex items-center justify-between">
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white">
                  <Icon className="h-4 w-4" />
                </span>
                <span className="font-display text-lg font-bold text-slate-200">
                  0{index + 1}
                </span>
              </div>
              <p className="mt-4 text-sm font-bold text-slate-900">{step.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                {step.text}
              </p>
            </div>
          );
        })}
      </section>

      <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-[28px] border border-slate-900/8 bg-white/80 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-600">
            <FlaskConical className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-slate-900">
              Ingin memahami rumus di balik simulasi?
            </p>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              Baca modul kalor jenis dan Asas Black untuk melihat penurunannya.
            </p>
          </div>
        </div>
        <Link
          href="/materi/kalor-jenis-dan-kapasitas"
          className="inline-flex shrink-0 items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
        >
          Baca modul terkait
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
