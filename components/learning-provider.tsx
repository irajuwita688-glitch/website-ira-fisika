"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const LEARNING_STORAGE_KEY = "ira-learning-v1";

export type QuizResult = {
  score: number;
  total: number;
  /** Waktu penyelesaian (epoch ms). */
  at: number;
};

export type LearningState = {
  bookmarks: string[];
  completed: string[];
  /** Persentase bacaan terakhir tiap materi (0–100). */
  reading: Record<string, number>;
  quiz: Record<string, QuizResult>;
};

const EMPTY_STATE: LearningState = {
  bookmarks: [],
  completed: [],
  reading: {},
  quiz: {},
};

type LearningContextValue = LearningState & {
  /** true setelah data localStorage selesai dimuat di browser. */
  ready: boolean;
  isBookmarked: (slug: string) => boolean;
  toggleBookmark: (slug: string) => boolean;
  isCompleted: (slug: string) => boolean;
  markCompleted: (slug: string, value?: boolean) => void;
  setReading: (slug: string, percent: number) => void;
  saveQuiz: (slug: string, score: number, total: number) => void;
  resetLearning: () => void;
};

const LearningContext = createContext<LearningContextValue | null>(null);

function sanitize(raw: unknown): LearningState {
  if (!raw || typeof raw !== "object") return EMPTY_STATE;
  const data = raw as Partial<LearningState>;
  const stringList = (value: unknown): string[] =>
    Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  const reading: Record<string, number> = {};
  if (data.reading && typeof data.reading === "object") {
    for (const [key, value] of Object.entries(data.reading)) {
      if (typeof value === "number" && Number.isFinite(value)) {
        reading[key] = Math.max(0, Math.min(100, Math.round(value)));
      }
    }
  }
  const quiz: Record<string, QuizResult> = {};
  if (data.quiz && typeof data.quiz === "object") {
    for (const [key, value] of Object.entries(data.quiz)) {
      const entry = value as Partial<QuizResult> | null;
      if (
        entry &&
        typeof entry.score === "number" &&
        typeof entry.total === "number" &&
        typeof entry.at === "number"
      ) {
        quiz[key] = { score: entry.score, total: entry.total, at: entry.at };
      }
    }
  }
  return {
    bookmarks: Array.from(new Set(stringList(data.bookmarks))),
    completed: Array.from(new Set(stringList(data.completed))),
    reading,
    quiz,
  };
}

/**
 * Menyimpan bookmark, progres membaca, materi selesai, dan skor kuis di
 * localStorage perangkat pengguna. Tidak ada data yang dikirim ke server.
 */
export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearningState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LEARNING_STORAGE_KEY);
      if (raw) setState(sanitize(JSON.parse(raw)));
    } catch {
      // localStorage bisa diblokir atau berisi data rusak; mulai dari kosong.
    }
    loaded.current = true;
    setReady(true);
  }, []);

  useEffect(() => {
    if (!loaded.current) return;
    try {
      window.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Abaikan bila penyimpanan penuh atau diblokir.
    }
  }, [state]);

  // Sinkronkan antar-tab yang terbuka.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== LEARNING_STORAGE_KEY) return;
      try {
        setState(event.newValue ? sanitize(JSON.parse(event.newValue)) : EMPTY_STATE);
      } catch {
        // abaikan
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const isBookmarked = useCallback(
    (slug: string) => state.bookmarks.includes(slug),
    [state.bookmarks],
  );

  const toggleBookmark = useCallback((slug: string) => {
    let added = false;
    setState((previous) => {
      const exists = previous.bookmarks.includes(slug);
      added = !exists;
      return {
        ...previous,
        bookmarks: exists
          ? previous.bookmarks.filter((item) => item !== slug)
          : [...previous.bookmarks, slug],
      };
    });
    return added;
  }, []);

  const isCompleted = useCallback(
    (slug: string) => state.completed.includes(slug),
    [state.completed],
  );

  const markCompleted = useCallback((slug: string, value = true) => {
    setState((previous) => {
      const exists = previous.completed.includes(slug);
      if (value === exists) return previous;
      return {
        ...previous,
        completed: value
          ? [...previous.completed, slug]
          : previous.completed.filter((item) => item !== slug),
      };
    });
  }, []);

  const setReading = useCallback((slug: string, percent: number) => {
    const next = Math.max(0, Math.min(100, Math.round(percent)));
    setState((previous) => {
      const current = previous.reading[slug] ?? 0;
      // Simpan capaian terjauh agar progres tidak mundur saat menggulir ke atas.
      if (next <= current) return previous;
      return { ...previous, reading: { ...previous.reading, [slug]: next } };
    });
  }, []);

  const saveQuiz = useCallback((slug: string, score: number, total: number) => {
    setState((previous) => {
      const existing = previous.quiz[slug];
      const bestScore = existing ? Math.max(existing.score, score) : score;
      return {
        ...previous,
        quiz: {
          ...previous.quiz,
          [slug]: { score: bestScore, total, at: Date.now() },
        },
      };
    });
  }, []);

  const resetLearning = useCallback(() => {
    setState(EMPTY_STATE);
  }, []);

  const value = useMemo<LearningContextValue>(
    () => ({
      ...state,
      ready,
      isBookmarked,
      toggleBookmark,
      isCompleted,
      markCompleted,
      setReading,
      saveQuiz,
      resetLearning,
    }),
    [
      state,
      ready,
      isBookmarked,
      toggleBookmark,
      isCompleted,
      markCompleted,
      setReading,
      saveQuiz,
      resetLearning,
    ],
  );

  return (
    <LearningContext.Provider value={value}>{children}</LearningContext.Provider>
  );
}

export function useLearning() {
  const context = useContext(LearningContext);
  if (!context) {
    throw new Error("useLearning harus dipakai di dalam LearningProvider");
  }
  return context;
}
