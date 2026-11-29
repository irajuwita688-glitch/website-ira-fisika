"use client";

import { motion } from "framer-motion";
import {
  Flame,
  FlaskConical,
  RotateCcw,
  Scale,
  Snowflake,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { MixingCanvas } from "@/components/simulations/mixing-canvas";
import { cn } from "@/lib/utils";

const WATER_C = 4200;

const coldMaterials = [
  { id: "air", label: "Air", c: 4200 },
  { id: "aluminium", label: "Aluminium", c: 900 },
  { id: "besi", label: "Besi", c: 450 },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function MixingLab() {
  const [m1, setM1] = useState(300);
  const [t1, setT1] = useState(80);
  const [m2, setM2] = useState(200);
  const [t2, setT2] = useState(20);
  const [material, setMaterial] = useState("air");
  const [progress, setProgress] = useState(0);
  const [mixing, setMixing] = useState(false);

  const c2 = coldMaterials.find((item) => item.id === material)?.c ?? 4200;

  const teq = useMemo(
    () => (m1 * WATER_C * t1 + m2 * c2 * t2) / (m1 * WATER_C + m2 * c2),
    [m1, t1, m2, t2, c2],
  );

  const heatCapacity1 = (m1 / 1000) * WATER_C;
  const heatCapacity2 = (m2 / 1000) * c2;
  const totalCapacity = heatCapacity1 + heatCapacity2;

  const qRelease = (heatCapacity1 * (t1 - teq)) / 1000;
  const qAbsorb = (heatCapacity2 * (teq - t2)) / 1000;

  const displayT1 = lerp(t1, teq, progress);
  const displayT2 = lerp(t2, teq, progress);
  const isEqual = progress > 0.985;

  useEffect(() => {
    if (!mixing) return;
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const raw = Math.min(1, (now - start) / 2400);
      const eased =
        raw < 0.5 ? 4 * raw * raw * raw : 1 - Math.pow(-2 * raw + 2, 3) / 2;
      setProgress(eased);
      if (raw < 1) {
        frame = requestAnimationFrame(step);
      } else {
        setMixing(false);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [mixing]);

  const resetScenario = () => {
    setMixing(false);
    setProgress(0);
  };

  const statusLabel = isEqual
    ? "Setimbang"
    : mixing
      ? "Mencampur…"
      : "Siap dicampur";

  return (
    <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
      <div className="flex flex-col gap-4">
        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-red-50 text-red-500">
                <Flame className="h-4 w-4" />
              </span>
              Zat A · Air panas
            </h3>
            <span className="rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-semibold text-red-600">
              c = 4.200 J/kg·K
            </span>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="mass-a">Massa air</label>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {m1} g
                </span>
              </div>
              <input
                id="mass-a"
                type="range"
                min={100}
                max={500}
                step={50}
                value={m1}
                onChange={(event) => {
                  setM1(Number(event.target.value));
                  resetScenario();
                }}
                className="mt-2 h-2 w-full cursor-pointer accent-red-500"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="temp-a">Suhu awal</label>
                <span className="font-semibold text-red-600 tabular-nums">{t1} °C</span>
              </div>
              <input
                id="temp-a"
                type="range"
                min={40}
                max={100}
                step={1}
                value={t1}
                onChange={(event) => {
                  setT1(Number(event.target.value));
                  resetScenario();
                }}
                className="thermal-range mt-2"
              />
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-blue-600">
                <Snowflake className="h-4 w-4" />
              </span>
              Zat B · Dingin
            </h3>
            <select
              value={material}
              onChange={(event) => {
                setMaterial(event.target.value);
                resetScenario();
              }}
              aria-label="Jenis bahan zat B"
              className="rounded-full border border-slate-900/10 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              {coldMaterials.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="mass-b">Massa bahan</label>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {m2} g
                </span>
              </div>
              <input
                id="mass-b"
                type="range"
                min={100}
                max={500}
                step={50}
                value={m2}
                onChange={(event) => {
                  setM2(Number(event.target.value));
                  resetScenario();
                }}
                className="mt-2 h-2 w-full cursor-pointer accent-blue-500"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="temp-b">Suhu awal</label>
                <span className="font-semibold text-blue-600 tabular-nums">{t2} °C</span>
              </div>
              <input
                id="temp-b"
                type="range"
                min={0}
                max={40}
                step={1}
                value={t2}
                onChange={(event) => {
                  setT2(Number(event.target.value));
                  resetScenario();
                }}
                className="thermal-range mt-2"
              />
            </div>
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
              Kalor jenis {coldMaterials.find((item) => item.id === material)?.label}:{" "}
              {c2.toLocaleString("id-ID")} J/kg·K
            </p>
          </div>
        </div>

        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              setProgress(0);
              setMixing(true);
            }}
            disabled={mixing}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-thermal px-4 py-3.5 text-sm font-semibold text-white shadow-ember transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Sparkles className="h-4 w-4" />
            {mixing ? "Mencampur…" : "Campurkan kedua zat"}
          </button>
          <button
            type="button"
            onClick={() => {
              resetScenario();
              setM1(300);
              setT1(80);
              setM2(200);
              setT2(20);
              setMaterial("air");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white px-4 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
          >
            <RotateCcw className="h-4 w-4" /> Reset
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="relative overflow-hidden rounded-[28px] border border-slate-900/10 bg-slate-950 shadow-soft">
          <div className="relative aspect-[4/3] w-full sm:aspect-[16/11] lg:aspect-auto lg:h-[360px]">
            <MixingCanvas t1={t1} t2={t2} teq={teq} progress={progress} />

            <div className="pointer-events-none absolute inset-0 flex flex-col justify-between p-4">
              <div className="flex items-start justify-between gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/85 backdrop-blur sm:text-[10px] sm:tracking-[0.16em]">
                  <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                  Simulasi 02
                  <span className="hidden sm:inline">· Asas Black</span>
                </span>
                <span
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur",
                    isEqual
                      ? "border-emerald-300/30 bg-emerald-500/15 text-emerald-100"
                      : "border-white/20 bg-white/10 text-white/80",
                  )}
                >
                  {statusLabel}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-white/10 bg-white/8 px-3 py-2 backdrop-blur">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">
                    Zat A
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                    {displayT1.toFixed(1)} °C
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/8 px-3 py-2 backdrop-blur">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">
                    Zat B
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-white tabular-nums">
                    {displayT2.toFixed(1)} °C
                  </p>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/8 px-3 py-2 backdrop-blur">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-white/45">
                    Setimbang
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-orange-200 tabular-nums">
                    {teq.toFixed(1)} °C
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
                <Scale className="h-4 w-4 text-violet-600" />
                Neraca kalor
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Kalor yang dilepas zat panas = kalor yang diterima zat dingin
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                T campuran
              </p>
              <p className="font-display text-2xl font-bold text-slate-900 tabular-nums">
                {teq.toFixed(1)}
                <span className="ml-0.5 text-sm font-medium text-slate-400">°C</span>
              </p>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-red-500" />
                  Kapasitas kalor zat A
                </span>
                <span className="tabular-nums">{heatCapacity1.toFixed(0)} J/K</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-orange-400 to-red-500"
                  initial={false}
                  animate={{ width: `${(heatCapacity1 / totalCapacity) * 100}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between text-[11px] font-medium text-slate-500">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-blue-500" />
                  Kapasitas kalor zat B
                </span>
                <span className="tabular-nums">{heatCapacity2.toFixed(0)} J/K</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-600"
                  initial={false}
                  animate={{ width: `${(heatCapacity2 / totalCapacity) * 100}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-slate-900/6 bg-slate-50 px-3.5 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Q dilepas
              </p>
              <p className="mt-1 font-display text-lg font-bold text-red-500 tabular-nums">
                {Math.max(0, qRelease).toFixed(2)}
                <span className="ml-1 text-xs font-medium text-slate-400">kJ</span>
              </p>
            </div>
            <div className="rounded-2xl border border-slate-900/6 bg-slate-50 px-3.5 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Q diterima
              </p>
              <p className="mt-1 font-display text-lg font-bold text-blue-600 tabular-nums">
                {Math.max(0, qAbsorb).toFixed(2)}
                <span className="ml-1 text-xs font-medium text-slate-400">kJ</span>
              </p>
            </div>
          </div>

          <div className="mt-4 rounded-2xl bg-thermal-soft px-4 py-3 text-xs leading-relaxed text-slate-700">
            <span className="font-semibold text-slate-900">
              T<sub>c</sub> = (m₁c₁T₁ + m₂c₂T₂) / (m₁c₁ + m₂c₂)
            </span>
            <br />
            Model menganggap tidak ada kalor yang hilang ke lingkungan.
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-900/8 bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
          <FlaskConical className="mt-0.5 h-4 w-4 shrink-0 text-violet-500" />
          Coba ubah massa zat B menjadi 500 g dan bandingkan suhu campurannya.
          Zat dengan kapasitas kalor lebih besar lebih sulit berubah suhunya.
        </div>
      </div>
    </div>
  );
}
