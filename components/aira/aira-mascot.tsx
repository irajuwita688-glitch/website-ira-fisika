"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

type AiraMood = "idle" | "happy" | "thinking";

export function AiraMascot({
  className,
  mood = "idle",
}: {
  className?: string;
  mood?: AiraMood;
}) {
  const rawId = useId();
  const id = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const bodyGradient = `aira-body-${id}`;
  const mercuryGradient = `aira-mercury-${id}`;
  const flameGradient = `aira-flame-${id}`;
  const glassGradient = `aira-glass-${id}`;

  const smiling = mood === "happy";
  const thinking = mood === "thinking";

  return (
    <svg
      viewBox="0 0 120 140"
      role="img"
      aria-label="Aira, asisten virtual Suhu dan Kalor"
      className={cn("h-16 w-auto", className)}
    >
      <defs>
        <linearGradient id={bodyGradient} x1="40" y1="26" x2="80" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#f8fafc" />
          <stop offset="1" stopColor="#e0f2fe" />
        </linearGradient>
        <linearGradient id={mercuryGradient} x1="60" y1="120" x2="60" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ef4444" />
          <stop offset="0.45" stopColor="#fb923c" />
          <stop offset="0.8" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#7dd3fc" />
        </linearGradient>
        <linearGradient id={flameGradient} x1="60" y1="2" x2="60" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="0.6" stopColor="#f97316" />
          <stop offset="1" stopColor="#ef4444" />
        </linearGradient>
        <linearGradient id={glassGradient} x1="44" y1="30" x2="76" y2="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>

      <ellipse cx="60" cy="133" rx="30" ry="4.5" fill="#0f172a" opacity="0.09" />

      {/* flame hair */}
      <g className="aira-flame">
        <path
          d="M60 2c4.6 6.2 9.4 10.4 7.6 16.2-1 3.4-4 5.2-7.6 5.2s-6.6-1.8-7.6-5.2C50.6 12.4 55.4 8.2 60 2Z"
          fill={`url(#${flameGradient})`}
        />
        <path d="M60 9c2 3 3.8 5.2 3 8-.6 1.8-1.8 2.6-3 2.6s-2.4-.8-3-2.6c-.8-2.8 1-5 3-8Z" fill="#fde68a" opacity="0.9" />
      </g>

      {/* cap */}
      <rect x="42" y="21" width="36" height="12" rx="6" fill="#0f172a" />
      <rect x="46" y="23.5" width="14" height="3" rx="1.5" fill="#ffffff" opacity="0.28" />

      {/* arms */}
      <path d="M42 82c-6 1.4-9.6 5-10.6 10.4" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M78 82c6 1.4 9.6 5 10.6 10.4" stroke="#94a3b8" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <circle cx="30.6" cy="94.4" r="4.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
      <circle cx="89.4" cy="94.4" r="4.4" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />

      {/* body */}
      <rect x="40" y="26" width="40" height="88" rx="20" fill={`url(#${bodyGradient})`} stroke="#0f172a" strokeOpacity="0.12" strokeWidth="1.5" />
      <rect x="43.5" y="31" width="12" height="52" rx="6" fill={`url(#${glassGradient})`} opacity="0.55" />

      {/* thermometer track + mercury */}
      <rect x="52" y="40" width="16" height="60" rx="8" fill="#e2e8f0" />
      <rect x="54" y="58" width="12" height="42" rx="6" fill={`url(#${mercuryGradient})`} />
      <circle cx="60" cy="112" r="16.5" fill={`url(#${mercuryGradient})`} stroke="#0f172a" strokeOpacity="0.12" strokeWidth="1.5" />
      <ellipse cx="55" cy="107" rx="4.6" ry="3.4" fill="#ffffff" opacity="0.45" transform="rotate(-24 55 107)" />

      {/* face */}
      <g className="aira-eyes" fill="#0f172a">
        <ellipse cx="51.4" cy="60" rx="2.9" ry={thinking ? 3.4 : 3.1} />
        <ellipse cx="68.6" cy="60" rx="2.9" ry={thinking ? 3.4 : 3.1} />
        <circle cx="52.5" cy="58.8" r="0.9" fill="#ffffff" />
        <circle cx="69.7" cy="58.8" r="0.9" fill="#ffffff" />
      </g>
      <circle cx="45.6" cy="66.5" r="3.2" fill="#fb7185" opacity="0.35" />
      <circle cx="74.4" cy="66.5" r="3.2" fill="#fb7185" opacity="0.35" />

      {thinking ? (
        <ellipse cx="60" cy="70.5" rx="2.4" ry="2.8" fill="#0f172a" />
      ) : (
        <path
          d={smiling ? "M52.5 67.2c2.2 4.6 12.8 4.6 15 0" : "M54 68.2c1.8 3.1 10.2 3.1 12 0"}
          stroke="#0f172a"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {smiling && (
        <g fill="#fbbf24">
          <path d="M86 34l1.4 3.1 3.1 1.4-3.1 1.4L86 43l-1.4-3.1-3.1-1.4 3.1-1.4L86 34Z" />
          <path d="M33 44l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1 1-2.2Z" opacity="0.8" />
        </g>
      )}
    </svg>
  );
}
