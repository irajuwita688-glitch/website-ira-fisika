"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  Send,
  X,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  CONTACT_EMAIL,
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactTopic,
} from "@/lib/contact";
import { cn } from "@/lib/utils";

type Status = "idle" | "sending" | "sent" | "fallback" | "error";

type ContactDialogProps = {
  open: boolean;
  onClose: () => void;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactDialog({ open, onClose }: ContactDialogProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>("Sapaan");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");
  const [copied, setCopied] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Setiap kali dialog dibuka, mulai dengan formulir yang bersih.
  useEffect(() => {
    if (!open) return;
    setName("");
    setEmail("");
    setTopic("Sapaan");
    setMessage("");
    setWebsite("");
    setStatus("idle");
    setFeedback("");
    setCopied(false);
    const timer = setTimeout(() => nameRef.current?.focus(), 180);
    return () => clearTimeout(timer);
  }, [open]);

  // Kunci scroll halaman & tutup dengan Escape selama dialog terbuka.
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    return () => {
      if (copyTimer.current) clearTimeout(copyTimer.current);
    };
  }, []);

  const mailtoHref = useMemo(() => {
    const sender = name.trim() || "Pengunjung";
    const subject = `[Website Ira] ${topic} dari ${sender}`;
    const body = [
      message.trim(),
      "",
      `— ${sender}${email.trim() ? ` (${email.trim()})` : ""}`,
    ].join("\n");
    return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }, [name, email, topic, message]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanMessage = message.trim();

    if (cleanName.length < CONTACT_LIMITS.nameMin) {
      setStatus("error");
      setFeedback("Nama minimal 2 karakter ya.");
      nameRef.current?.focus();
      return;
    }
    if (cleanEmail && !EMAIL_PATTERN.test(cleanEmail)) {
      setStatus("error");
      setFeedback("Alamat email belum valid. Periksa lagi atau kosongkan.");
      return;
    }
    if (cleanMessage.length < CONTACT_LIMITS.messageMin) {
      setStatus("error");
      setFeedback(`Pesan minimal ${CONTACT_LIMITS.messageMin} karakter.`);
      return;
    }

    setStatus("sending");
    setFeedback("");

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          email: cleanEmail,
          topic,
          message: cleanMessage,
          website,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        reason?: string;
        message?: string;
      } | null;

      if (response.ok && data?.ok) {
        setStatus("sent");
        return;
      }

      if (data?.reason === "invalid" || response.status === 429) {
        setStatus("error");
        setFeedback(data?.message ?? "Pesan belum bisa dikirim. Coba lagi ya.");
        return;
      }

      setStatus("fallback");
      setFeedback(
        data?.reason === "needs_activation"
          ? "Layanan email otomatis sedang diaktifkan. Sebagai gantinya, kirim langsung lewat aplikasi emailmu."
          : "Pesan belum terkirim otomatis. Kamu bisa mengirimnya langsung lewat aplikasi emailmu.",
      );
    } catch {
      setStatus("fallback");
      setFeedback(
        "Koneksi ke layanan email terputus. Kamu bisa mengirimnya langsung lewat aplikasi emailmu.",
      );
    }
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      if (copyTimer.current) clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  const inputClass =
    "w-full rounded-2xl border border-slate-900/10 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-300 focus:ring-4 focus:ring-red-500/10";

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center p-3 sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <button
            type="button"
            aria-label="Tutup formulir"
            onClick={onClose}
            className="absolute inset-0 cursor-default bg-slate-950/50 backdrop-blur-sm"
            tabIndex={-1}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-dialog-title"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 340, damping: 30 }}
            className="relative flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-[28px] border border-slate-900/10 bg-white shadow-[0_30px_90px_-30px_rgba(15,23,42,0.55)]"
          >
            <div className="relative shrink-0 overflow-hidden bg-thermal px-6 py-5 text-white">
              <div className="absolute inset-0 bg-noise opacity-15" />
              <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-white/20 blur-2xl" />
              <div className="relative flex items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75">
                    Sapa &amp; saran
                  </p>
                  <h2
                    id="contact-dialog-title"
                    className="mt-1 font-display text-xl font-bold leading-tight"
                  >
                    Kirim pesan ke Ira
                  </h2>
                  <p className="mt-1 text-xs text-white/80">
                    Pesanmu langsung masuk ke email Ira Juwita.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Tutup formulir"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/25 bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="thin-scrollbar overflow-y-auto px-6 py-5">
              {status === "sent" ? (
                <div className="py-6 text-center">
                  <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </span>
                  <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
                    Pesan terkirim!
                  </h3>
                  <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-slate-600">
                    Terima kasih sudah menyapa. Pesanmu sudah masuk ke email
                    pemilik situs dan akan dibaca secepatnya.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    Tutup
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="contact-name"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Nama <span className="text-red-500">*</span>
                      </label>
                      <input
                        ref={nameRef}
                        id="contact-name"
                        name="name"
                        type="text"
                        autoComplete="name"
                        required
                        maxLength={CONTACT_LIMITS.nameMax}
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Nama kamu"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="contact-email"
                        className="mb-1.5 block text-xs font-semibold text-slate-700"
                      >
                        Email kamu{" "}
                        <span className="font-normal text-slate-400">(opsional)</span>
                      </label>
                      <input
                        id="contact-email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        maxLength={CONTACT_LIMITS.emailMax}
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="agar bisa dibalas"
                        className={inputClass}
                      />
                    </div>
                  </div>

                  {/* Honeypot untuk bot; manusia tidak akan melihat kolom ini. */}
                  <div className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden" aria-hidden="true">
                    <label htmlFor="contact-website">Website</label>
                    <input
                      id="contact-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  <fieldset>
                    <legend className="mb-2 text-xs font-semibold text-slate-700">
                      Mau menyampaikan apa?
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {CONTACT_TOPICS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setTopic(item)}
                          aria-pressed={topic === item}
                          className={cn(
                            "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
                            topic === item
                              ? "border-slate-900 bg-slate-900 text-white"
                              : "border-slate-900/10 bg-white text-slate-600 hover:border-slate-900/25 hover:text-slate-900",
                          )}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </fieldset>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <label
                        htmlFor="contact-message"
                        className="block text-xs font-semibold text-slate-700"
                      >
                        Pesan <span className="text-red-500">*</span>
                      </label>
                      <span className="text-[11px] text-slate-400">
                        {message.trim().length}/{CONTACT_LIMITS.messageMax}
                      </span>
                    </div>
                    <textarea
                      id="contact-message"
                      name="message"
                      required
                      rows={5}
                      maxLength={CONTACT_LIMITS.messageMax}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Tulis sapaan, masukan, atau saran untuk website ini..."
                      className={cn(inputClass, "resize-y leading-relaxed")}
                    />
                  </div>

                  {status === "error" && feedback && (
                    <p
                      role="alert"
                      className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium leading-relaxed text-red-700"
                    >
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      {feedback}
                    </p>
                  )}

                  {status === "fallback" && (
                    <div
                      role="alert"
                      className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-xs leading-relaxed text-amber-900"
                    >
                      <p className="flex items-start gap-2 font-medium">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                        {feedback}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Buka aplikasi email &amp; kirim
                        </a>
                        <button
                          type="button"
                          onClick={copyEmail}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3.5 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-100"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          {copied ? "Email disalin!" : "Salin alamat email"}
                        </button>
                      </div>
                      <p className="mt-2 text-[11px] text-amber-800/80">
                        Atau kirim manual ke{" "}
                        <span className="font-semibold">{CONTACT_EMAIL}</span>
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-[11px] leading-relaxed text-slate-400">
                      Dikirim ke{" "}
                      <span className="font-medium text-slate-500">{CONTACT_EMAIL}</span>
                    </p>
                    <button
                      type="submit"
                      disabled={status === "sending"}
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                      {status === "sending" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Mengirim...
                        </>
                      ) : (
                        <>
                          <Send className="h-4 w-4" />
                          Kirim pesan
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
