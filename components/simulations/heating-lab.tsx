"use client";

import { motion } from "framer-motion";
import {
  Droplets,
  Flame,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Thermometer,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ParticleCanvas } from "@/components/simulations/particle-canvas";
import { cn } from "@/lib/utils";

const MASS_KG = 0.2;
const SPECIFIC_HEAT = 4200;
const START_TEMP = 24;

function statusOf(running: boolean, heat: number, temp: number) {
  if (temp >= 99.4) return { label: "Air mendidih", tone: "warm" as const };
  if (!running) return { label: "Jeda", tone: "neutral" as const };
  if (heat < 4) return { label: "Mendingin", tone: "cool" as const };
  return { label: "Memanaskan", tone: "warm" as const };
}

export function HeatingLab() {
  const [heat, setHeat] = useState(65);
  const [running, setRunning] = useState(false);
  const [temp, setTemp] = useState(START_TEMP);

  useEffect(() => {
    if (!running) return;
    const interval = setInterval(() => {
      setTemp((previous) => {
        const target = START_TEMP + (heat / 100) * 82;
        const next = previous + (target - previous) * 0.035;
        return Math.round(Math.min(100, Math.max(START_TEMP, next)) * 10) / 10;
      });
    }, 80);
    return () => clearInterval(interval);
  }, [running, heat]);

  const deltaT = temp - START_TEMP;
  const energy = useMemo(
    () => (MASS_KG * SPECIFIC_HEAT * deltaT) / 1000,
    [deltaT],
  );
  const status = statusOf(running, heat, temp);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="relative overflow-hidden rounded-[28px] border border-slate-900/10 bg-slate-950 shadow-soft">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-[520px]">
          <ParticleCanvas temperature={temp} heat={running ? heat / 100 : 0} />

          <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/85 backdrop-blur sm:text-[10px] sm:tracking-[0.16em]">
                <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
                Simulasi 01
                <span className="hidden sm:inline">· Pemanasan air</span>
              </span>
              <span
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur",
                  status.tone === "warm"
                    ? "border-orange-300/30 bg-orange-500/15 text-orange-100"
                    : status.tone === "cool"
                      ? "border-blue-300/30 bg-blue-500/15 text-blue-100"
                      : "border-white/20 bg-white/10 text-white/80",
                )}
              >
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    running ? "animate-pulse bg-current" : "bg-current",
                  )}
                />
                {status.label}
              </span>
            </div>

            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/50">
                  Suhu terukur
                </p>
                <div className="mt-1 flex items-end gap-1.5">
                  <span className="font-display text-5xl font-bold leading-none text-white tabular-nums sm:text-6xl">
                    {temp.toFixed(1)}
                  </span>
                  <span className="mb-1 text-lg font-medium text-white/60">°C</span>
                </div>
                <p className="mt-2 flex items-center gap-1.5 text-[11px] text-white/55">
                  <Droplets className="h-3.5 w-3.5 text-blue-300" />
                  Air · 200 g · c = 4.200 J/kg·K
                </p>
              </div>

              <div className="hidden w-32 rounded-2xl border border-white/12 bg-white/8 p-3 backdrop-blur sm:block">
                <div className="flex items-center justify-between text-[10px] font-medium text-white/60">
                  <span>40</span>
                  <span>100 °C</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-400 to-red-500"
                    animate={{ width: `${temp}%` }}
                    transition={{ duration: 0.25, ease: "easeOut" }}
                  />
                </div>
                <p className="mt-2 text-[10px] leading-snug text-white/45">
                  Partikel makin cepat saat suhu naik.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-orange-50 text-orange-600">
                <Flame className="h-4 w-4" />
              </span>
              Kontrol pemanas
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
              {heat}%
            </span>
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <label htmlFor="heat-level">Intensitas api</label>
              <span className="tabular-nums">
                {heat === 0 ? "Mati" : heat < 45 ? "Kecil" : heat < 80 ? "Sedang" : "Besar"}
              </span>
            </div>
            <input
              id="heat-level"
              type="range"
              min={0}
              max={100}
              step={1}
              value={heat}
              onChange={(event) => setHeat(Number(event.target.value))}
              className="thermal-range mt-3"
              aria-valuetext={`${heat} persen`}
            />
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { label: "Api kecil", value: 25 },
              { label: "Sedang", value: 60 },
              { label: "Maksimal", value: 100 },
            ].map((preset) => (
              <button
                key={preset.value}
                type="button"
                onClick={() => setHeat(preset.value)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
                  heat === preset.value
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25",
                )}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={() => setRunning((value) => !value)}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" /> Jeda
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> Jalankan
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setRunning(false);
                setTemp(START_TEMP);
                setHeat(65);
              }}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <Gauge className="h-4 w-4 text-blue-600" />
            Data pengamatan
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Suhu awal</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">24,0 °C</dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Perubahan suhu (ΔT)</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {deltaT.toFixed(1)} °C
              </dd>
            </div>
            <div className="hairline" />
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Thermometer className="h-3.5 w-3.5" /> Kalor diserap (Q)
              </dt>
              <dd className="font-display text-base font-bold text-red-500 tabular-nums">
                {energy.toFixed(1)} kJ
              </dd>
            </div>
          </dl>
          <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">Q = m · c · ΔT</span>
            <br />
            Q = 0,2 kg × 4.200 J/kg·K × {deltaT.toFixed(1)} K
          </div>
        </div>
      </div>
    </div>
  );
}
