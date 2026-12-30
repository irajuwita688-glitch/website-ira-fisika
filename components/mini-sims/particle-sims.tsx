"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { SliderRow, StatTile } from "@/components/simulations/lab-ui";
import { Note, ResetButton, fmt } from "@/components/mini-sims/shared";
import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/* 1. Partikel vs suhu                                                */
/* ------------------------------------------------------------------ */

export function ParticleSim() {
  const [temp, setTemp] = useState(35);
  const [t, setT] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let last = 0;
    const loop = (now: number) => {
      if (now - last > 33) {
        last = now;
        setT(now / 1000);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(frame);
  }, []);

  const particles = useMemo(() => {
    let seed = 7;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    return Array.from({ length: 26 }, (_, index) => ({
      id: index,
      x: 18 + rand() * 284,
      y: 16 + rand() * 128,
      r: 4 + rand() * 2.6,
      phase: rand() * Math.PI * 2,
      amp: 5 + rand() * 7,
      wobble: 0.6 + rand() * 0.9,
    }));
  }, []);

  const speed = 0.15 + (temp / 100) * 2.3;
  const hue = 212 - (temp / 100) * 200;

  return (
    <div>
      <div className="overflow-hidden rounded-2xl border border-slate-900/8 bg-slate-950">
        <svg
          viewBox="0 0 320 160"
          className="h-auto w-full"
          role="img"
          aria-label={`Partikel bergerak dengan suhu ${temp} derajat Celsius`}
        >
          <defs>
            <radialGradient id="mini-particle-bg" cx="50%" cy="40%" r="75%">
              <stop offset="0%" stopColor={`hsl(${hue} 70% 30%)`} />
              <stop offset="100%" stopColor="#020617" />
            </radialGradient>
          </defs>
          <rect width="320" height="160" fill="url(#mini-particle-bg)" />
          {particles.map((p) => {
            const x = Math.min(
              308,
              Math.max(12, p.x + Math.sin(t * speed * p.wobble + p.phase) * p.amp),
            );
            const y = Math.min(
              148,
              Math.max(
                12,
                p.y +
                  Math.cos(t * speed * p.wobble * 0.85 + p.phase * 1.7) * p.amp,
              ),
            );
            return (
              <circle
                key={p.id}
                cx={x}
                cy={y}
                r={p.r}
                fill={`hsl(${hue + 18} 92% 64%)`}
                opacity="0.92"
              />
            );
          })}
          <text x="12" y="150" className="fill-white/55 text-[9px] font-medium">
            {temp} °C · {temp < 30 ? "dingin" : temp < 70 ? "hangat" : "panas"}
          </text>
        </svg>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-[minmax(0,1fr)_190px] sm:items-end">
        <SliderRow
          label="Suhu zat"
          value={temp}
          display={`${temp} °C`}
          min={0}
          max={100}
          onChange={setTemp}
        />
        <StatTile
          label="Laju rata-rata partikel"
          value={`×${fmt(0.4 + (temp / 100) * 2.6, 1)}`}
          tone="warm"
        />
      </div>

      <Note>
        Pada {temp} °C partikel bergoyang{" "}
        {temp < 30 ? "pelan" : temp < 70 ? "sedang" : "cepat"}. Yang berubah
        adalah <strong>energi kinetik rata-rata</strong> partikel, bukan jumlah
        partikelnya.
      </Note>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Pilah: suhu, kalor, atau energi dalam                           */
/* ------------------------------------------------------------------ */

type SortCategory = "Suhu" | "Kalor" | "Energi dalam";

const SORT_OPTIONS: SortCategory[] = ["Suhu", "Kalor", "Energi dalam"];

const SORT_ITEMS: {
  text: string;
  answer: SortCategory;
  why: string;
}[] = [
  {
    text: "Suhu air kopi di cangkirmu 70 °C.",
    answer: "Suhu",
    why: "Suhu adalah derajat panas suatu benda yang diukur dengan termometer; satuannya °C.",
  },
  {
    text: "Sebanyak 12.000 J kalor berpindah dari api ke air.",
    answer: "Kalor",
    why: "Kalor adalah energi yang berpindah karena perbedaan suhu. Satuannya joule, dan nilainya bergantung pada proses perpindahan.",
  },
  {
    text: "Total energi kinetik semua molekul air di dalam gelas.",
    answer: "Energi dalam",
    why: "Energi dalam adalah jumlah total energi kinetik dan potensial seluruh partikel benda. Nilainya bergantung pada jumlah partikel.",
  },
];

export function SortingSim() {
  const [answers, setAnswers] = useState<Record<number, SortCategory>>({});
  const correctCount = SORT_ITEMS.filter(
    (item, index) => answers[index] === item.answer,
  ).length;
  const allCorrect = correctCount === SORT_ITEMS.length;

  return (
    <div>
      <div className="space-y-3">
        {SORT_ITEMS.map((item, index) => {
          const picked = answers[index];
          const isCorrect = picked === item.answer;
          return (
            <div
              key={item.text}
              className={cn(
                "rounded-2xl border bg-white/80 p-3.5 transition-colors",
                picked
                  ? isCorrect
                    ? "border-emerald-300/80"
                    : "border-amber-300/80"
                  : "border-slate-900/8",
              )}
            >
              <div className="flex items-start gap-2.5">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-900 text-[10px] font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-[13px] font-medium leading-relaxed text-slate-800">
                  {item.text}
                </p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5 pl-8">
                {SORT_OPTIONS.map((option) => {
                  const active = picked === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [index]: option,
                        }))
                      }
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                        active
                          ? option === item.answer
                            ? "border-emerald-600 bg-emerald-600 text-white"
                            : "border-amber-500 bg-amber-500 text-white"
                          : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
              {picked && (
                <p
                  role="status"
                  className={cn(
                    "ml-8 mt-2.5 rounded-xl border px-3 py-2 text-[11.5px] leading-relaxed",
                    isCorrect
                      ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
                      : "border-amber-200 bg-amber-50/80 text-amber-800",
                  )}
                >
                  {isCorrect ? (
                    <strong>Tepat. </strong>
                  ) : (
                    <strong>
                      Belum tepat — jawabannya {item.answer}.{" "}
                    </strong>
                  )}
                  {item.why}
                </p>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        {allCorrect ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Ketiganya tepat! Kamu sudah bisa membedakan suhu, kalor, dan energi
            dalam.
          </p>
        ) : (
          <p className="text-[11.5px] text-slate-500">
            {correctCount} dari {SORT_ITEMS.length} pernyataan sudah tepat.
          </p>
        )}
        <ResetButton onClick={() => setAnswers({})} />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Latihan membaca termometer                                       */
/* ------------------------------------------------------------------ */

const READ_TARGETS = [18, 32, 45, 58, 76, 92];

const tempToY = (value: number) => 190 - (value / 100) * 156;

export function ThermoReadSim() {
  const [targetIndex, setTargetIndex] = useState(0);
  const [guess, setGuess] = useState(50);
  const [result, setResult] = useState<"idle" | "ok" | "low" | "high">("idle");

  const target = READ_TARGETS[targetIndex % READ_TARGETS.length];
  const liquidTop = tempToY(target);

  const check = () => {
    if (Math.abs(guess - target) <= 2) setResult("ok");
    else setResult(guess < target ? "low" : "high");
  };

  const nextQuestion = () => {
    setTargetIndex((value) => (value + 1) % READ_TARGETS.length);
    setGuess(Math.round(target / 10) * 10 + 10 > 100 ? 0 : 30);
    setResult("idle");
  };

  return (
    <div className="grid items-center gap-5 sm:grid-cols-[180px_minmax(0,1fr)]">
      <div className="mx-auto w-full max-w-[180px] overflow-hidden rounded-2xl border border-slate-900/8 bg-gradient-to-b from-white to-blue-50/60 p-2">
        <svg
          viewBox="0 0 160 250"
          className="h-auto w-full"
          role="img"
          aria-label="Termometer dengan skala 0 sampai 100 derajat Celsius"
        >
          <defs>
            <linearGradient id="mini-thermo-liquid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#dc2626" />
            </linearGradient>
          </defs>
          {/* tabung kaca */}
          <rect
            x="66"
            y="22"
            width="28"
            height="178"
            rx="14"
            fill="#e2e8f0"
            fillOpacity="0.55"
            stroke="#94a3b8"
            strokeWidth="1.5"
          />
          {/* zat cair */}
          <rect
            x="72"
            y={liquidTop}
            width="16"
            height={Math.max(10, 208 - liquidTop)}
            rx="8"
            fill="url(#mini-thermo-liquid)"
          />
          <circle cx="80" cy="216" r="20" fill="#dc2626" />
          <circle cx="74" cy="210" r="5" fill="#fca5a5" opacity="0.7" />
          {/* skala */}
          {Array.from({ length: 11 }, (_, i) => i * 10).map((tick) => {
            const y = tempToY(tick);
            const major = tick % 20 === 0;
            return (
              <g key={tick}>
                <line
                  x1={96}
                  y1={y}
                  x2={major ? 106 : 102}
                  y2={y}
                  stroke="currentColor"
                  strokeWidth={major ? 1.6 : 1}
                  className="text-slate-500"
                />
                {major && (
                  <text
                    x={110}
                    y={y + 3.5}
                    className="fill-slate-600 text-[10px] font-semibold"
                  >
                    {tick}
                  </text>
                )}
              </g>
            );
          })}
          <text x="80" y="246" textAnchor="middle" className="fill-slate-500 text-[9px] font-semibold">
            °C
          </text>
        </svg>
      </div>

      <div>
        <p className="text-[13px] font-medium leading-relaxed text-slate-700">
          Puncak zat cair berada di antara dua garis skala. Perkirakan suhunya,
          lalu geser slider dan tekan <strong>Periksa</strong> (toleransi ±2 °C).
        </p>
        <div className="mt-4">
          <SliderRow
            label="Perkiraanmu"
            value={guess}
            display={`${guess} °C`}
            min={0}
            max={100}
            onChange={(value) => {
              setGuess(value);
              setResult("idle");
            }}
          />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={check}
            className="rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
          >
            Periksa
          </button>
          <ResetButton onClick={nextQuestion} label="Soal baru" />
        </div>
        {result === "ok" && (
          <Note tone="ok">
            <strong>Tepat!</strong> Suhu sebenarnya {target} °C. Perhatikan bahwa
            setiap garis panjang bernilai 20 °C dan garis pendek di antaranya
            bernilai 10 °C.
          </Note>
        )}
        {result === "low" && (
          <Note tone="warn">
            Terlalu rendah. Puncak zat cair masih di atas angka {guess}. Coba
            perhatikan garis skala yang lebih tinggi.
          </Note>
        )}
        {result === "high" && (
          <Note tone="warn">
            Terlalu tinggi. Puncak zat cair masih di bawah angka {guess}. Coba
            perhatikan garis skala yang lebih rendah.
          </Note>
        )}
        {result === "idle" && (
          <Note>
            Tips: baca skala dari garis yang paling dekat dengan puncak zat
            cair. Setiap satu garis pendek = 10 °C.
          </Note>
        )}
      </div>
    </div>
  );
}
