"use client";

import {
  Check,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Target,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLearning } from "@/components/learning-provider";
import { useProfessor } from "@/components/professor/professor-provider";
import type { QuizQuestion } from "@/lib/quizzes";
import { cn } from "@/lib/utils";

const LETTERS = ["A", "B", "C", "D", "E"];

/**
 * Kuis pilihan ganda dengan umpan balik instan. Jawaban langsung dinilai di
 * klien, penjelasan muncul setelah memilih, dan skor terbaik disimpan lewat
 * LearningProvider. Prof. Kalor memuji saat skor bagus dan menyemangati bila
 * belum.
 */
export function Quiz({
  slug,
  questions,
}: {
  slug: string;
  questions: QuizQuestion[];
}) {
  const { ready, quiz, saveQuiz } = useLearning();
  const { praise, encourage } = useProfessor();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [attempt, setAttempt] = useState(0);
  const savedKey = useRef<string | null>(null);

  const total = questions.length;
  const answeredCount = questions.filter(
    (question) => answers[question.id] !== undefined,
  ).length;
  const correctCount = questions.filter(
    (question) => answers[question.id] === question.answer,
  ).length;
  const finished = total > 0 && answeredCount === total;
  const scorePercent = total > 0 ? Math.round((correctCount / total) * 100) : 0;
  const passed = scorePercent >= 70;
  const best = ready ? quiz[slug] : undefined;

  useEffect(() => {
    if (!finished || !ready) return;
    const key = `${attempt}:${correctCount}`;
    if (savedKey.current === key) return;
    savedKey.current = key;
    saveQuiz(slug, correctCount, total);
    if (passed) {
      praise(
        `Kuis selesai! Skor kamu ${correctCount}/${total}. Pemahamanmu makin kuat — lanjut ke modul berikutnya!`,
      );
    } else {
      encourage(
        `Skor kamu ${correctCount}/${total}. Tidak apa-apa! Baca lagi penjelasan tiap soal, lalu tekan “Kerjakan ulang”. Kamu pasti bisa!`,
      );
    }
  }, [
    finished,
    ready,
    attempt,
    correctCount,
    total,
    passed,
    slug,
    saveQuiz,
    praise,
    encourage,
  ]);

  if (total === 0) return null;

  const reset = () => {
    setAnswers({});
    setAttempt((value) => value + 1);
  };

  return (
    <section
      id="kuis"
      aria-label="Kuis pemahaman"
      className="mt-10 scroll-mt-24 overflow-hidden rounded-[28px] border border-slate-900/8 bg-white shadow-sm"
    >
      <div
        className="relative overflow-hidden px-5 py-6 text-white sm:px-7 sm:py-7"
        style={{
          background:
            "linear-gradient(120deg, #4338ca 0%, #2563eb 48%, #0891b2 100%)",
        }}
      >
        <div className="pointer-events-none absolute -right-10 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-36 w-36 rounded-full bg-amber-300/20 blur-2xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur">
              <Sparkles className="h-3 w-3" />
              Kuis interaktif
            </span>
            <h2 className="mt-3 font-display text-2xl font-bold leading-tight sm:text-[1.7rem]">
              Uji pemahamanmu
            </h2>
            <p className="mt-1.5 max-w-lg text-sm leading-relaxed text-white/80">
              Pilih satu jawaban dan langsung dapatkan umpan balik beserta
              penjelasannya. Skor terbaikmu tersimpan otomatis.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-2 text-[11px] font-semibold">
            <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 backdrop-blur">
              {total} soal
            </span>
            {best && (
              <span className="rounded-full border border-white/25 bg-white/15 px-3 py-1.5 backdrop-blur">
                Terbaik {best.score}/{best.total}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-4 p-5 sm:p-7">
        {finished && (
          <div
            role="status"
            className={cn(
              "rounded-2xl border p-4 sm:p-5",
              passed
                ? "border-emerald-200 bg-emerald-50/80"
                : "border-amber-200 bg-amber-50/80",
            )}
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <span
                  className={cn(
                    "grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white",
                    passed ? "bg-emerald-500" : "bg-amber-500",
                  )}
                >
                  {passed ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <Target className="h-6 w-6" />
                  )}
                </span>
                <div>
                  <p
                    className={cn(
                      "font-display text-lg font-bold",
                      passed ? "text-emerald-900" : "text-amber-900",
                    )}
                  >
                    {passed
                      ? "Luar biasa, kamu paham!"
                      : "Hampir benar — ayo coba lagi!"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    Skor kamu{" "}
                    <strong className="text-slate-900">
                      {correctCount} dari {total}
                    </strong>{" "}
                    ({scorePercent}%).{" "}
                    {passed
                      ? "Kamu siap melanjutkan ke modul berikutnya."
                      : "Pelajari lagi penjelasan di bawah, lalu ulangi kuisnya."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={reset}
                className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Kerjakan ulang
              </button>
            </div>
          </div>
        )}

        {questions.map((question, questionIndex) => {
          const selected = answers[question.id];
          const answered = selected !== undefined;
          const isCorrect = selected === question.answer;
          return (
            <div
              key={question.id}
              className={cn(
                "rounded-2xl border p-4 transition-colors sm:p-5",
                !answered
                  ? "border-slate-900/8 bg-white"
                  : isCorrect
                    ? "border-emerald-200 bg-emerald-50/40"
                    : "border-amber-200 bg-amber-50/40",
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-[11px] font-bold",
                    !answered
                      ? "bg-slate-900 text-white"
                      : isCorrect
                        ? "bg-emerald-500 text-white"
                        : "bg-amber-500 text-white",
                  )}
                >
                  {questionIndex + 1}
                </span>
                <p className="text-sm font-semibold leading-relaxed text-slate-900 sm:text-[15px]">
                  {question.question}
                </p>
              </div>

              <div className="mt-3.5 grid gap-2 sm:pl-10">
                {question.options.map((option, optionIndex) => {
                  const picked = selected === optionIndex;
                  const isAnswer = question.answer === optionIndex;
                  const showCorrect = answered && isAnswer;
                  const showWrong = answered && picked && !isAnswer;
                  return (
                    <button
                      key={optionIndex}
                      type="button"
                      disabled={answered}
                      onClick={() =>
                        setAnswers((previous) => ({
                          ...previous,
                          [question.id]: optionIndex,
                        }))
                      }
                      className={cn(
                        "flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[13px] leading-relaxed transition",
                        showCorrect
                          ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                          : showWrong
                            ? "border-red-300 bg-red-50 text-red-700"
                            : answered
                              ? "border-slate-900/6 bg-white/60 text-slate-400"
                              : "border-slate-900/10 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50/60 hover:text-slate-900",
                      )}
                    >
                      <span
                        className={cn(
                          "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border text-[10px] font-bold",
                          showCorrect
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : showWrong
                              ? "border-red-400 bg-red-500 text-white"
                              : "border-slate-900/15 text-slate-500",
                        )}
                      >
                        {showCorrect ? (
                          <Check className="h-3 w-3" strokeWidth={3} />
                        ) : showWrong ? (
                          <X className="h-3 w-3" strokeWidth={3} />
                        ) : (
                          LETTERS[optionIndex]
                        )}
                      </span>
                      <span>{option}</span>
                    </button>
                  );
                })}
              </div>

              {answered && (
                <div
                  role="status"
                  className={cn(
                    "mt-3 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed sm:ml-10",
                    isCorrect
                      ? "border-emerald-200 bg-white/80 text-emerald-800"
                      : "border-amber-200 bg-white/80 text-amber-800",
                  )}
                >
                  <p className="font-bold">
                    {isCorrect
                      ? "Tepat sekali!"
                      : `Belum tepat. Jawaban yang benar: ${LETTERS[question.answer]}.`}
                  </p>
                  <p className="mt-1 text-slate-600">{question.explanation}</p>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex flex-col gap-3 border-t border-slate-900/6 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-3">
            <span className="text-[11px] font-semibold text-slate-500">
              Terjawab {answeredCount}/{total}
            </span>
            <span className="h-1.5 max-w-[200px] flex-1 overflow-hidden rounded-full bg-slate-100">
              <span
                className="block h-full rounded-full bg-thermal transition-[width] duration-500"
                style={{ width: `${(answeredCount / total) * 100}%` }}
              />
            </span>
          </div>
          {answeredCount > 0 && !finished && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-900/10 bg-white px-3.5 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:border-slate-900/25 hover:text-slate-900 sm:self-auto"
            >
              <RotateCcw className="h-3 w-3" />
              Ulangi dari awal
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
