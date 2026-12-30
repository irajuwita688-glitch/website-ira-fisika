"use client";

import { Flame } from "lucide-react";
import { useState } from "react";
import { ChipGroup, SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, clamp, fmt } from "@/components/mini-sims/shared";

/* ------------------------------------------------------------------ */
/* 12. Balapan hantaran panas (konduksi)                               */
/* ------------------------------------------------------------------ */

const CONDUCTORS = [
  { value: "tembaga", label: "Tembaga", k: 401 },
  { value: "aluminium", label: "Aluminium", k: 237 },
  { value: "besi", label: "Besi", k: 80 },
  { value: "kaca", label: "Kaca", k: 1 },
  { value: "kayu", label: "Kayu", k: 0.15 },
] as const;

type ConductorId = (typeof CONDUCTORS)[number]["value"];

export function ConductionMiniSim() {
  const [materialId, setMaterialId] = useState<ConductorId>("tembaga");
  const material = CONDUCTORS.find((item) => item.value === materialId)!;

  const relative = Math.sqrt(material.k / 401);
  const verdict =
    material.k >= 200
      ? "konduktor sangat baik"
      : material.k >= 50
        ? "konduktor cukup baik"
        : "isolator (penghantar buruk)";
  const reach =
    relative >= 0.98
      ? "hampir sepanjang batang"
      : relative >= 0.7
        ? "sekitar tiga perempat batang"
        : relative >= 0.4
          ? "sekitar setengah batang"
          : relative >= 0.1
            ? "hanya sebagian kecil batang"
            : "hanya di dekat ujung yang dipanaskan";

  return (
    <div>
      <ChipGroup
        label="Bahan batang"
        options={CONDUCTORS.map((item) => ({
          value: item.value,
          label: item.label,
        }))}
        value={materialId}
        onChange={setMaterialId}
      />

      <div className="mt-4 rounded-2xl border border-slate-900/8 bg-white/80 p-4">
        <div className="flex items-center justify-between text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1 text-orange-600">
            <Flame className="h-3.5 w-3.5" />
            Ujung dipanaskan
          </span>
          <span className="text-slate-500">Ujung lain</span>
        </div>
        <div className="relative mt-2 h-9 overflow-hidden rounded-xl border border-slate-900/10 bg-slate-100">
          <div
            className="absolute inset-y-0 left-0 rounded-r-xl bg-gradient-to-r from-orange-600 via-orange-400 to-amber-200 transition-[width] duration-500"
            style={{ width: `${Math.max(4, relative * 100)}%` }}
          />
          <div className="absolute inset-0 bg-grid opacity-20" />
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <StatTile
            label="Konduktivitas termal (k)"
            value={fmt(material.k, 2)}
            unit="W/m·K"
            tone="warm"
          />
          <StatTile
            label="Jarak rambat relatif (1 menit)"
            value={relative >= 0.02 ? `${Math.round(relative * 100)}%` : "< 2%"}
            tone="cool"
          />
          <StatTile
            label="Dibanding tembaga"
            value={material.k === 401 ? "1×" : `${fmt(401 / material.k, material.k < 1 ? 0 : 1)}×`}
            unit={material.k === 401 ? "acuan" : "lebih lambat"}
            tone="neutral"
          />
        </div>
      </div>

      <Note>
        <strong>{material.label}</strong> adalah {verdict} dengan k ={" "}
        {fmt(material.k, 2)} W/m·K. Dalam satu menit, panas merambat {reach}.
        Partikel logam tetap di tempatnya — hanya energi getarannya yang
        diteruskan ke partikel tetangga.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 13. Arus konveksi dalam wadah                                       */
/* ------------------------------------------------------------------ */

const CONVECTION_LOOP =
  "M150 150 C182 144 192 110 184 82 C176 56 124 56 116 82 C108 110 118 144 150 150 Z";

export function ConvectionMiniSim() {
  const [heat, setHeat] = useState(55);

  const duration = clamp(6 - (heat / 100) * 4.8, 1.2, 6);
  const flameOpacity = 0.35 + (heat / 100) * 0.65;

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-slate-950">
        <svg
          viewBox="0 0 300 200"
          className="h-auto w-full"
          role="img"
          aria-label={`Arus konveksi dalam wadah berisi zat cair yang dipanaskan dengan kuat pemanas ${heat} persen`}
        >
          <defs>
            <linearGradient id="mini-conv-water" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.35" />
              <stop
                offset="100%"
                stopColor={heat > 55 ? "#fb923c" : "#38bdf8"}
                stopOpacity={0.2 + (heat / 100) * 0.5}
              />
            </linearGradient>
            <radialGradient id="mini-conv-glow" cx="50%" cy="50%" r="50%">
              <stop
                offset="0%"
                stopColor="#fb923c"
                stopOpacity={0.25 + (heat / 100) * 0.45}
              />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="300" height="200" fill="#020617" />
          <ellipse cx="150" cy="162" rx="82" ry="30" fill="url(#mini-conv-glow)" />

          {/* wadah dan zat cair */}
          <path
            d="M92 40 L92 150 Q92 170 112 170 L188 170 Q208 170 208 150 L208 40 Z"
            fill="url(#mini-conv-water)"
          />
          <path
            d="M92 40 L92 150 Q92 170 112 170 L188 170 Q208 170 208 150 L208 40"
            fill="none"
            stroke="#94a3b8"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <line x1="84" y1="40" x2="216" y2="40" stroke="#94a3b8" strokeWidth="3" strokeLinecap="round" />

          {/* api di bawah wadah */}
          <g
            transform={`translate(150 188) scale(${(0.7 + (heat / 100) * 0.55).toFixed(2)})`}
            opacity={flameOpacity}
          >
            <path d="M0 6 C-10 0 -8 -11 0 -20 C8 -11 10 0 0 6 Z" fill="#fb923c" />
            <path d="M0 4 C-4.5 0 -3.5 -6 0 -11 C3.5 -6 4.5 0 0 4 Z" fill="#fde68a" />
          </g>

          {/* jalur arus */}
          <path
            d={CONVECTION_LOOP}
            fill="none"
            stroke="#94a3b8"
            strokeOpacity="0.35"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />

          {/* partikel zat cair yang mengalir mengikuti jalur */}
          {[0, 1, 2, 3].map((index) => (
            <circle
              key={`${duration.toFixed(2)}-${index}`}
              r="5.5"
              fill="#fbbf24"
              stroke="#ffffff"
              strokeWidth="1.2"
            >
              <animateMotion
                dur={`${duration.toFixed(2)}s`}
                begin={`-${((duration * index) / 4).toFixed(2)}s`}
                repeatCount="indefinite"
                path={CONVECTION_LOOP}
              />
            </circle>
          ))}

          <text x="222" y="98" className="fill-orange-300 text-[9px] font-bold">
            panas naik
          </text>
          <text x="80" y="120" textAnchor="end" className="fill-sky-300 text-[9px] font-bold">
            dingin turun
          </text>
          <text x="150" y="26" textAnchor="middle" className="fill-slate-400 text-[8.5px] font-medium">
            {heat === 0 ? "tanpa pemanas: arus diam" : heat < 40 ? "arus lambat" : heat < 75 ? "arus sedang" : "arus cepat"}
          </text>
        </svg>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px] sm:items-end">
        <SliderRow
          label="Kuat pemanas"
          value={heat}
          display={`${heat}%`}
          min={0}
          max={100}
          step={5}
          onChange={setHeat}
        />
        <StatTile
          label="Waktu satu putaran arus"
          value={`${fmt(duration, 1)} s`}
          tone="cool"
        />
      </div>

      <Note>
        Zat cair di dasar memanas, memuai, massa jenisnya mengecil, lalu naik.
        Zat cair yang lebih dingin di permukaan turun menggantikannya. Makin
        besar beda suhu, makin cepat arus konveksi berputar.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 17. Radiasi: jarak & warna permukaan                                */
/* ------------------------------------------------------------------ */

const SURFACES = [
  { value: "hitam", label: "Hitam pekat", eps: 0.95 },
  { value: "abu", label: "Abu-abu kusam", eps: 0.6 },
  { value: "perak", label: "Perak mengkilap", eps: 0.1 },
] as const;

type SurfaceId = (typeof SURFACES)[number]["value"];

const STEFAN_BOLTZMANN = 5.67e-8;
const PLATE_AREA = 0.05; // m²
const PLATE_TEMP = 600; // K

export function RadiationMiniSim() {
  const [distance, setDistance] = useState(2);
  const [surfaceId, setSurfaceId] = useState<SurfaceId>("hitam");
  const surface = SURFACES.find((item) => item.value === surfaceId)!;

  const power = surface.eps * STEFAN_BOLTZMANN * PLATE_AREA * PLATE_TEMP ** 4;
  const intensity = power / (4 * Math.PI * distance * distance);
  const rayOpacity = 0.2 + surface.eps * 0.65;

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-slate-950">
        <svg
          viewBox="0 0 300 190"
          className="h-auto w-full"
          role="img"
          aria-label={`Radiasi dari pelat 600 kelvin ke permukaan ${surface.label} pada jarak ${fmt(distance, 1)} meter`}
        >
          <defs>
            <radialGradient id="mini-rad-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fb923c" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#fb923c" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mini-rad-silver" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="45%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#cbd5e1" />
            </linearGradient>
          </defs>

          <rect width="300" height="190" fill="#020617" />
          <circle cx="38" cy="93" r="42" fill="url(#mini-rad-glow)" />

          {/* pelat sumber panas */}
          <rect x="30" y="62" width="14" height="62" rx="4" fill="#fb923c" />
          <rect x="34" y="67" width="4" height="52" rx="2" fill="#fde68a" opacity="0.8" />
          <text x="37" y="52" textAnchor="middle" className="fill-orange-300 text-[9px] font-bold">
            600 K
          </text>

          {/* sinar radiasi */}
          {[0, 1, 2, 3, 4, 5, 6].map((index) => (
            <line
              key={index}
              x1="52"
              y1={72 + index * 7}
              x2="242"
              y2={56 + index * 12}
              stroke="#fdba74"
              strokeWidth="1.6"
              opacity={rayOpacity}
              strokeDasharray="7 6"
            >
              <animate
                attributeName="stroke-dashoffset"
                from="26"
                to="0"
                dur="1.1s"
                repeatCount="indefinite"
              />
            </line>
          ))}

          {/* pelat penerima */}
          <rect
            x="242"
            y="44"
            width="13"
            height="98"
            rx="4"
            fill={surfaceId === "hitam" ? "#0b1220" : surfaceId === "abu" ? "#94a3b8" : "url(#mini-rad-silver)"}
            stroke={surfaceId === "hitam" ? "#94a3b8" : "#f8fafc"}
            strokeWidth="1.5"
          />
          <text x="248" y="34" textAnchor="middle" className="fill-slate-300 text-[9px] font-semibold">
            penerima
          </text>

          {/* garis jarak */}
          <line x1="44" y1="176" x2="246" y2="176" stroke="#64748b" strokeWidth="1.2" />
          <line x1="44" y1="170" x2="44" y2="182" stroke="#64748b" strokeWidth="1.2" />
          <line x1="246" y1="170" x2="246" y2="182" stroke="#64748b" strokeWidth="1.2" />
          {[1, 2, 3, 4, 5].map((meter) => (
            <line
              key={meter}
              x1={44 + (meter / 5) * 202}
              y1="172"
              x2={44 + (meter / 5) * 202}
              y2="180"
              stroke="#475569"
              strokeWidth="1.2"
            />
          ))}
          <text x="145" y="168" textAnchor="middle" className="fill-slate-200 text-[10px] font-bold">
            {fmt(distance, 1)} m
          </text>
        </svg>
      </div>

      <div className="mt-4 space-y-4">
        <SliderRow
          label="Jarak pelat penerima (d)"
          value={distance}
          display={`${fmt(distance, 1)} m`}
          min={1}
          max={5}
          step={0.5}
          onChange={setDistance}
        />
        <ChipGroup
          label="Warna & sifat permukaan penerima"
          options={SURFACES.map((item) => ({
            value: item.value,
            label: item.label,
          }))}
          value={surfaceId}
          onChange={setSurfaceId}
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <StatTile
          label="Daya pancar pelat (εσAT⁴)"
          value={`${fmt(power, 0)} W`}
          tone="warm"
        />
        <StatTile
          label="Kuat radiasi pada jarak d (P / 4πd²)"
          value={`${fmt(intensity, 2)} W/m²`}
          tone="cool"
        />
      </div>

      <Note>
        Pelat sumber bersuhu 600 K dengan luas 0,05 m². Permukaan{" "}
        <strong>{surface.label.toLowerCase()}</strong> memiliki emisivitas ε ={" "}
        {fmt(surface.eps, 2)}: makin hitam dan kusam, makin baik memancarkan dan
        menyerap radiasi. Karena kuat radiasi sebanding 1/d², jarak dua kali
        lebih jauh membuat intensitasnya menjadi seperempatnya.
      </Note>

      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        Catatan: radiasi tidak memerlukan medium, sehingga tetap bekerja di ruang
        hampa udara seperti panas matahari yang sampai ke bumi.
      </p>
    </div>
  );
}
