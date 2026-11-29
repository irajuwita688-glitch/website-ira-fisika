"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Flame, Snowflake, Thermometer } from "lucide-react";
import { useState } from "react";

const MIN = -50;
const MAX = 100;

const markers = [
  { value: -50, label: "−50 °C", note: "Dingin ekstrem" },
  { value: 0, label: "0 °C", note: "Es mencair" },
  { value: 37, label: "37 °C", note: "Suhu tubuh" },
  { value: 100, label: "100 °C", note: "Air mendidih" },
];

const presets = [
  { label: "Freezer", value: -18 },
  { label: "Ruang", value: 25 },
  { label: "Tubuh", value: 37 },
  { label: "Kopi", value: 60 },
  { label: "Mendidih", value: 100 },
];

type Tone = "cool" | "neutral" | "warm" | "hot";

const toneText: Record<Tone, string> = {
  cool: "text-blue-600",
  neutral: "text-slate-900",
  warm: "text-orange-600",
  hot: "text-red-600",
};

function describe(temp: number): { title: string; note: string; tone: Tone } {
  if (temp < 0)
    return {
      title: "Di bawah titik beku",
      note: "Seperti di dalam freezer atau musim salju. Air membeku menjadi es.",
      tone: "cool",
    };
  if (temp < 10)
    return {
      title: "Dingin",
      note: "Sejuk dan menyegarkan, seperti air minum dari kulkas.",
      tone: "cool",
    };
  if (temp < 25)
    return {
      title: "Sejuk",
      note: "Nyaman untuk belajar, seperti udara pagi hari.",
      tone: "cool",
    };
  if (temp < 32)
    return {
      title: "Suhu ruang",
      note: "Kisaran suhu ruang yang nyaman, sekitar 25 °C.",
      tone: "neutral",
    };
  if (temp < 45)
    return {
      title: "Hangat",
      note: "37 °C adalah suhu tubuh manusia; 40 °C kira-kira air mandi hangat.",
      tone: "warm",
    };
  if (temp < 80)
    return {
      title: "Panas",
      note: "Seperti kopi atau air mandi panas. Hati-hati saat menyentuhnya.",
      tone: "warm",
    };
  if (temp < 100)
    return {
      title: "Sangat panas",
      note: "Hampir mendidih — uap mulai terlihat di permukaan air.",
      tone: "hot",
    };
  return {
    title: "Air mendidih",
    note: "Pada 1 atm, air mendidih tepat di 100 °C.",
    tone: "hot",
  };
}

