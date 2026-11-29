"use client";

import { ArrowUpRight, Pause, Play } from "lucide-react";
import Link from "next/link";
import { ParticleCanvas } from "@/components/simulations/particle-canvas";

export function SimulationPreview() {
  return (
    <Link
      href="/simulasi"
      className="group relative block overflow-hidden rounded-[32px] border border-slate-900/10 bg-slate-950 shadow-soft transition hover:shadow-lift"
      aria-label="Buka simulasi pemanasan air"
    >
      <div className="relative aspect-[4/3] w-full sm:aspect-[16/11]">
        <ParticleCanvas temperature={78} heat={0.72} />

        <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-5">
          <div className="flex items-start justify-between gap-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
              Simulasi 01 · Pemanasan air
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-900/40 px-2.5 py-1.5 text-[10px] font-semibold text-white/70 backdrop-blur">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
                <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
              </span>
              Interaktif
            </span>
          </div>

          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                Suhu air
              </p>
              <div className="mt-1 flex items-end gap-1.5">
                <span className="font-display text-4xl font-bold leading-none text-white sm:text-5xl">
                  78,4
                </span>
                <span className="mb-1 text-base font-medium text-white/60">°C</span>
              </div>
              <p className="mt-2 text-[11px] text-white/50">
                Partikel bergerak makin cepat seiring kenaikan suhu.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 transition group-hover:bg-orange-50">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-slate-900 text-white">
                <Play className="h-2.5 w-2.5 fill-current" />
              </span>
              Buka lab
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>

        <div className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-2 sm:flex">
          <span className="rounded-full border border-white/15 bg-slate-900/40 px-2 py-1 text-[9px] font-medium text-white/60 backdrop-blur">
            100
          </span>
          <span className="relative h-28 w-1.5 overflow-hidden rounded-full bg-white/15">
            <span className="absolute bottom-0 left-0 w-full rounded-full bg-gradient-to-t from-sky-400 via-orange-400 to-red-500" style={{ height: "78%" }} />
          </span>
          <span className="rounded-full border border-white/15 bg-slate-900/40 px-2 py-1 text-[9px] font-medium text-white/60 backdrop-blur">
            0
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/10 bg-slate-950 px-5 py-3 text-[11px] text-white/45">
        <span className="inline-flex items-center gap-2">
          <Pause className="h-3 w-3" /> Klik untuk menjalankan kontrol
        </span>
        <span className="hidden sm:inline">Slider suhu · play/pause · reset</span>
      </div>
    </Link>
  );
}
