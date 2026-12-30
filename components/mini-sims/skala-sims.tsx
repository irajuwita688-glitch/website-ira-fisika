"use client";

import { Eye } from "lucide-react";
import { useState } from "react";
import { ChipGroup, SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, fmt } from "@/components/mini-sims/shared";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* Konversi skala bersama                                              */
/* ------------------------------------------------------------------ */

function ScaleTiles({ celsius }: { celsius: number }) {
  const tiles = [
    {
      label: "Celsius",
      value: fmt(celsius, 2),
      unit: "°C",
      tone: "cool" as const,
    },
    {
      label: "Réaumur",
      value: fmt(celsius * 0.8, 2),
      unit: "°R",
      tone: "neutral" as const,
    },
    {
      label: "Fahrenheit",
      value: fmt(celsius * 1.8 + 32, 2),
      unit: "°F",
      tone: "warm" as const,
    },
    {
      label: "Kelvin",
      value: fmt(celsius + 273.15, 2),
      unit: "K",
      tone: "good" as const,
    },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((tile) => (
        <StatTile
          key={tile.label}
          label={tile.label}
          value={tile.value}
          unit={tile.unit}
          tone={tile.tone}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Titik tetap skala suhu                                           */
/* ------------------------------------------------------------------ */

const FIXED_POINTS = [
  { label: "Es melebur", celsius: 0 },
  { label: "Air mendidih", celsius: 100 },
  { label: "Suhu tubuh", celsius: 37 },
  { label: "Nol mutlak", celsius: -273.15 },
];

export function FixedPointsSim() {
  const [index, setIndex] = useState(0);
  const point = FIXED_POINTS[index];

  return (
    <div>
      <ChipGroup
        label="Pilih titik acuan"
        options={FIXED_POINTS.map((item, itemIndex) => ({
          value: String(itemIndex),
          label: item.label,
        }))}
        value={String(index)}
        onChange={(value) => setIndex(Number(value))}
      />
      <div className="mt-4">
        <ScaleTiles celsius={point.celsius} />
      </div>
      <Note>
        Titik <strong>{point.label.toLowerCase()}</strong> menunjukkan angka
        berbeda di tiap skala, tetapi semuanya menyatakan suhu yang sama.
        Perhatikan bahwa jarak 1 °C sama dengan 1 K — hanya titik nolnya yang
        bergeser 273,15.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Simulasi konversi skala                                          */
/* ------------------------------------------------------------------ */

export function ConversionSim() {
  const [celsius, setCelsius] = useState(30);
  const fahrenheit = celsius * 1.8 + 32;
  const reaumur = celsius * 0.8;
  const kelvin = celsius + 273.15;

  return (
    <div>
      <SliderRow
        label="Suhu dalam Celsius"
        value={celsius}
        display={`${fmt(celsius, 1)} °C`}
        min={-50}
        max={150}
        step={5}
        onChange={setCelsius}
      />
      <div className="mt-4">
        <ScaleTiles celsius={celsius} />
      </div>
      <div className="mt-3 grid gap-2 rounded-2xl border border-slate-900/8 bg-white/70 p-3.5 text-[11.5px] leading-relaxed text-slate-600 sm:grid-cols-3">
        <p>
          <strong className="text-slate-800">Fahrenheit:</strong> 9/5 ×{" "}
          {fmt(celsius, 1)} + 32 = {fmt(fahrenheit, 2)} °F
        </p>
        <p>
          <strong className="text-slate-800">Réaumur:</strong> 4/5 ×{" "}
          {fmt(celsius, 1)} = {fmt(reaumur, 2)} °R
        </p>
        <p>
          <strong className="text-slate-800">Kelvin:</strong> {fmt(celsius, 1)}{" "}
          + 273,15 = {fmt(kelvin, 2)} K
        </p>
      </div>
      <Note>
        Perhatikan bahwa saat suhu naik 5 °C, Fahrenheit naik 9 °F sedangkan
        Réaumur naik 4 °R. Perbandingan intervalnya selalu C : R : (F − 32) = 5
        : 4 : 9.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Kesalahan paralaks membaca termometer                            */
/* ------------------------------------------------------------------ */

type EyePosition = "atas" | "sejajar" | "bawah";

const EYE_POSITIONS: {
  id: EyePosition;
  label: string;
  y: number;
}[] = [
  { id: "atas", label: "Mata dari atas", y: 56 },
  { id: "sejajar", label: "Mata sejajar", y: 100 },
  { id: "bawah", label: "Mata dari bawah", y: 144 },
];

const TRUE_READING = 32;
const EYE_X = 292;
const MENISCUS_X = 151;
const MENISCUS_Y = 100;
const SCALE_X = 176;

export function MeniscusSim() {
  const [position, setPosition] = useState<EyePosition | null>(null);
  const active = EYE_POSITIONS.find((item) => item.id === position) ?? null;
  const eyeY = active?.y ?? 100;

  const scaleY =
    MENISCUS_Y +
    ((SCALE_X - MENISCUS_X) * (eyeY - MENISCUS_Y)) / (EYE_X - MENISCUS_X);
  const reading = TRUE_READING - (scaleY - MENISCUS_Y) / 22;
  const isLevel = position === "sejajar";

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-b from-white to-sky-50/70">
        <svg
          viewBox="0 0 340 210"
          className="h-auto w-full"
          role="img"
          aria-label="Ilustrasi posisi mata saat membaca termometer"
        >
          {/* tabung kaca */}
          <rect
            x="134"
            y="8"
            width="34"
            height="194"
            rx="17"
            fill="#e2e8f0"
            fillOpacity="0.5"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          {/* zat cair */}
          <rect x="140" y="100" width="22" height="88" rx="11" fill="#ef4444" />
          <ellipse cx="151" cy="100" rx="11" ry="3.4" fill="#f87171" />

          {/* garis skala */}
          <line x1="170" y1="6" x2="170" y2="158" stroke="#94a3b8" strokeWidth="1.2" />
          {Array.from({ length: 13 }, (_, index) => 30 + index * 0.5).map((tick) => {
            const y = MENISCUS_Y + (TRUE_READING - tick) * 22;
            const major = Number.isInteger(tick);
            return (
              <g key={tick}>
                <line
                  x1="170"
                  y1={y}
                  x2={major ? 183 : 177}
                  y2={y}
                  stroke="#64748b"
                  strokeWidth={major ? 1.5 : 1}
                />
                {major && (
                  <text
                    x="188"
                    y={y + 3.5}
                    className="fill-slate-600 text-[10px] font-semibold"
                  >
                    {tick}
                  </text>
                )}
              </g>
            );
          })}
          <text x="188" y="158" className="fill-slate-500 text-[9px] font-semibold">
            °C
          </text>

          {/* garis pandang */}
          {active && (
            <>
              <line
                x1={EYE_X - 14}
                y1={eyeY}
                x2={SCALE_X}
                y2={scaleY}
                stroke={isLevel ? "#10b981" : "#f59e0b"}
                strokeWidth="1.8"
                strokeDasharray="5 4"
              />
              <circle
                cx={SCALE_X}
                cy={scaleY}
                r="3.6"
                fill={isLevel ? "#10b981" : "#f59e0b"}
                stroke="#ffffff"
                strokeWidth="1.2"
              />
            </>
          )}

          {/* mata */}
          <g opacity={active ? 1 : 0.3}>
            <ellipse
              cx={EYE_X}
              cy={eyeY}
              rx="14"
              ry="8.5"
              fill="#f8fafc"
              stroke="#475569"
              strokeWidth="1.5"
            />
            <circle cx={EYE_X} cy={eyeY} r="4.8" fill="#0f172a" />
            <circle cx={EYE_X - 1.6} cy={eyeY - 1.8} r="1.5" fill="#ffffff" />
            <text
              x={EYE_X}
              y={eyeY - 14}
              textAnchor="middle"
              className="fill-slate-500 text-[9px] font-semibold"
            >
              Mata
            </text>
          </g>
        </svg>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs font-semibold text-slate-700">
          Posisi mata:
        </span>
        {EYE_POSITIONS.map((item) => {
          const selected = position === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setPosition(item.id)}
              aria-pressed={selected}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                selected
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {active === null ? (
        <Note>
          Permukaan zat cair sebenarnya berada tepat di angka 32 °C. Coba ketiga
          posisi mata di atas — hanya satu yang menghasilkan bacaan 32,0 °C.
        </Note>
      ) : isLevel ? (
        <Note tone="ok">
          <strong>Tepat!</strong> Mata sejajar dengan permukaan zat cair
          (meniskus), sehingga terbaca 32,0 °C sesuai skala sebenarnya.
        </Note>
      ) : (
        <Note tone="warn">
          <strong>Terjadi kesalahan paralaks.</strong> Dari posisi ini terbaca{" "}
          {fmt(reading, 1)} °C, padahal seharusnya 32,0 °C — selisih{" "}
          {fmt(Math.abs(reading - TRUE_READING), 1)} °C. Posisi mata yang miring
          membuat garis pandang jatuh di skala yang salah.
        </Note>
      )}
    </div>
  );
}
