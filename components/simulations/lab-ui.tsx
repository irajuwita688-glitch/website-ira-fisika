"use client";

import { CheckCircle2, Lightbulb, RotateCcw, Target } from "lucide-react";
import { cn } from "@/lib/utils";

export function LabPanel({
  title,
  eyebrow,
  action,
  children,
  className,
}: {
  title?: string;
  eyebrow?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-[24px] border border-slate-900/8 bg-white p-4 shadow-sm sm:p-5",
        className,
      )}
    >
      {(title || eyebrow || action) && (
        <div className="mb-3 flex items-start justify-between gap-3">
          <div>
            {eyebrow && (
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                {eyebrow}
              </p>
            )}
            {title && (
              <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                {title}
              </h3>
            )}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SliderRow({
  label,
  value,
  display,
  min,
  max,
  step = 1,
  unit,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  display?: string;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  hint?: string;
}) {
  return (
    <label className="block">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold text-slate-700">{label}</span>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-bold tabular-nums text-slate-800">
          {display ?? `${value}${unit ? ` ${unit}` : ""}`}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label={label}
        className="thermal-range mt-2.5"
      />
      {hint && <p className="mt-1.5 text-[11px] text-slate-400">{hint}</p>}
    </label>
  );
}

export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label?: string;
  options: { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div>
      {label && (
        <p className="mb-1.5 text-xs font-semibold text-slate-700">{label}</p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => {
          const active = option.value === value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={active}
              title={option.hint}
              className={cn(
                "rounded-full border px-3 py-1.5 text-[11px] font-semibold transition",
                active
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function StatTile({
  label,
  value,
  unit,
  tone = "neutral",
}: {
  label: string;
  value: string;
  unit?: string;
  tone?: "cool" | "warm" | "neutral" | "good";
}) {
  const tones = {
    cool: "border-blue-200/70 bg-blue-50/70 text-blue-700",
    warm: "border-orange-200/70 bg-orange-50/70 text-orange-700",
    neutral: "border-slate-900/8 bg-slate-50/80 text-slate-800",
    good: "border-emerald-200/70 bg-emerald-50/70 text-emerald-700",
  } as const;
  return (
    <div className={cn("rounded-2xl border px-3 py-2.5", tones[tone])}>
      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] opacity-70">
        {label}
      </p>
      <p className="mt-0.5 text-[15px] font-bold tabular-nums leading-tight">
        {value}
        {unit && (
          <span className="ml-1 text-[10px] font-semibold opacity-70">{unit}</span>
        )}
      </p>
    </div>
  );
}

export type MissionTone = "idle" | "ok" | "warn";

export function MissionBox({
  title = "Misi",
  description,
  tone = "idle",
  message,
  children,
  onReset,
}: {
  title?: string;
  description: string;
  tone?: MissionTone;
  message?: string;
  children?: React.ReactNode;
  onReset?: () => void;
}) {
  return (
    <section
      className={cn(
        "rounded-[24px] border p-4 transition-colors sm:p-5",
        tone === "ok"
          ? "border-emerald-300/70 bg-emerald-50/70"
          : tone === "warn"
            ? "border-amber-300/70 bg-amber-50/70"
            : "border-violet-200/70 bg-violet-50/60",
      )}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "grid h-8 w-8 shrink-0 place-items-center rounded-xl",
            tone === "ok"
              ? "bg-emerald-500 text-white"
              : tone === "warn"
                ? "bg-amber-500 text-white"
                : "bg-violet-500 text-white",
          )}
        >
          {tone === "ok" ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <Target className="h-4 w-4" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
              {title}
            </p>
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-500 transition hover:text-slate-800"
              >
                <RotateCcw className="h-3 w-3" /> Ulangi
              </button>
            )}
          </div>
          <p className="mt-1 text-[13px] font-medium leading-relaxed text-slate-800">
            {description}
          </p>
          {children && <div className="mt-3">{children}</div>}
          {message && (
            <p
              role="status"
              className={cn(
                "mt-3 flex items-start gap-2 rounded-xl border px-3 py-2 text-[11.5px] leading-relaxed",
                tone === "ok"
                  ? "border-emerald-200 bg-white/70 text-emerald-800"
                  : tone === "warn"
                    ? "border-amber-200 bg-white/70 text-amber-800"
                    : "border-slate-900/8 bg-white/70 text-slate-600",
              )}
            >
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>{message}</span>
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
