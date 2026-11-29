"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUp, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AiraMascot } from "@/components/aira/aira-mascot";
import { AIRA_SUGGESTIONS, answerFor, type AiraLink } from "@/lib/aira";
import { cn } from "@/lib/utils";

type ChatMessage = {
  id: number;
  role: "aira" | "user";
  text: string;
  links?: AiraLink[];
  suggestions?: string[];
};

const INITIAL_MESSAGE: ChatMessage = {
  id: 0,
  role: "aira",
  text: "Hai, aku Aira! 👋 Aku asisten kecil di ruang belajar ini. Tanya apa saja soal Suhu & Kalor, materi, atau cara memakai simulasi. Aku hanya menjawab seputar website ini, ya.",
  suggestions: AIRA_SUGGESTIONS,
};

export function AiraAssistant() {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const idRef = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 160);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;

    setMessages((previous) => [
      ...previous,
      { id: idRef.current++, role: "user", text },
    ]);
    setInput("");
    setTyping(true);

    const timer = window.setTimeout(() => {
      const reply = answerFor(text);
      setMessages((previous) => [
        ...previous,
        {
          id: idRef.current++,
          role: "aira",
          text: reply.text,
          links: reply.links,
          suggestions: reply.suggestions,
        },
      ]);
      setTyping(false);
    }, 620);

    timers.current.push(timer);
  };

  const lastMessage = messages[messages.length - 1];
  const showSuggestions =
    !typing && lastMessage?.role === "aira" && Boolean(lastMessage.suggestions?.length);

  return (
    <>
      <AnimatePresence>
        {!open && (
          <motion.button
            key="aira-launcher"
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Buka ruang chat Aira, asisten Suhu dan Kalor"
            initial={reduceMotion ? false : { opacity: 0, scale: 0.8, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.85, y: 12 }}
            transition={{ type: "spring", stiffness: 340, damping: 26 }}
            className="group fixed bottom-4 right-4 z-[70] sm:bottom-6 sm:right-6"
          >
            <span className="absolute inset-0 rounded-full bg-thermal opacity-25 blur-lg transition group-hover:opacity-40" />
            <span className="relative grid h-[68px] w-[68px] place-items-center rounded-full border border-white/90 bg-white shadow-[0_18px_40px_-16px_rgba(15,23,42,0.45)] ring-1 ring-slate-900/5 transition group-hover:-translate-y-0.5 group-hover:shadow-[0_22px_48px_-16px_rgba(15,23,42,0.5)]">
              <AiraMascot className="h-[56px]" />
            </span>
            <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-4 w-4 rounded-full border-2 border-white bg-emerald-500" />
            </span>
            <span className="pointer-events-none absolute bottom-full right-0 mb-2 hidden whitespace-nowrap rounded-full bg-slate-900 px-3 py-1.5 text-[11px] font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100 sm:block">
              Tanya Aira
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {open && (
          <motion.div
            key="aira-panel"
            role="dialog"
            aria-label="Ruang chat Aira"
            initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 320, damping: 30 }}
            className="fixed inset-x-3 bottom-3 z-[70] flex h-[min(78dvh,600px)] flex-col overflow-hidden rounded-[28px] border border-slate-900/10 bg-white shadow-[0_30px_90px_-30px_rgba(15,23,42,0.5)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:h-[min(600px,calc(100dvh-3rem))] sm:w-[400px]"
          >
            <div className="relative flex items-center gap-3 overflow-hidden bg-slate-950 px-4 py-3.5 text-white">
              <div className="pointer-events-none absolute inset-0 bg-thermal opacity-90" />
              <div className="pointer-events-none absolute inset-0 bg-noise opacity-15" />

              <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border border-white/40 bg-white/95 shadow-sm">
                <AiraMascot className="h-9" mood="happy" />
              </span>

              <div className="relative min-w-0 flex-1">
                <p className="font-display text-base font-bold leading-tight">Aira</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                  Asisten Suhu &amp; Kalor · online
                </p>
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Tutup chat Aira"
                className="relative grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              ref={scrollRef}
              aria-live="polite"
              className="flex-1 space-y-3 overflow-y-auto bg-slate-50/90 px-3.5 py-4"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex items-end gap-2",
                    message.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  {message.role === "aira" && (
                    <span className="mb-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-900/8 bg-white shadow-sm">
                      <AiraMascot className="h-6" />
                    </span>
                  )}

                  <div
                    className={cn(
                      "max-w-[84%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
                      message.role === "user"
                        ? "rounded-br-md bg-slate-900 text-white"
                        : "rounded-bl-md border border-slate-900/8 bg-white text-slate-700 shadow-sm",
                    )}
                  >
                    {message.text}

                    {message.role === "aira" && message.links?.length ? (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {message.links.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setOpen(false)}
                            className="inline-flex items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-100"
                          >
                            {link.label} →
                          </Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}

              {typing && (
                <div className="flex items-end gap-2">
                  <span className="mb-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-slate-900/8 bg-white shadow-sm">
                    <AiraMascot className="h-6" mood="thinking" />
                  </span>
                  <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-slate-900/8 bg-white px-3.5 py-3 shadow-sm">
                    {[0, 1, 2].map((dot) => (
                      <span
                        key={dot}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400"
                        style={{ animationDelay: `${dot * 120}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {showSuggestions && (
              <div className="flex flex-wrap gap-1.5 border-t border-slate-900/6 bg-white px-3.5 pb-2 pt-2.5">
                {lastMessage.suggestions?.slice(0, 4).map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => send(suggestion)}
                    className="rounded-full border border-slate-900/10 bg-slate-50 px-2.5 py-1.5 text-[11px] font-medium text-slate-600 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
              className="border-t border-slate-900/8 bg-white p-3"
            >
              <div className="flex items-center gap-2 rounded-full border border-slate-900/10 bg-slate-50 py-1 pl-4 pr-1 transition focus-within:border-blue-400 focus-within:bg-white">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="Tanya Aira soal Suhu & Kalor…"
                  aria-label="Tulis pertanyaan untuk Aira"
                  maxLength={280}
                  className="min-w-0 flex-1 bg-transparent py-2 text-[13px] text-slate-800 outline-none placeholder:text-slate-400"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || typing}
                  aria-label="Kirim pertanyaan"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-900 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-slate-400">
                Aira hanya menjawab seputar website ini · Suhu &amp; Kalor
              </p>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
