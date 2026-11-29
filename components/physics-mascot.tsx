"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { Flame } from "lucide-react";
import { useEffect } from "react";

export function PhysicsMascot() {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);

  useEffect(() => {
    if (reduceMotion) return;
    const handleMove = (event: PointerEvent) => {
      const x = (event.clientX / window.innerWidth - 0.5) * 2;
      const y = (event.clientY / window.innerHeight - 0.5) * 2;
      pointerX.set(Math.max(-1, Math.min(1, x)));
      pointerY.set(Math.max(-1, Math.min(1, y)));
    };
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [pointerX, pointerY, reduceMotion]);

  const springConfig = { stiffness: 110, damping: 18, mass: 0.6 };
  const rotateY = useSpring(
    useTransform(pointerX, [-1, 1], [-10, 10]),
    springConfig,
  );
  const rotateX = useSpring(
    useTransform(pointerY, [-1, 1], [8, -8]),
    springConfig,
  );
  const translateX = useSpring(
    useTransform(pointerX, [-1, 1], [-10, 10]),
    springConfig,
  );

  return (
    <div className="relative mx-auto w-full max-w-[380px] select-none">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-1/2 h-[86%] w-[86%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-tr from-blue-400/25 via-violet-300/20 to-orange-300/30 blur-3xl" />
      </div>

      <motion.div
        style={{
          rotateX: reduceMotion ? 0 : rotateX,
          rotateY: reduceMotion ? 0 : rotateY,
          x: reduceMotion ? 0 : translateX,
          transformPerspective: 1000,
        }}
        className="will-change-transform"
      >
        <div className="float-slow">
          <svg
            viewBox="0 0 360 430"
            className="h-auto w-full drop-shadow-[0_28px_36px_rgba(15,23,42,0.14)]"
            role="img"
            aria-label="Maskot ilmuwan fisika memegang termometer"
          >
            <defs>
              <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#eef4fd" />
              </linearGradient>
              <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#fbd7c2" />
                <stop offset="100%" stopColor="#f3bb9d" />
              </linearGradient>
              <linearGradient id="mercury" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="55%" stopColor="#f97316" />
                <stop offset="100%" stopColor="#fbbf24" />
              </linearGradient>
              <linearGradient id="hair" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4b3327" />
                <stop offset="100%" stopColor="#31211a" />
              </linearGradient>
              <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.55" />
              </linearGradient>
              <radialGradient id="bulbGlow">
                <stop offset="0%" stopColor="#ef4444" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* floor */}
            <ellipse
              cx="180"
              cy="404"
              rx="104"
              ry="15"
              fill="#0f172a"
              opacity="0.09"
            />

            {/* floating molecule - cool */}
            <motion.g
              animate={reduceMotion ? undefined : { y: [-4, 6, -4] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            >
              <line
                x1="54"
                y1="132"
                x2="86"
                y2="158"
                stroke="#93c5fd"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="54"
                y1="132"
                x2="42"
                y2="166"
                stroke="#93c5fd"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="54" cy="132" r="13" fill="#60a5fa" />
              <circle cx="54" cy="132" r="5.5" fill="#dbeafe" opacity="0.85" />
              <circle cx="87" cy="159" r="8.5" fill="#93c5fd" />
              <circle cx="41" cy="167" r="7" fill="#bfdbfe" />
            </motion.g>

            {/* floating molecule - warm */}
            <motion.g
              animate={reduceMotion ? undefined : { y: [5, -6, 5] }}
              transition={{ duration: 7.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <line
                x1="312"
                y1="112"
                x2="330"
                y2="142"
                stroke="#fdba74"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <line
                x1="312"
                y1="112"
                x2="290"
                y2="130"
                stroke="#fdba74"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <circle cx="312" cy="112" r="12" fill="#fb923c" />
              <circle cx="312" cy="112" r="5" fill="#ffedd5" opacity="0.9" />
              <circle cx="331" cy="143" r="8" fill="#fdba74" />
              <circle cx="289" cy="130" r="6.5" fill="#fed7aa" />
            </motion.g>

            {/* lab coat */}
            <path
              d="M120 248 C104 262 96 316 100 382 L260 382 C264 316 256 262 240 248 Z"
              fill="url(#coat)"
              stroke="#dbe4f0"
              strokeWidth="2"
            />
            <path
              d="M160 246 L180 288 L200 246 L188 240 L180 252 L172 240 Z"
              fill="#dbeafe"
            />
            {/* coat opening line */}
            <path
              d="M180 288 L180 382"
              stroke="#cbd5e1"
              strokeWidth="2"
              strokeLinecap="round"
            />
            {/* buttons */}
            <circle cx="180" cy="312" r="3.4" fill="#94a3b8" />
            <circle cx="180" cy="336" r="3.4" fill="#94a3b8" />
            <circle cx="180" cy="360" r="3.4" fill="#94a3b8" />
            {/* pocket + pen */}
            <rect
              x="204"
              y="312"
              width="30"
              height="26"
              rx="6"
              fill="#f1f5f9"
              stroke="#cbd5e1"
              strokeWidth="1.6"
            />
            <rect x="211" y="303" width="5" height="20" rx="2.5" fill="#ef4444" />
            <rect x="220" y="306" width="5" height="17" rx="2.5" fill="#3b82f6" />

            {/* arms */}
            <path
              d="M124 262 C106 276 96 308 96 332"
              stroke="url(#coat)"
              strokeWidth="22"
              strokeLinecap="round"
              fill="none"
            />
            <path
              d="M236 262 C256 272 270 290 274 304"
              stroke="url(#coat)"
              strokeWidth="22"
              strokeLinecap="round"
              fill="none"
            />

            {/* neck */}
            <rect x="164" y="204" width="32" height="40" rx="14" fill="#eeb59b" />

            {/* ears */}
            <circle cx="114" cy="158" r="13" fill="url(#skin)" />
            <circle cx="246" cy="158" r="13" fill="url(#skin)" />

            {/* head */}
            <circle
              cx="180"
              cy="152"
              r="68"
              fill="url(#skin)"
              stroke="#eeb59b"
              strokeWidth="1.5"
            />

            {/* hair bun */}
            <circle cx="180" cy="82" r="27" fill="url(#hair)" />
            <circle cx="180" cy="82" r="12" fill="#5c4033" opacity="0.6" />
            {/* hair cap */}
            <path
              d="M114 144 C112 100 140 78 180 78 C220 78 248 100 246 144 C236 122 214 112 196 116 C186 104 158 106 146 122 C132 128 120 134 114 144 Z"
              fill="url(#hair)"
            />
            {/* hair strand */}
            <path
              d="M146 122 C158 116 166 126 160 140"
              stroke="#3f2a20"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />

            {/* glasses */}
            <rect
              x="134"
              y="136"
              width="44"
              height="38"
              rx="13"
              fill="url(#glass)"
              stroke="#1f2937"
              strokeWidth="3.4"
            />
            <rect
              x="182"
              y="136"
              width="44"
              height="38"
              rx="13"
              fill="url(#glass)"
              stroke="#1f2937"
              strokeWidth="3.4"
            />
            <path
              d="M178 154 h4 M134 150 l-14 -4 M226 150 l14 -3"
              stroke="#1f2937"
              strokeWidth="3.4"
              strokeLinecap="round"
            />

            {/* eyes */}
            <motion.g
              style={{ transformBox: "fill-box", transformOrigin: "center" }}
              animate={reduceMotion ? undefined : { scaleY: [1, 1, 0.08, 1] }}
              transition={{
                duration: 5.4,
                times: [0, 0.9, 0.94, 1],
                repeat: Infinity,
                repeatDelay: 1.4,
              }}
            >
              <circle cx="156" cy="155" r="4.6" fill="#1f2937" />
              <circle cx="204" cy="155" r="4.6" fill="#1f2937" />
            </motion.g>

            {/* brows */}
            <path
              d="M146 128 q10 -6 20 -1 M194 127 q10 -5 20 1"
              stroke="#3f2a20"
              strokeWidth="3.2"
              strokeLinecap="round"
              fill="none"
            />

            {/* blush */}
            <ellipse cx="138" cy="180" rx="11" ry="6.5" fill="#f59e0b" opacity="0.28" />
            <ellipse cx="222" cy="180" rx="11" ry="6.5" fill="#f59e0b" opacity="0.28" />

            {/* smile */}
            <path
              d="M166 188 q14 13 28 0"
              stroke="#b45309"
              strokeWidth="3.4"
              strokeLinecap="round"
              fill="none"
            />

            {/* collar */}
            <path
              d="M150 214 l30 22 30 -22"
              stroke="#ffffff"
              strokeWidth="10"
              strokeLinecap="round"
              fill="none"
            />

            {/* thermometer */}
            <g transform="translate(292 306) rotate(13)">
              <ellipse cx="0" cy="74" rx="30" ry="30" fill="url(#bulbGlow)" />
              <rect
                x="-16"
                y="-100"
                width="32"
                height="160"
                rx="16"
                fill="#ffffff"
                stroke="#cbd5e1"
                strokeWidth="2.4"
              />
              <rect
                x="-6"
                y="-86"
                width="12"
                height="132"
                rx="6"
                fill="#e2e8f0"
              />
              <motion.rect
                x="-6"
                width="12"
                rx="6"
                fill="url(#mercury)"
                initial={{ y: -24, height: 70 }}
                animate={
                  reduceMotion
                    ? { y: -24, height: 70 }
                    : { y: [-6, -54, -6], height: [52, 100, 52] }
                }
                transition={{
                  duration: 4.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                  repeatDelay: 0.4,
                }}
              />
              <circle cx="0" cy="46" r="18" fill="#ef4444" />
              <circle cx="-5" cy="40" r="5" fill="#ffffff" opacity="0.35" />
              {/* ticks */}
              <g stroke="#94a3b8" strokeWidth="2" strokeLinecap="round">
                <path d="M6 -70 h7" />
                <path d="M6 -50 h7" />
                <path d="M6 -30 h7" />
                <path d="M6 -10 h7" />
                <path d="M6 10 h7" />
              </g>
            </g>

            {/* hand holding thermometer */}
            <circle cx="278" cy="308" r="15" fill="url(#skin)" />
            <path
              d="M266 302 q12 -6 22 2"
              stroke="#eeb59b"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />

            {/* steam curls */}
            <motion.g
              opacity="0.75"
              animate={reduceMotion ? undefined : { y: [-2, -7, -2], opacity: [0.5, 0.9, 0.5] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <path
                d="M318 178 c8 -10 -6 -16 2 -26 c6 -8 0 -12 4 -18"
                stroke="#fdba74"
                strokeWidth="3.4"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M334 194 c7 -9 -5 -14 2 -23"
                stroke="#fdba74"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
                opacity="0.7"
              />
            </motion.g>
          </svg>
        </div>
      </motion.div>

      {/* floating info chips */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6, duration: 0.6 }}
        className="float-slower absolute -left-2 top-6 flex items-center gap-2 whitespace-nowrap rounded-2xl border border-white/70 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-700 shadow-soft backdrop-blur-md sm:-left-6"
      >
        <span className="grid h-6 w-6 place-items-center rounded-full bg-orange-100 text-orange-600">
          <Flame className="h-3.5 w-3.5" />
        </span>
        Kalor berpindah
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.85, duration: 0.6 }}
        className="float-slow absolute bottom-1 right-0 flex items-center gap-2 whitespace-nowrap rounded-2xl border border-white/70 bg-slate-900/90 px-3 py-2 text-xs font-semibold text-white shadow-ember backdrop-blur-md sm:-right-2"
      >
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-70" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
        </span>
        T = 80 °C
      </motion.div>
    </div>
  );
}
