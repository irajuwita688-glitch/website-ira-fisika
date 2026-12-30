"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpen, MousePointerClick, Play, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useProfessor } from "@/components/professor/professor-provider";

const ProfessorScene = dynamic(
  () => import("@/components/professor/professor-scene"),
  { ssr: false, loading: () => null },
);

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0 },
};

export function Hero({
  materialCount = 5,
  labCount = 9,
}: {
  materialCount?: number;
  labCount?: number;
}) {
  const reduceMotion = useReducedMotion();
  const { mood, showTip, react } = useProfessor();
  const stats = [
    { value: String(materialCount), label: "Modul materi" },
    { value: String(labCount), label: "Lab simulasi" },
    { value: "∞", label: "Rasa ingin tahu" },
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-20 top-4 h-72 w-72 rounded-full bg-blue-400/25 blur-[90px] drift-slow" />
        <div className="absolute right-0 top-24 h-80 w-80 rounded-full bg-orange-400/20 blur-[100px] drift-slow" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-violet-400/15 blur-[90px]" />
      </div>

      <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-10 sm:px-8 sm:pt-14 lg:pb-16 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <motion.div
            initial={reduceMotion ? false : "hidden"}
            animate="show"
            transition={{ staggerChildren: 0.1, delayChildren: 0.05 }}
          >
            <motion.div variants={fadeUp} transition={{ duration: 0.6 }}>
              <span className="inline-flex items-center gap-2.5 rounded-full border border-slate-900/8 bg-white/80 py-1.5 pl-2 pr-4 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-thermal text-white">
                  <Sparkles className="h-3 w-3" />
                </span>
                Portofolio &amp; media pembelajaran fisika
              </span>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              transition={{ duration: 0.7 }}
              className="mt-6 text-[2.6rem] font-bold leading-[1.04] tracking-[-0.03em] text-slate-900 sm:text-6xl lg:text-[4.1rem]"
            >
              Fisika yang{" "}
              <span className="relative inline-block text-gradient-warm">
                hangat
                <svg
                  className="absolute -bottom-2 left-0 h-3 w-full text-orange-300/70"
                  viewBox="0 0 200 12"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 8.5C45 3 120 2.5 198 6.5"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              ,<br />
              belajar yang bermakna.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              transition={{ duration: 0.7 }}
              className="mt-6 max-w-xl text-[0.98rem] leading-relaxed text-slate-600 sm:text-lg"
            >
              Saya <strong className="font-semibold text-slate-900">Ira Juwita</strong>,
              mahasiswa Universitas Nurul Huda. Di ruang ini saya merangkum materi
              Suhu dan Kalor, merancang lab simulasi 3D, dan menemani belajarmu
              bersama Prof. Kalor — agar kelas fisika terasa lebih hidup, bukan
              sekadar rumus di papan tulis.
            </motion.p>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.7 }}
              className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <Link
                href="/materi"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_20px_40px_-22px_rgba(15,23,42,1)] transition hover:bg-slate-800"
              >
                <BookOpen className="h-4 w-4" />
                Jelajahi materi
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/simulasi"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white/80 px-6 py-3.5 text-sm font-semibold text-slate-800 backdrop-blur transition hover:border-slate-900/20 hover:bg-white"
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-red-50 text-red-500 transition group-hover:bg-red-500 group-hover:text-white">
                  <Play className="h-3 w-3 fill-current" />
                </span>
                Coba lab 3D
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              transition={{ duration: 0.7 }}
              className="mt-10 flex max-w-md items-stretch divide-x divide-slate-900/8 rounded-2xl border border-slate-900/8 bg-white/70 px-2 py-3 backdrop-blur sm:max-w-lg"
            >
              {stats.map((stat) => (
                <div key={stat.label} className="flex-1 px-4">
                  <p className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                    {stat.value}
                  </p>
                  <p className="mt-0.5 text-[11px] font-medium text-slate-500">
                    {stat.label}
                  </p>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <div className="hero-card-bg relative overflow-hidden rounded-[36px] border border-white/80 bg-white/60 p-5 shadow-soft backdrop-blur-xl sm:p-6">
              <div className="absolute inset-0 -z-10 bg-gradient-to-br from-blue-50/80 via-white/40 to-orange-50/70" />
              <div className="absolute -right-10 -top-12 h-40 w-40 rounded-full bg-orange-300/25 blur-3xl" />
              <div className="absolute -left-10 bottom-0 h-40 w-40 rounded-full bg-blue-300/30 blur-3xl" />

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Maskot kelas 3D
                  </span>
                </div>
                <span className="rounded-full border border-slate-900/8 bg-white/80 px-2.5 py-1 text-[10px] font-semibold text-slate-500">
                  Prof. Kalor
                </span>
              </div>

              <button
                type="button"
                onClick={showTip}
                aria-label="Sapa Prof. Kalor dan minta tips belajar"
                className="group relative mt-1 block h-[280px] w-full cursor-pointer sm:h-[320px]"
              >
                <ProfessorScene
                  mood={mood}
                  className="h-full w-full"
                  cameraPosition={[0, 0.02, 4.7]}
                  fov={34}
                />
                <span className="pointer-events-none absolute bottom-1 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-slate-900/8 bg-white/85 px-3 py-1.5 text-[11px] font-semibold text-slate-700 shadow-sm backdrop-blur transition group-hover:border-blue-300 group-hover:text-blue-700">
                  <MousePointerClick className="h-3.5 w-3.5" />
                  Klik Prof. Kalor untuk tips
                </span>
              </button>

              <div className="mt-3 rounded-2xl border border-white/70 bg-white/80 p-3.5 backdrop-blur">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <span>Dingin</span>
                  <span>Hangat</span>
                  <span>Panas</span>
                </div>
                <div className="relative mt-2 h-2.5 overflow-hidden rounded-full bg-thermal">
                  <div className="absolute inset-0 bg-noise opacity-20" />
                  <span className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-slate-900/80 bg-white shadow" />
                </div>
                <p className="mt-2.5 text-[11px] leading-relaxed text-slate-500">
                  Gerakkan kursor — Prof. Kalor akan mengikuti. Dia menyapa di
                  beranda, memuji saat kamu berhasil, dan menyemangati saat kamu
                  belum tepat.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      react(
                        "wave",
                        "Halo lagi! Senang kamu mampir. Mau mulai dari materi atau langsung ke lab 3D?",
                        6000,
                      )
                    }
                    className="rounded-full border border-slate-900/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-700"
                  >
                    Sapa dia
                  </button>
                  <button
                    type="button"
                    onClick={showTip}
                    className="rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-slate-800"
                  >
                    Minta tips
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
