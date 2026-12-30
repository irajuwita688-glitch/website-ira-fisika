"use client";

import { Lightbulb, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Format angka gaya Indonesia: 1.234,5 */
export const fmt = (value: number, digits = 1) =>
  value.toLocaleString("id-ID", { maximumFractionDigits: digits });

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export type Tone = "idle" | "ok" | "warn";

export function Note({
  tone = "idle",
  children,
}: {
  tone?: Tone;
  children: ReactNode;
}) {
  return (
    <p
      role="status"
      className={cn(
        "mt-3 flex items-start gap-2 rounded-xl border px-3 py-2.5 text-[12px] leading-relaxed",
        tone === "ok"
          ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
          : tone === "warn"
            ? "border-amber-200 bg-amber-50/80 text-amber-800"
            : "border-slate-900/8 bg-white/70 text-slate-600",
      )}
    >
      <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-70" />
      <span>{children}</span>
    </p>
  );
}

export function ResetButton({
  onClick,
  label = "Ulangi",
}: {
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center gap-1 rounded-full border border-slate-900/10 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-900/25 hover:text-slate-900"
    >
      <RotateCcw className="h-3 w-3" />
      {label}
    </button>
  );
}

/** Kartu hasil/highlight kecil dengan warna aksen lembut. */
export function Readout({
  label,
  value,
  unit,
  hint,
  tone = "warm",
}: {
  label: string;
  value: string;
  unit?: string;
  hint?: string;
  tone?: "warm" | "cool" | "violet" | "neutral";
}) {
  const tones = {
    warm: "border-orange-200/70 bg-orange-50/70 text-orange-700",
    cool: "border-blue-200/70 bg-blue-50/70 text-blue-700",
    violet: "border-violet-200/70 bg-violet-50/70 text-violet-700",
    neutral: "border-slate-900/8 bg-slate-50/80 text-slate-800",
  } as const;
  return (
    <div className={cn("rounded-2xl border px-4 py-3", tones[tone])}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] opacity-70">
        {label}
      </p>
      <p className="mt-1 font-display text-2xl font-bold tabular-nums leading-none">
        {value}
        {unit && (
          <span className="ml-1 text-xs font-semibold opacity-70">{unit}</span>
        )}
      </p>
      {hint && <p className="mt-1.5 text-[11px] leading-relaxed opacity-75">{hint}</p>}
    </div>
  );
}
