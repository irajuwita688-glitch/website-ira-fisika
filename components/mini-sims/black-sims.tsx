"use client";

import { useState } from "react";
import { ChipGroup, SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, Readout, fmt } from "@/components/mini-sims/shared";

/* ------------------------------------------------------------------ */
/* 10. Campur air panas & dingin (Asas Black)                          */
/* ------------------------------------------------------------------ */

const C_WATER = 4200;
const HOT_MASS = 200;
const HOT_TEMP = 80;

export function BlackMixSim() {
  const [coldMass, setColdMass] = useState(200);
  const [coldTemp, setColdTemp] = useState(20);

  const equilibrium =
    (HOT_MASS * HOT_TEMP + coldMass * coldTemp) / (HOT_MASS + coldMass);
  const heatReleased = (HOT_MASS / 1000) * C_WATER * (HOT_TEMP - equilibrium);
  const ratio = (equilibrium - coldTemp) / (HOT_TEMP - coldTemp);

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <SliderRow
          label="Massa air dingin (m₂)"
          value={coldMass}
          display={`${coldMass} g`}
          min={50}
          max={500}
          step={50}
          onChange={setColdMass}
        />
        <SliderRow
          label="Suhu air dingin (T₂)"
          value={coldTemp}
          display={`${coldTemp} °C`}
          min={0}
          max={30}
          step={5}
          onChange={setColdTemp}
        />
      </div>

      <div className="mt-4 rounded-2xl border border-slate-900/8 bg-white/80 p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
          <span className="text-blue-600">
            Air dingin {coldMass} g · {coldTemp} °C
          </span>
          <span className="text-orange-600">Air panas 200 g · 80 °C</span>
        </div>
        <div className="relative mb-2 mt-9 h-3 rounded-full bg-gradient-to-r from-blue-500 via-emerald-400 to-orange-500">
          <div
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-300"
            style={{ left: `${ratio * 100}%` }}
          >
            <span className="absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-bold text-white shadow">
              Te = {fmt(equilibrium, 1)} °C
            </span>
            <span className="block h-5 w-5 rounded-full border-[3px] border-white bg-slate-900 shadow" />
          </div>
        </div>
        <div className="flex justify-between text-[10px] font-medium text-slate-400">
          <span>{coldTemp} °C</span>
          <span>80 °C</span>
        </div>
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        <Readout
          label="Suhu kesetimbangan (Te)"
          value={fmt(equilibrium, 1)}
          unit="°C"
          hint="Selalu berada di antara kedua suhu awal."
          tone="cool"
        />
        <Readout
          label="Kalor yang dilepas air panas"
          value={fmt(heatReleased / 1000, 1)}
          unit="kJ"
          hint="Sama besar dengan kalor yang diterima air dingin."
          tone="warm"
        />
      </div>

      <div className="mt-3 rounded-2xl border border-slate-900/8 bg-white/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-600">
        <strong className="text-slate-800">Perhitungan:</strong> Te = (m₁T₁ +
        m₂T₂) / (m₁ + m₂) = (200 × 80 + {coldMass} × {coldTemp}) /{" "}
        {HOT_MASS + coldMass} = <strong className="text-slate-800">{fmt(equilibrium, 2)} °C</strong>
      </div>

      <Note>
        Makin banyak atau makin dingin air yang ditambahkan, makin rendah suhu
        kesetimbangannya. Perhatikan bahwa Te tidak pernah melewati 80 °C
        maupun turun di bawah {coldTemp} °C.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 11. Wadah (kalorimeter) ikut menyerap kalor                         */
/* ------------------------------------------------------------------ */

const M_WATER = 0.2; // kg tiap bagian
const T_HOT = 80;
const T_COLD = 20;
const C_CALORIMETER = 0.1 * 900; // 100 g aluminium → 90 J/°C

export function CalorimeterSim() {
  const [include, setInclude] = useState(true);

  const without =
    (M_WATER * C_WATER * T_HOT + M_WATER * C_WATER * T_COLD) /
    (2 * M_WATER * C_WATER);
  const withJar =
    (M_WATER * C_WATER * T_HOT + (M_WATER * C_WATER + C_CALORIMETER) * T_COLD) /
    (2 * M_WATER * C_WATER + C_CALORIMETER);
  const absorbedByJar = C_CALORIMETER * (withJar - T_COLD);
  const active = include ? withJar : without;

  return (
    <div>
      <ChipGroup
        label="Cara menghitung suhu akhir"
        options={[
          { value: "ya", label: "Wadah ikut menyerap kalor" },
          { value: "tidak", label: "Abaikan wadah" },
        ]}
        value={include ? "ya" : "tidak"}
        onChange={(value) => setInclude(value === "ya")}
      />

      <div className="mt-4 grid grid-cols-2 gap-2">
        <StatTile
          label="Tanpa wadah"
          value={`${fmt(without, 1)} °C`}
          tone="neutral"
        />
        <StatTile
          label="Dengan wadah aluminium 100 g"
          value={`${fmt(withJar, 1)} °C`}
          tone="cool"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-slate-900/8 bg-white/80 px-4 py-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
            Suhu akhir yang dipakai
          </p>
          <p className="mt-0.5 text-[11.5px] text-slate-500">
            {include
              ? "Wadah ikut dipanaskan dari 20 °C bersama air dingin."
              : "Hanya dua bagian air yang dihitung."}
          </p>
        </div>
        <p className="font-display text-2xl font-bold tabular-nums text-slate-900">
          {fmt(active, 2)}
          <span className="ml-1 text-xs font-semibold text-slate-400">°C</span>
        </p>
      </div>

      <div className="mt-3 rounded-2xl border border-slate-900/8 bg-white/70 px-3.5 py-3 text-[11.5px] leading-relaxed text-slate-600">
        <strong className="text-slate-800">Perhitungan:</strong>{" "}
        {include ? (
          <>
            Te = (m₁cT₁ + (m₂c + C)T₂) / (m₁c + m₂c + C) = (0,2·4.200·80 +
            (0,2·4.200 + 90)·20) / (0,2·4.200 + 0,2·4.200 + 90) ={" "}
            <strong className="text-slate-800">{fmt(withJar, 2)} °C</strong>
          </>
        ) : (
          <>
            Te = (m₁cT₁ + m₂cT₂) / (m₁c + m₂c) = (0,2·4.200·80 + 0,2·4.200·20) /
            (0,2·4.200 + 0,2·4.200) ={" "}
            <strong className="text-slate-800">{fmt(without, 1)} °C</strong>
          </>
        )}
      </div>

      <Note tone={include ? "ok" : "idle"}>
        {include ? (
          <>
            Wadah aluminium 100 g memiliki kapasitas kalor C = m·c = 0,1 × 900 =
            90 J/°C. Wadah ikut menyerap sekitar{" "}
            <strong>{fmt(absorbedByJar / 1000, 2)} kJ</strong>, sehingga suhu
            akhir turun dari 50,0 °C menjadi {fmt(withJar, 1)} °C.
          </>
        ) : (
          <>
            Tanpa memperhitungkan wadah, suhu akhir tepat 50,0 °C karena kedua
            bagian air memiliki massa dan kalor jenis yang sama.
          </>
        )}
      </Note>
    </div>
  );
}