export function ThermalScale() {
  const reduceMotion = useReducedMotion();
  const [temp, setTemp] = useState(25);

  const percent = ((temp - MIN) / (MAX - MIN)) * 100;
  const info = describe(temp);
  const bulbColor = temp <= 10 ? "#38bdf8" : temp < 45 ? "#fb923c" : "#ef4444";

  return (
    <section className="mx-auto w-full max-w-7xl px-5 sm:px-8">
      <div className="relative overflow-hidden rounded-[28px] border border-white/80 bg-white/70 px-5 py-6 shadow-sm backdrop-blur sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
            Spektrum suhu
          </p>
          <p className="text-[11px] font-medium text-slate-400">
            Skala Celsius · 1 atm
          </p>
        </div>

        <div className="mt-5 grid gap-7 sm:grid-cols-[auto_1fr] sm:items-center sm:gap-9">
          <div className="flex items-end gap-5">
            <div className="relative flex flex-col items-center">
              <div className="relative h-40 w-7 overflow-hidden rounded-full border border-slate-900/10 bg-slate-100 shadow-inner">
                <motion.div
                  className="absolute inset-x-0 bottom-0 overflow-hidden"
                  initial={false}
                  animate={{ height: `${Math.max(2, percent)}%` }}
                  transition={
                    reduceMotion
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 140, damping: 22 }
                  }
                >
                  <div className="absolute inset-x-0 bottom-0 h-40 w-full bg-gradient-to-t from-sky-400 via-amber-400 to-red-500" />
                </motion.div>
                <div className="absolute inset-y-1.5 left-1.5 w-1.5 rounded-full bg-white/55" />
              </div>
              <div
                className="-mt-2.5 h-11 w-11 rounded-full border-4 border-white shadow-md transition-colors duration-300"
                style={{ backgroundColor: bulbColor }}
              />
            </div>

            <div className="pb-1">
              <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                <Thermometer className="h-3.5 w-3.5" />
                Suhu sekarang
              </p>
              <p
                className={`mt-1 font-display text-5xl font-bold leading-none tabular-nums transition-colors duration-300 ${toneText[info.tone]}`}
              >
                {temp}
                <span className="ml-1 text-lg font-semibold text-slate-400">°C</span>
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-800">{info.title}</p>
              <p className="mt-1 max-w-[16rem] text-[11px] leading-relaxed text-slate-500">
                {info.note}
              </p>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-3 text-xs font-medium text-slate-500">
              <label htmlFor="suhu-sekarang" className="flex items-center gap-1.5">
                <Snowflake className="h-3.5 w-3.5 text-blue-500" />
                Geser suhu
              </label>
              <span className="tabular-nums">
                {MIN} °C — {MAX} °C
              </span>
              <Flame className="h-3.5 w-3.5 text-orange-500" />
            </div>

            <input
              id="suhu-sekarang"
              type="range"
              min={MIN}
              max={MAX}
              step={1}
              value={temp}
              onChange={(event) => setTemp(Number(event.target.value))}
              aria-valuetext={`${temp} derajat Celsius`}
              className="thermal-range mt-3"
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {presets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setTemp(preset.value)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                    temp === preset.value
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="relative mt-6">
              <div
                role="img"
                aria-label={`Spektrum suhu dari minus 50 derajat Celsius hingga 100 derajat Celsius. Suhu sekarang ${temp} derajat Celsius.`}
                className="relative h-3.5 w-full overflow-hidden rounded-full bg-thermal"
              >
                <div className="absolute inset-0 bg-noise opacity-20" />
                {markers.map((marker) => (
                  <span
                    key={marker.value}
                    style={{ left: `${((marker.value - MIN) / (MAX - MIN)) * 100}%` }}
                    className="absolute top-0 h-full w-[2px] -translate-x-1/2 bg-white/45"
                  />
                ))}
              </div>

              <motion.span
                aria-hidden="true"
                initial={false}
                className="absolute -top-1.5 h-6 w-1 -translate-x-1/2 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/10"
                animate={{ left: `${percent}%` }}
                transition={
                  reduceMotion
                    ? { duration: 0 }
                    : { type: "spring", stiffness: 220, damping: 26 }
                }
              />

              <div className="relative mt-3 h-12">
                {markers.map((marker, index) => {
                  const isFirst = index === 0;
                  const isLast = index === markers.length - 1;
                  return (
                    <div
                      key={marker.value}
                      style={{
                        left: `${((marker.value - MIN) / (MAX - MIN)) * 100}%`,
                      }}
                      className={`absolute top-0 ${
                        isFirst
                          ? ""
                          : isLast
                            ? "-translate-x-full"
                            : "-translate-x-1/2"
                      }`}
                    >
                      <span
                        className={`block h-2 w-2 rounded-full bg-slate-900/70 ${
                          isFirst ? "ml-0" : isLast ? "ml-auto" : "mx-auto"
                        }`}
                      />
                      <p
                        className={`mt-2 whitespace-nowrap text-xs font-semibold text-slate-800 ${
                          isFirst
                            ? "text-left"
                            : isLast
                              ? "text-right"
                              : "text-center"
                        }`}
                      >
                        {marker.label}
                      </p>
                      <p
                        className={`mt-0.5 hidden whitespace-nowrap text-[10px] text-slate-400 sm:block ${
                          isFirst
                            ? "text-left"
                            : isLast
                              ? "text-right"
                              : "text-center"
                        }`}
                      >
                        {marker.note}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
              Naikkan atau turunkan slider — kolom termometer ikut bergerak sesuai
              suhu.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
