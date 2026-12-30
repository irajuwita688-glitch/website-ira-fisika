"use client";

import { FlaskConical, Lightbulb, Sparkles } from "lucide-react";
import type { ComponentType } from "react";
import type { MiniSimId } from "@/lib/material-extras";
import {
  ElectricHeatSim,
  HeatFormulaSim,
  PhaseSim,
} from "@/components/mini-sims/kalor-sims";
import {
  BlackMixSim,
  CalorimeterSim,
} from "@/components/mini-sims/black-sims";
import {
  AreaVolumeSim,
  BimetalMiniSim,
  LinearExpansionSim,
} from "@/components/mini-sims/pemuaian-sims";
import {
  ConductionMiniSim,
  ConvectionMiniSim,
  RadiationMiniSim,
} from "@/components/mini-sims/perpindahan-sims";
import {
  ParticleSim,
  SortingSim,
  ThermoReadSim,
} from "@/components/mini-sims/particle-sims";
import {
  ConversionSim,
  FixedPointsSim,
  MeniscusSim,
} from "@/components/mini-sims/skala-sims";

const REGISTRY: Record<MiniSimId, ComponentType> = {
  particle: ParticleSim,
  sorting: SortingSim,
  "thermo-read": ThermoReadSim,
  "fixed-points": FixedPointsSim,
  conversion: ConversionSim,
  meniscus: MeniscusSim,
  "linear-expansion": LinearExpansionSim,
  "area-volume": AreaVolumeSim,
  "bimetal-mini": BimetalMiniSim,
  "heat-formula": HeatFormulaSim,
  "electric-heat": ElectricHeatSim,
  phase: PhaseSim,
  "black-mix": BlackMixSim,
  calorimeter: CalorimeterSim,
  "conduction-mini": ConductionMiniSim,
  "convection-mini": ConvectionMiniSim,
  "radiation-mini": RadiationMiniSim,
};

const TITLES: Record<MiniSimId, string> = {
  particle: "Laju partikel vs suhu",
  sorting: "Pilah: suhu, kalor, atau energi dalam?",
  "thermo-read": "Latihan membaca termometer",
  "fixed-points": "Titik acuan dan skala suhu",
  conversion: "Simulasi konversi skala",
  meniscus: "Kesalahan paralaks",
  "linear-expansion": "Hitung muai panjang",
  "area-volume": "Bandingkan muai luas & volume",
  "bimetal-mini": "Strip bimetal melengkung",
  "heat-formula": "Kalkulator Q = m · c · ΔT",
  "electric-heat": "Energi listrik menjadi kalor",
  phase: "Grafik pemanasan es",
  "black-mix": "Campur air panas & dingin",
  calorimeter: "Wadah ikut menyerap kalor",
  "conduction-mini": "Balapan hantaran panas",
  "convection-mini": "Arus konveksi dalam wadah",
  "radiation-mini": "Radiasi: jarak & warna permukaan",
};

/**
 * Mini simulasi interaktif yang ditempel di bawah judul sub-bab materi.
 * Ukuran komponen dan kontrolnya dibuat ringkas agar nyaman di ponsel.
 */
export function MiniSim({
  id,
  title,
  hint,
}: {
  id: MiniSimId;
  title?: string;
  hint?: string;
}) {
  const Body = REGISTRY[id];
  if (!Body) return null;
  const heading = title ?? TITLES[id];

  return (
    <section
      aria-label={`Mini simulasi: ${heading}`}
      className="not-prose my-6 overflow-hidden rounded-[24px] border border-blue-200/70 bg-slate-50/80 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900/6 bg-white/80 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm">
            <FlaskConical className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-blue-600">
              Mini simulasi
            </p>
            <p className="truncate font-display text-sm font-bold text-slate-900">
              {heading}
            </p>
          </div>
        </div>
        <span className="hidden items-center gap-1 rounded-full border border-slate-900/8 bg-slate-50 px-2.5 py-1 text-[10px] font-semibold text-slate-500 sm:inline-flex">
          <Sparkles className="h-3 w-3 text-orange-500" />
          Coba langsung
        </span>
      </div>

      <div className="px-4 py-4 sm:px-5 sm:py-5">
        {hint && (
          <p className="mb-4 flex items-start gap-2 text-xs leading-relaxed text-slate-500">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-500" />
            {hint}
          </p>
        )}
        <Body />
      </div>
    </section>
  );
}
