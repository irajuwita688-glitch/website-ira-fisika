"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ProfessorMood } from "@/components/professor/professor-scene";

const ProfessorScene = dynamic(
  () => import("@/components/professor/professor-scene"),
  { ssr: false, loading: () => null },
);

const TIPS = [
  "Geser slider satu per satu. Perhatikan besaran mana yang paling cepat berubah.",
  "Sebelum menghitung, tulis yang diketahui dan yang ditanya. Itu menyelamatkan banyak soal Asas Black.",
  "Periksa satuan dulu! Celsius dan Kelvin tidak boleh dicampur begitu saja dalam rumus.",
  "Bingung? Gambar sketsanya: mana benda yang melepas kalor, mana yang menerima kalor.",
  "Di simulasi 3D, seret scene untuk melihat dari sisi lain dan cubit untuk memperbesar.",
  "Rumus lebih mudah diingat kalau kamu tahu asalnya. Baca langkah penurunannya, jangan hanya hasil akhirnya.",
  "Salah itu bagian dari belajar. Baca umpan baliknya, lalu coba lagi — kamu pasti bisa!",
];

type ProfessorContextValue = {
  mood: ProfessorMood;
  message: string | null;
  bubbleOpen: boolean;
  react: (mood: ProfessorMood, message?: string, durationMs?: number) => void;
  praise: (message: string) => void;
  encourage: (message: string) => void;
  greet: (message: string) => void;
  thumbsUp: (message?: string) => void;
  nod: (message?: string) => void;
  showTip: () => void;
  dismiss: () => void;
};

const ProfessorContext = createContext<ProfessorContextValue | null>(null);

export function ProfessorProvider({ children }: { children: React.ReactNode }) {
  const [mood, setMood] = useState<ProfessorMood>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [bubbleOpen, setBubbleOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipIndex = useRef(0);

  const clearTimer = useCallback(() => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const dismiss = useCallback(() => {
    clearTimer();
    setBubbleOpen(false);
    setMood("idle");
  }, [clearTimer]);

  const react = useCallback(
    (nextMood: ProfessorMood, nextMessage?: string, durationMs = 4500) => {
      clearTimer();
      setMood(nextMood);
      if (nextMessage) {
        setMessage(nextMessage);
        setBubbleOpen(true);
      }
      timer.current = setTimeout(() => {
        setMood("idle");
        setBubbleOpen(false);
      }, durationMs);
    },
    [clearTimer],
  );

  const praise = useCallback(
    (text: string) => react("cheer", text, 5000),
    [react],
  );
  const encourage = useCallback(
    (text: string) => react("encourage", text, 5000),
    [react],
  );
  const greet = useCallback(
    (text: string) => react("wave", text, 6500),
    [react],
  );
  const thumbsUp = useCallback(
    (text?: string) => react("thumbsUp", text, 4200),
    [react],
  );
  const nod = useCallback(
    (text?: string) => react("nod", text, 4200),
    [react],
  );

  const showTip = useCallback(() => {
    if (bubbleOpen && mood === "think") {
      dismiss();
      return;
    }
    const tip = TIPS[tipIndex.current % TIPS.length];
    tipIndex.current += 1;
    react("think", `Tips: ${tip}`, 7500);
  }, [bubbleOpen, mood, dismiss, react]);

  const value = useMemo(
    () => ({
      mood,
      message,
      bubbleOpen,
      react,
      praise,
      encourage,
      greet,
      thumbsUp,
      nod,
      showTip,
      dismiss,
    }),
    [mood, message, bubbleOpen, react, praise, encourage, greet, thumbsUp, nod, showTip, dismiss],
  );

  return (
    <ProfessorContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-4 z-[60] flex items-end gap-2 sm:bottom-6 sm:left-6">
        <AnimatePresence>
          {bubbleOpen && message && (
            <motion.div
              key="prof-bubble"
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 10, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.95 }}
              transition={{ type: "spring", stiffness: 340, damping: 28 }}
              className="pointer-events-auto relative mb-1 max-w-[230px] rounded-2xl rounded-bl-md border border-slate-900/10 bg-white px-4 py-3 pr-8 text-xs leading-relaxed text-slate-700 shadow-soft backdrop-blur sm:max-w-xs"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-600">
                Prof. Kalor
              </p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">{message}</p>
              <button
                type="button"
                onClick={dismiss}
                aria-label="Tutup pesan Prof. Kalor"
                className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          type="button"
          onClick={showTip}
          aria-label="Prof. Kalor — klik untuk tips belajar"
          title="Klik Prof. Kalor untuk tips"
          className="pointer-events-auto group relative grid h-[76px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-full border border-white/80 bg-gradient-to-br from-blue-50 via-white to-orange-50 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.5)] ring-1 ring-slate-900/5 transition hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-18px_rgba(15,23,42,0.55)] sm:h-[88px] sm:w-[88px] dark:border-[#243352] dark:from-[#162036] dark:via-[#121c33] dark:to-[#162036]"
        >
          {/* absolute inset-0 memberi ukuran pasti pada kanvas; tanpa itu
              kanvas R3F jatuh ke ukuran bawaan 300×150 dan terpotong. */}
          <ProfessorScene
            mood={mood}
            className="absolute inset-0"
            cameraPosition={[0, 0.06, 4.9]}
            fov={34}
          />
          <span className="absolute right-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-[#121c33]" />
        </button>
      </div>
    </ProfessorContext.Provider>
  );
}

export function useProfessor() {
  const context = useContext(ProfessorContext);
  if (!context) {
    throw new Error("useProfessor harus dipakai di dalam ProfessorProvider");
  }
  return context;
}
