"use client";

import { motion } from "framer-motion";
import {
  CupSoda,
  Droplets,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Snowflake,
  Thermometer,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/utils";

const MAX_ROOM_TEMP = 40;
const LATENT_HEAT = 334; // kJ/kg
const WATER_HEAT = 4.2; // kJ/kg·K

const cubes = [
  { left: "16%", top: "20%", size: 34, delay: 0 },
  { left: "44%", top: "14%", size: 40, delay: 0.2 },
  { left: "70%", top: "24%", size: 30, delay: 0.4 },
  { left: "30%", top: "38%", size: 28, delay: 0.6 },
  { left: "58%", top: "42%", size: 32, delay: 0.8 },
];

export function IceMeltLab() {
  const [roomTemp, setRoomTemp] = useState(28);
  const [iceMass, setIceMass] = useState(120);
  const [running, setRunning] = useState(false);
  const [sim, setSim] = useState({ melted: 0, waterTemp: 0 });

  useEffect(() => {
    if (!running) return;

    const interval = window.setInterval(() => {
      setSim((previous) => {
        if (previous.melted < 1) {
          const rate = 0.004 + (roomTemp / MAX_ROOM_TEMP) * 0.008;
          return { melted: Math.min(1, previous.melted + rate), waterTemp: 0 };
        }

        const nextTemp =
          previous.waterTemp + (roomTemp - previous.waterTemp) * 0.035;
        return { melted: 1, waterTemp: nextTemp };
      });
    }, 90);

    return () => window.clearInterval(interval);
  }, [running, roomTemp]);

  useEffect(() => {
    if (!running) return;
    if (sim.melted >= 1 && roomTemp - sim.waterTemp < 0.4) {
      setRunning(false);
      setSim({ melted: 1, waterTemp: roomTemp });
    }
  }, [running, sim, roomTemp]);

  const displayTemp = sim.melted < 1 ? 0 : sim.waterTemp;
  const complete = sim.melted >= 1 && roomTemp - sim.waterTemp < 0.5;
  const thermometerFill = Math.min(100, (displayTemp / MAX_ROOM_TEMP) * 100);

  const qMelt = useMemo(() => (iceMass / 1000) * LATENT_HEAT, [iceMass]);
  const qWarm = useMemo(
    () => (iceMass / 1000) * WATER_HEAT * displayTemp,
    [iceMass, displayTemp],
  );

  const status = complete
    ? { label: "Setimbang", tone: "emerald" as const }
    : sim.melted < 1
      ? { label: running ? "Es mencair" : "Siap dimulai", tone: "cool" as const }
      : { label: running ? "Air menghangat" : "Jeda", tone: "warm" as const };

  const reset = () => {
    setRunning(false);
    setSim({ melted: 0, waterTemp: 0 });
    setRoomTemp(28);
    setIceMass(120);
  };

  const toggleRunning = () => {
    if (complete) {
      setSim({ melted: 0, waterTemp: 0 });
      setRunning(true);
      return;
    }
    setRunning((value) => !value);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
      <div className="relative overflow-hidden rounded-[28px] border border-slate-900/10 bg-slate-950 shadow-soft">
        <div className="relative aspect-[4/3] w-full sm:aspect-[16/10] lg:aspect-auto lg:h-[520px]">
          <div className="pointer-events-none absolute -left-16 top-0 h-56 w-56 rounded-full bg-sky-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -right-10 bottom-0 h-56 w-56 rounded-full bg-orange-500/15 blur-3xl" />

          <div className="absolute inset-0 flex flex-col justify-between p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.1em] text-white/85 backdrop-blur sm:text-[10px] sm:tracking-[0.16em]">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Simulasi 03
                <span className="hidden sm:inline">· Es mencair</span>
              </span>
              <span
                className={cn(
                  "rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] backdrop-blur",
                  status.tone === "cool"
                    ? "border-sky-300/30 bg-sky-500/15 text-sky-100"
                    : status.tone === "warm"
                      ? "border-orange-300/30 bg-orange-500/15 text-orange-100"
                      : "border-emerald-300/30 bg-emerald-500/15 text-emerald-100",
                )}
              >
                {status.label}
              </span>
            </div>

            <div className="flex flex-1 items-center justify-center gap-6 py-4 sm:gap-10">
              <div className="relative h-52 w-36 shrink-0 sm:h-60 sm:w-40">
                <div className="absolute inset-x-0 bottom-0 top-3 overflow-hidden rounded-b-[2.25rem] rounded-t-2xl border-2 border-white/25 bg-white/5 backdrop-blur-[2px]">
                  <div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-500/40 to-sky-300/25 transition-[height] duration-300"
                    style={{ height: `${26 + sim.melted * 34}%` }}
                  />

                  {cubes.map((cube, index) => {
                    const remaining = 1 - sim.melted;
                    return (
                      <motion.span
                        key={index}
                        className="absolute rounded-md border border-white/50 bg-gradient-to-br from-white/85 to-sky-200/70 shadow-[inset_0_0_8px_rgba(255,255,255,0.65)]"
                        style={{
                          left: cube.left,
                          top: cube.top,
                          width: cube.size,
                          height: cube.size,
                        }}
                        animate={{
                          scale: 0.25 + remaining * 0.75,
                          opacity: Math.min(1, remaining * 1.6),
                          rotate: sim.melted * 18,
                        }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                      />
                    );
                  })}

                  <div className="absolute inset-x-0 bottom-0 h-1.5 bg-white/15" />
                </div>
                <div className="absolute -top-1 left-1/2 h-2.5 w-[115%] -translate-x-1/2 rounded-full border border-white/20 bg-white/10" />
                <span className="absolute -bottom-3 left-1/2 h-2 w-32 -translate-x-1/2 rounded-full bg-slate-900/60 blur-[2px]" />
              </div>

              <div className="flex flex-col items-center">
                <div className="relative h-36 w-6 overflow-hidden rounded-full border border-white/20 bg-white/10 sm:h-44">
                  <div
                    className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-400 via-amber-300 to-red-500 transition-[height] duration-300"
                    style={{ height: `${Math.max(4, thermometerFill)}%` }}
                  />
                </div>
                <div className="-mt-2 h-9 w-9 rounded-full border-[3px] border-white/70 bg-gradient-to-br from-sky-400 to-orange-400 shadow-lg" />
                <p className="mt-3 font-display text-3xl font-bold tabular-nums text-white sm:text-4xl">
                  {displayTemp.toFixed(1)}
                  <span className="ml-0.5 text-sm font-medium text-white/50">°C</span>
                </p>
                <p className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-white/45">
                  suhu campuran
                </p>
              </div>
            </div>

            <div className="flex items-end justify-between gap-3">
              <p className="flex items-center gap-1.5 text-[11px] text-white/55">
                <CupSoda className="h-3.5 w-3.5 text-sky-300" />
                Es {iceMass} g di udara {roomTemp} °C
              </p>
              <p className="hidden text-[11px] text-white/45 sm:block">
                Kalor dari udara dipakai untuk melebur es.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-50 text-sky-600">
                <Snowflake className="h-4 w-4" />
              </span>
              Kontrol percobaan
            </h3>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-600">
              {Math.round((1 - sim.melted) * 100)}% es
            </span>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="room-temp">Suhu ruangan</label>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {roomTemp} °C
                </span>
              </div>
              <input
                id="room-temp"
                type="range"
                min={10}
                max={MAX_ROOM_TEMP}
                step={1}
                value={roomTemp}
                onChange={(event) => setRoomTemp(Number(event.target.value))}
                className="thermal-range mt-2"
              />
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-500">
                <label htmlFor="ice-mass">Massa es</label>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {iceMass} g
                </span>
              </div>
              <input
                id="ice-mass"
                type="range"
                min={50}
                max={250}
                step={10}
                value={iceMass}
                onChange={(event) => {
                  setIceMass(Number(event.target.value));
                  setSim({ melted: 0, waterTemp: 0 });
                  setRunning(false);
                }}
                className="mt-2 h-2 w-full cursor-pointer accent-sky-500"
              />
            </div>
          </div>

          <div className="mt-5 flex gap-2.5">
            <button
              type="button"
              onClick={toggleRunning}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {running ? (
                <>
                  <Pause className="h-4 w-4" /> Jeda
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-current" /> {complete ? "Ulangi" : "Jalankan"}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-900/10 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </button>
          </div>

          <p className="mt-4 flex items-start gap-2 rounded-2xl bg-sky-50/70 px-3.5 py-3 text-[11px] leading-relaxed text-slate-600">
            <Droplets className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-500" />
            Selama es belum habis, suhu campuran bertahan di 0 °C. Kalor dari
            ruangan dipakai untuk mengubah wujud es, bukan menaikkan suhu.
          </p>
        </div>

        <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm sm:p-6">
          <h3 className="flex items-center gap-2 font-display text-base font-bold text-slate-900">
            <Gauge className="h-4 w-4 text-sky-600" />
            Data pengamatan
          </h3>
          <dl className="mt-4 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Suhu campuran</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {displayTemp.toFixed(1)} °C
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Es tersisa</dt>
              <dd className="font-semibold text-slate-900 tabular-nums">
                {((1 - sim.melted) * iceMass).toFixed(0)} g
              </dd>
            </div>
            <div className="hairline" />
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 text-slate-500">
                <Thermometer className="h-3.5 w-3.5" /> Kalor lebur (Q = mL)
              </dt>
              <dd className="font-display text-base font-bold text-sky-600 tabular-nums">
                {qMelt.toFixed(1)} kJ
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="text-slate-500">Kalor pemanasan (Q = mcΔT)</dt>
              <dd className="font-display text-base font-bold text-orange-600 tabular-nums">
                {qWarm.toFixed(2)} kJ
              </dd>
            </div>
          </dl>
          <div className="mt-4 rounded-2xl bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-600">
            <span className="font-semibold text-slate-800">
              Q<sub>lebur</sub> = m · L
            </span>
            <br />
            Q = {(iceMass / 1000).toFixed(2)} kg × 334 kJ/kg ={" "}
            {qMelt.toFixed(1)} kJ
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl border border-slate-900/8 bg-white/70 px-4 py-3 text-[11px] leading-relaxed text-slate-500">
          <CupSoda className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
          Ini seperti es teh di meja: minuman tetap dingin sampai esnya habis.
          Setelah itu barulah suhunya naik menuju suhu ruangan.
        </div>
      </div>
    </div>
  );
}
