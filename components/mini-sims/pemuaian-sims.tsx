"use client";

import { useState } from "react";
import { ChipGroup, SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, clamp, fmt } from "@/components/mini-sims/shared";

/* ------------------------------------------------------------------ */
/* 14. Muai panjang rel kereta                                         */
/* ------------------------------------------------------------------ */

const RAIL_MATERIALS = [
  { value: "invar", label: "Invar", alpha: 1.2e-6, label10: "1,2" },
  { value: "baja", label: "Baja", alpha: 11e-6, label10: "11" },
  { value: "tembaga", label: "Tembaga", alpha: 17e-6, label10: "17" },
  { value: "aluminium", label: "Aluminium", alpha: 24e-6, label10: "24" },
] as const;

type RailMaterial = (typeof RAIL_MATERIALS)[number]["value"];

const RAIL_LENGTH = 50; // meter

export function LinearExpansionSim() {
  const [materialId, setMaterialId] = useState<RailMaterial>("baja");
  const [deltaT, setDeltaT] = useState(40);
  const material = RAIL_MATERIALS.find((item) => item.value === materialId)!;

  const deltaM = RAIL_LENGTH * material.alpha * deltaT;
  const deltaMm = deltaM * 1000;
  const extension = 4 + deltaMm * 0.42;

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-b from-white to-slate-50 p-2">
        <svg
          viewBox="0 0 300 110"
          className="h-auto w-full"
          role="img"
          aria-label={`Rel sepanjang 50 meter bertambah panjang ${fmt(deltaMm, 1)} milimeter`}
        >
          <defs>
            <linearGradient id="mini-rail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#475569" />
            </linearGradient>
          </defs>
          {/* batang rel awal */}
          <rect x="12" y="44" width="222" height="20" rx="4" fill="url(#mini-rail)" />
          <rect x="18" y="48" width="210" height="3" rx="1.5" fill="#ffffff" opacity="0.35" />
          {/* bagian yang bertambah panjang */}
          <rect
            x="238"
            y="44"
            width={extension}
            height="20"
            rx="4"
            fill="#f97316"
            className="transition-all duration-300"
          />
          {/* penanda sambungan */}
          <line x1="235" y1="36" x2="235" y2="72" stroke="#f97316" strokeWidth="1.5" strokeDasharray="3 3" />
          <text x="123" y="34" textAnchor="middle" className="fill-slate-500 text-[10px] font-semibold">
            L₀ = 50 m
          </text>
          <text
            x={238 + extension / 2}
            y="82"
            textAnchor="middle"
            className="fill-orange-600 text-[10px] font-bold"
          >
            ΔL
          </text>
          <text
            x={238 + extension / 2}
            y="98"
            textAnchor="middle"
            className="fill-orange-600 text-[10px] font-bold"
          >
            +{fmt(deltaMm, 1)} mm
          </text>
        </svg>
      </div>

      <div className="mt-4 space-y-4">
        <ChipGroup
          label="Bahan rel"
          options={RAIL_MATERIALS.map((item) => ({
            value: item.value,
            label: `${item.label} (${item.label10} × 10⁻⁶)`,
          }))}
          value={materialId}
          onChange={setMaterialId}
        />
        <SliderRow
          label="Kenaikan suhu (ΔT)"
          value={deltaT}
          display={`${deltaT} °C`}
          min={0}
          max={80}
          step={5}
          onChange={setDeltaT}
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <StatTile
          label="Pertambahan panjang (ΔL)"
          value={`${fmt(deltaMm, 1)} mm`}
          tone="warm"
        />
        <StatTile
          label="Panjang akhir rel"
          value={`${fmt(RAIL_LENGTH + deltaM, 4)} m`}
          tone="cool"
        />
      </div>

      <div className="mt-3 rounded-2xl border border-slate-900/8 bg-white/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-600">
        <strong className="text-slate-800">Perhitungan:</strong> ΔL = L₀ · α · ΔT
        = 50 × {material.label10} × 10⁻⁶ × {deltaT} = {fmt(deltaM, 4)} m ={" "}
        <strong className="text-slate-800">{fmt(deltaMm, 1)} mm</strong>
      </div>

      <Note>
        Celah muai di sambungan rel harus sedikit lebih besar daripada ΔL agar
        rel tidak saling menekan dan melengkung saat panas. Ganti bahannya dan
        bandingkan: makin besar α, makin lebar celah yang dibutuhkan.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 15. Muai luas dan muai volume                                       */
/* ------------------------------------------------------------------ */

const AREA_MATERIALS = [
  { value: "kaca", label: "Kaca", alpha: 9e-6 },
  { value: "baja", label: "Baja", alpha: 11e-6 },
  { value: "aluminium", label: "Aluminium", alpha: 24e-6 },
] as const;

type AreaMaterial = (typeof AREA_MATERIALS)[number]["value"];
type ExpansionMode = "luas" | "volume";

function ExpansionSketch({
  mode,
  scale,
}: {
  mode: ExpansionMode;
  scale: number;
}) {
  if (mode === "luas") {
    const side = 60 * scale;
    const offset = (side - 60) / 2;
    return (
      <svg viewBox="0 0 150 130" className="h-auto w-full" aria-hidden="true">
        <rect
          x="45"
          y="35"
          width="60"
          height="60"
          rx="4"
          fill="none"
          stroke="#94a3b8"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <rect
          x={45 - offset}
          y={35 - offset}
          width={side}
          height={side}
          rx="4"
          fill="#f97316"
          fillOpacity="0.2"
          stroke="#f97316"
          strokeWidth="2.5"
        />
      </svg>
    );
  }

  const s = 46 * scale;
  const d = s * 0.38;
  const bx = 34;
  const by = 94;
  const front = { x: bx, y: by - s, w: s, h: s };
  const expanded = {
    front: `M ${bx} ${by - s} L ${bx} ${by} L ${bx + s} ${by} L ${bx + s} ${by - s} Z`,
    top: `M ${bx} ${by - s} L ${bx + d} ${by - s - d} L ${bx + d + s} ${by - s - d} L ${bx + s} ${by - s} Z`,
    side: `M ${bx + s} ${by - s} L ${bx + d + s} ${by - s - d} L ${bx + d + s} ${by - d} L ${bx + s} ${by} Z`,
  };
  return (
    <svg viewBox="0 0 150 130" className="h-auto w-full" aria-hidden="true">
      <g fill="none" stroke="#94a3b8" strokeWidth="1.4" strokeDasharray="5 4">
        <rect x="34" y="48" width="46" height="46" rx="3" />
        <path d="M34 48 L51.5 30.5 L97.5 30.5 L80 48" />
        <path d="M97.5 30.5 L97.5 76.5 L80 94" />
      </g>
      <path d={expanded.top} fill="#f97316" fillOpacity="0.16" stroke="#f97316" strokeWidth="2" strokeLinejoin="round" />
      <path d={expanded.side} fill="#ea580c" fillOpacity="0.18" stroke="#ea580c" strokeWidth="2" strokeLinejoin="round" />
      <rect
        x={front.x}
        y={front.y}
        width={front.w}
        height={front.h}
        rx="2"
        fill="#f97316"
        fillOpacity="0.24"
        stroke="#f97316"
        strokeWidth="2"
      />
    </svg>
  );
}

export function AreaVolumeSim() {
  const [mode, setMode] = useState<ExpansionMode>("luas");
  const [materialId, setMaterialId] = useState<AreaMaterial>("aluminium");
  const [deltaT, setDeltaT] = useState(50);
  const material = AREA_MATERIALS.find((item) => item.value === materialId)!;

  const isArea = mode === "luas";
  const coeff = (isArea ? 2 : 3) * material.alpha;
  const relative = coeff * deltaT; // rasio tanpa satuan
  const relativePercent = relative * 100;
  const deltaM2 = 2 * coeff * deltaT; // A₀ = 2 m²
  const deltaM3 = 1 * coeff * deltaT; // V₀ = 1 m³
  const scale = clamp(1 + relativePercent * 0.4, 1, 1.6);

  return (
    <div>
      <div className="grid items-center gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
        <div className="rounded-2xl border border-slate-900/8 bg-white/75 p-3">
          <ExpansionSketch mode={mode} scale={scale} />
          <p className="mt-1 text-center text-[9.5px] leading-snug text-slate-400">
            {isArea ? "Bidang memuai ke dua arah" : "Balok memuai ke tiga arah"}
            <br />
            (sketsa dilebih-lebihkan)
          </p>
        </div>

        <div className="space-y-4">
          <ChipGroup
            label="Jenis pemuaian"
            options={[
              { value: "luas", label: "Muai luas (β = 2α)" },
              { value: "volume", label: "Muai volume (γ = 3α)" },
            ]}
            value={mode}
            onChange={(value) => setMode(value as ExpansionMode)}
          />
          <ChipGroup
            label="Bahan"
            options={AREA_MATERIALS.map((item) => ({
              value: item.value,
              label: item.label,
            }))}
            value={materialId}
            onChange={setMaterialId}
          />
          <SliderRow
            label="Kenaikan suhu (ΔT)"
            value={deltaT}
            display={`${deltaT} °C`}
            min={0}
            max={100}
            step={10}
            onChange={setDeltaT}
          />
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-3">
        <StatTile
          label={isArea ? "Koefisien muai luas (β = 2α)" : "Koefisien muai volume (γ = 3α)"}
          value={`${fmt(coeff * 1e6, 0)} × 10⁻⁶`}
          unit="/°C"
          tone="cool"
        />
        <StatTile
          label={isArea ? "Pertambahan luas (A₀ = 2 m²)" : "Pertambahan volume (V₀ = 1 m³)"}
          value={
            isArea
              ? `${fmt(deltaM2 * 1e4, 1)} cm²`
              : `${fmt(deltaM3 * 1e3, 2)} L`
          }
          tone="warm"
        />
        <StatTile
          label="Relatif terhadap ukuran awal"
          value={`${fmt(relativePercent, 2)}%`}
          tone="good"
        />
      </div>

      <Note>
        {isArea
          ? `ΔA = A₀ · β · ΔT = 2 × ${fmt(coeff * 1e6, 0)} × 10⁻⁶ × ${deltaT} = ${fmt(deltaM2, 5)} m² = ${fmt(deltaM2 * 1e4, 1)} cm².`
          : `ΔV = V₀ · γ · ΔT = 1 × ${fmt(coeff * 1e6, 0)} × 10⁻⁶ × ${deltaT} = ${fmt(deltaM3, 5)} m³ = ${fmt(deltaM3 * 1e3, 2)} liter.`}{" "}
        Karena γ ≈ 3α dan β ≈ 2α, persentase pertambahan volume selalu sekitar
        1,5 kali pertambahan luas untuk kenaikan suhu yang sama.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 16. Strip bimetal melengkung                                        */
/* ------------------------------------------------------------------ */

const BIMETAL_PAIRS = [
  {
    value: "cu-fe",
    label: "Tembaga–Baja",
    high: "Tembaga",
    low: "Baja",
    deltaAlpha: 6e-6,
    highColor: "#f97316",
    lowColor: "#64748b",
  },
  {
    value: "kuningan-invar",
    label: "Kuningan–Invar",
    high: "Kuningan",
    low: "Invar",
    deltaAlpha: 17.8e-6,
    highColor: "#f59e0b",
    lowColor: "#475569",
  },
] as const;

type BimetalPairId = (typeof BIMETAL_PAIRS)[number]["value"];

const MAX_BEND_PRODUCT = 17.8e-6 * 200;

export function BimetalMiniSim() {
  const [pairId, setPairId] = useState<BimetalPairId>("cu-fe");
  const [deltaT, setDeltaT] = useState(100);
  const pair = BIMETAL_PAIRS.find((item) => item.value === pairId)!;

  const k = clamp((pair.deltaAlpha * deltaT) / MAX_BEND_PRODUCT, 0, 1);
  const bend = k * 86;
  const topLabelY = Math.max(16, 139 - bend - 16);

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-b from-white to-orange-50/50 p-2">
        <svg
          viewBox="0 0 320 190"
          className="h-auto w-full"
          role="img"
          aria-label={`Strip bimetal ${pair.label} melengkung dengan kelengkungan relatif ${Math.round(k * 100)} persen`}
        >
          {/* lapisan bawah: α kecil */}
          <path
            d={`M 30 153 Q 160 ${153 - 2 * bend} 290 153`}
            fill="none"
            stroke={pair.lowColor}
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* lapisan atas: α besar (sisi luar lengkungan) */}
          <path
            d={`M 30 139 Q 160 ${139 - 2 * bend} 290 139`}
            fill="none"
            stroke={pair.highColor}
            strokeWidth="11"
            strokeLinecap="round"
          />
          <text
            x="160"
            y={topLabelY}
            textAnchor="middle"
            className="fill-slate-700 text-[10px] font-bold transition-all duration-300"
          >
            α besar: {pair.high} (sisi luar)
          </text>
          <text
            x="160"
            y="178"
            textAnchor="middle"
            className="fill-slate-500 text-[10px] font-semibold"
          >
            α kecil: {pair.low} (sisi dalam)
          </text>
        </svg>
      </div>

      <div className="mt-4 space-y-4">
        <ChipGroup
          label="Pasangan logam"
          options={BIMETAL_PAIRS.map((item) => ({
            value: item.value,
            label: item.label,
          }))}
          value={pairId}
          onChange={setPairId}
        />
        <SliderRow
          label="Kenaikan suhu (ΔT)"
          value={deltaT}
          display={`${deltaT} °C`}
          min={0}
          max={200}
          step={10}
          onChange={setDeltaT}
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <StatTile
          label={`Selisih koefisien (Δα = α${pair.high.toLowerCase()} − α${pair.low.toLowerCase()})`}
          value={`${fmt(pair.deltaAlpha * 1e6, 1)} × 10⁻⁶`}
          unit="/°C"
          tone="neutral"
        />
        <StatTile
          label="Kelengkungan relatif"
          value={`${Math.round(k * 100)}%`}
          tone="warm"
        />
      </div>

      <Note
        tone={k === 0 ? "idle" : undefined}
      >
        {k === 0
          ? "Pada ΔT = 0 °C strip masih lurus. Naikkan suhu untuk mulai memanaskannya."
          : k < 0.2
            ? `Lengkungan masih landai. ${pair.high} memanjang sedikit lebih banyak daripada ${pair.low}, sehingga strip mulai menekuk ke arah ${pair.low}.`
            : k < 0.75
              ? `Strip melengkung jelas. Karena α ${pair.high} lebih besar, ia memanjang lebih banyak dan berada di sisi luar lengkungan, sedangkan ${pair.low} di sisi dalam.`
              : `Lengkungan sangat tajam! Prinsip inilah yang dipakai pada termostat setrika listrik dan alarm kebakaran: saat suhu cukup tinggi, bimetal melengkung dan memutus atau menyambung kontak listrik.`}
      </Note>
    </div>
  );
}
