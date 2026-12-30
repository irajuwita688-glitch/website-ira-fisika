"use client";

import { useState } from "react";
import { ChipGroup, SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, Readout, fmt } from "@/components/mini-sims/shared";

/* ------------------------------------------------------------------ */
/* 7. Kalkulator Q = m · c · ΔT                                        */
/* ------------------------------------------------------------------ */

const HEAT_MATERIALS = [
  { value: "air", label: "Air (4.200)", c: 4200 },
  { value: "aluminium", label: "Aluminium (900)", c: 900 },
  { value: "besi", label: "Besi (450)", c: 450 },
  { value: "tembaga", label: "Tembaga (390)", c: 390 },
] as const;

type HeatMaterialId = (typeof HEAT_MATERIALS)[number]["value"];

export function HeatFormulaSim() {
  const [mass, setMass] = useState(2);
  const [deltaT, setDeltaT] = useState(30);
  const [materialId, setMaterialId] = useState<HeatMaterialId>("air");
  const material = HEAT_MATERIALS.find((item) => item.value === materialId)!;

  const q = mass * material.c * deltaT;
  const useKilo = q >= 1000;

  return (
    <div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_250px] lg:items-stretch">
        <div className="space-y-4">
          <ChipGroup
            label="Jenis zat (kalor jenis c dalam J/kg·°C)"
            options={HEAT_MATERIALS.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            value={materialId}
            onChange={setMaterialId}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <SliderRow
              label="Massa (m)"
              value={mass}
              display={`${fmt(mass, 1)} kg`}
              min={0.5}
              max={5}
              step={0.5}
              onChange={setMass}
            />
            <SliderRow
              label="Kenaikan suhu (ΔT)"
              value={deltaT}
              display={`${deltaT} °C`}
              min={10}
              max={90}
              step={5}
              onChange={setDeltaT}
            />
          </div>
        </div>

        <Readout
          label="Kalor yang dibutuhkan (Q)"
          value={fmt(useKilo ? q / 1000 : q, 1)}
          unit={useKilo ? "kJ" : "J"}
          hint={`Q = ${fmt(mass, 1)} × ${fmt(material.c, 0)} × ${deltaT} = ${fmt(q, 0)} J`}
          tone="warm"
        />
      </div>

      <Note>
        Dengan massa dan kenaikan suhu yang sama, air membutuhkan kalor paling
        banyak karena kalor jenisnya terbesar. Logam seperti tembaga cepat panas
        justru karena kalor jenisnya kecil.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 8. Energi listrik menjadi kalor                                     */
/* ------------------------------------------------------------------ */

export function ElectricHeatSim() {
  const [power, setPower] = useState(300);
  const [minutes, setMinutes] = useState(5);

  const energy = power * minutes * 60;
  const deltaT = energy / 4200; // 1 kg air
  const finalT = 25 + deltaT;

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <SliderRow
          label="Daya pemanas (P)"
          value={power}
          display={`${power} W`}
          min={100}
          max={500}
          step={50}
          onChange={setPower}
        />
        <SliderRow
          label="Lama pemanasan (t)"
          value={minutes}
          display={`${minutes} menit`}
          min={1}
          max={8}
          step={1}
          onChange={setMinutes}
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <StatTile
          label="Energi listrik (W = P · t)"
          value={`${fmt(energy / 1000, 1)} kJ`}
          tone="warm"
        />
        <StatTile
          label="Kenaikan suhu (ΔT = Q / m·c)"
          value={`+${fmt(deltaT, 1)} °C`}
          tone="cool"
        />
        <StatTile
          label="Suhu akhir 1 kg air (awal 25 °C)"
          value={`${fmt(finalT, 1)} °C`}
          tone="good"
        />
      </div>

      <div className="mt-3 rounded-2xl border border-slate-900/8 bg-white/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-600">
        <strong className="text-slate-800">Perhitungan:</strong> W = P · t ={" "}
        {power} W × {minutes * 60} s = {fmt(energy, 0)} J. Jika seluruh energi
        diserap 1 kg air (c = 4.200 J/kg·°C), ΔT = {fmt(energy, 0)} / (1 ×
        4.200) = {fmt(deltaT, 1)} °C.
      </div>

      <Note>
        Dua kali daya atau dua kali waktu berarti dua kali energi listrik,
        sehingga kenaikan suhunya juga dua kali lipat — selama tidak ada kalor
        yang hilang ke lingkungan.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Grafik pemanasan es (kalor laten)                                */
/* ------------------------------------------------------------------ */

const PHASE_LEFT = 36;
const PHASE_RIGHT = 328;
const PHASE_TOP = 14;
const PHASE_BOTTOM = 152;
const PHASE_WIDTH = PHASE_RIGHT - PHASE_LEFT;
const PHASE_HEIGHT = PHASE_BOTTOM - PHASE_TOP;

const phaseX = (p: number) => PHASE_LEFT + (p / 100) * PHASE_WIDTH;
const phaseY = (t: number) => PHASE_BOTTOM - ((t + 10) / 120) * PHASE_HEIGHT;

function phaseAt(p: number) {
  if (p < 10)
    return {
      t: -10 + p,
      phase: "Es memanas",
      detail: "Suhu es naik dari −10 °C menuju 0 °C.",
    };
  if (p < 25)
    return {
      t: 0,
      phase: "Es melebur",
      detail:
        "Suhu tetap 0 °C. Kalor dipakai untuk mengubah es menjadi air (kalor lebur).",
    };
  if (p < 75)
    return {
      t: (p - 25) * 2,
      phase: "Air memanas",
      detail:
        "Setelah semua es mencair, suhu air naik dari 0 °C menuju 100 °C.",
    };
  if (p < 90)
    return {
      t: 100,
      phase: "Air mendidih",
      detail:
        "Suhu tetap 100 °C. Kalor dipakai untuk mengubah air menjadi uap (kalor uap).",
    };
  return {
    t: 100 + (p - 90),
    phase: "Uap memanas",
    detail: "Setelah semua air menguap, suhu uap naik melewati 100 °C.",
  };
}

function phaseTrace(maxP: number) {
  const points: string[] = [];
  for (let p = 0; p <= maxP; p += 1) {
    points.push(`${phaseX(p).toFixed(2)} ${phaseY(phaseAt(p).t).toFixed(2)}`);
  }
  points.push(`${phaseX(maxP).toFixed(2)} ${phaseY(phaseAt(maxP).t).toFixed(2)}`);
  return `M ${points.join(" L ")}`;
}

const PHASE_BANDS = [
  { from: 0, to: 10, tone: "#94a3b8", opacity: 0.08, label: "es" },
  { from: 10, to: 25, tone: "#3b82f6", opacity: 0.14, label: "melebur" },
  { from: 25, to: 75, tone: "#f97316", opacity: 0.08, label: "air" },
  { from: 75, to: 90, tone: "#3b82f6", opacity: 0.14, label: "mendidih" },
  { from: 90, to: 100, tone: "#f97316", opacity: 0.08, label: "uap" },
];

export function PhaseSim() {
  const [progress, setProgress] = useState(40);
  const stage = phaseAt(progress);

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-b from-white to-orange-50/40 p-2">
        <svg
          viewBox="0 0 340 196"
          className="h-auto w-full"
          role="img"
          aria-label={`Grafik suhu pemanasan es. Tahap saat ini: ${stage.phase} pada ${fmt(stage.t, 1)} derajat Celsius`}
        >
          {PHASE_BANDS.map((band) => (
            <g key={band.label}>
              <rect
                x={phaseX(band.from)}
                y={PHASE_TOP}
                width={phaseX(band.to) - phaseX(band.from)}
                height={PHASE_HEIGHT}
                fill={band.tone}
                opacity={band.opacity}
              />
              <text
                x={(phaseX(band.from) + phaseX(band.to)) / 2}
                y="168"
                textAnchor="middle"
                className="fill-slate-500 text-[8.5px] font-semibold"
              >
                {band.label}
              </text>
            </g>
          ))}

          {/* sumbu dan garis bantu */}
          <line x1={PHASE_LEFT} y1={PHASE_BOTTOM} x2={PHASE_RIGHT} y2={PHASE_BOTTOM} stroke="currentColor" className="text-slate-300" strokeWidth="1.2" />
          {[0, 100].map((tick) => (
            <g key={tick}>
              <line
                x1={PHASE_LEFT}
                y1={phaseY(tick)}
                x2={PHASE_RIGHT}
                y2={phaseY(tick)}
                stroke="currentColor"
                className="text-slate-300"
                strokeWidth="1"
                strokeDasharray="4 5"
              />
              <text
                x={PHASE_LEFT - 6}
                y={phaseY(tick) + 3}
                textAnchor="end"
                className="fill-slate-500 text-[9px] font-semibold"
              >
                {tick}
              </text>
            </g>
          ))}
          <text x="8" y="10" className="fill-slate-500 text-[8.5px] font-semibold">
            suhu (°C)
          </text>
          <text x="182" y="190" textAnchor="middle" className="fill-slate-500 text-[8.5px] font-semibold">
            waktu pemanasan →
          </text>

          {/* kurva penuh dan kurva aktif */}
          <path d={phaseTrace(100)} fill="none" stroke="currentColor" className="text-slate-300" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          <path d={phaseTrace(progress)} fill="none" stroke="#f97316" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round" />

          {/* titik berjalan */}
          <circle cx={phaseX(progress)} cy={phaseY(stage.t)} r="8" fill="#fb923c" opacity="0.25" />
          <circle cx={phaseX(progress)} cy={phaseY(stage.t)} r="5" fill="#f97316" stroke="#ffffff" strokeWidth="1.6" />
        </svg>
      </div>

      <div className="mt-4">
        <SliderRow
          label="Geser waktu pemanasan"
          value={progress}
          display={`${progress}%`}
          min={0}
          max={100}
          onChange={setProgress}
        />
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-[170px_minmax(0,1fr)] sm:items-center">
        <StatTile label="Suhu campuran" value={`${fmt(stage.t, 1)} °C`} tone="warm" />
        <div>
          <p className="text-sm font-bold text-slate-900">{stage.phase}</p>
          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
            {stage.detail}
          </p>
        </div>
      </div>

      <Note>
        Dua bagian datar pada grafik disebut <strong>plateau</strong>: di 0 °C
        (es melebur) dan 100 °C (air mendidih). Selama perubahan wujud
        berlangsung, kalor terus masuk tetapi tidak dipakai menaikkan suhu.
      </Note>
    </div>
  );
}
