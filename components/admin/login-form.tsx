"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.includes("@") || email.length < 5) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 6) {
      setError("Kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);

    if (!isSupabaseConfigured) {
      window.setTimeout(() => {
        router.push("/admin");
      }, 900);
      return;
    }

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (signInError) {
        const message = signInError.message.toLowerCase();
        if (message.includes("invalid login")) {
          setError("Email atau kata sandi tidak cocok.");
        } else if (message.includes("email not confirmed")) {
          setError("Email belum dikonfirmasi. Cek kotak masuk terlebih dahulu.");
        } else {
          setError("Gagal masuk. Coba lagi beberapa saat.");
        }
        setLoading(false);
        return;
      }

      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Supabase tidak dapat dihubungi. Periksa koneksi lalu coba lagi.");
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md"
    >
      <div className="rounded-[28px] border border-slate-900/8 bg-white p-6 shadow-soft sm:p-8">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-thermal text-white">
            <Lock className="h-5 w-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Ruang admin
            </p>
            <h1 className="font-display text-xl font-bold text-slate-900">
              Masuk ke akun Ira
            </h1>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-slate-500">
          Kelola materi, unggah aset, dan perbarui modul Suhu &amp; Kalor dari
          satu tempat.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="email"
              className="text-xs font-semibold text-slate-700"
            >
              Email
            </label>
            <div className="relative mt-1.5">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="ira@nurulhuda.ac.id"
                className="h-11 w-full rounded-xl border border-slate-900/10 bg-slate-50/70 pl-10 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="password"
                className="text-xs font-semibold text-slate-700"
              >
                Kata sandi
              </label>
              <span className="text-[11px] font-medium text-slate-400">
                Min. 6 karakter
              </span>
            </div>
            <div className="relative mt-1.5">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className="h-11 w-full rounded-xl border border-slate-900/10 bg-slate-50/70 pl-10 pr-11 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-400/60 focus:bg-white focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setVisible((value) => !value)}
                aria-label={visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
                className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-xs text-slate-500">
              <input
                type="checkbox"
                defaultChecked
                className="h-4 w-4 rounded border-slate-300 accent-slate-900"
              />
              Ingat saya
            </label>
            <button
              type="button"
              className="text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Lupa kata sandi?
            </button>
          </div>

          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-600"
            >
              {error}
            </motion.p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-slate-900 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-wait disabled:opacity-80"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Memeriksa…
              </>
            ) : (
              <>
                Masuk ke dashboard
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
              </>
            )}
          </button>
        </form>

        <div
          className={`mt-5 flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 ${
            isSupabaseConfigured
              ? "border-emerald-200/70 bg-emerald-50/80"
              : "border-amber-200/70 bg-amber-50/80"
          }`}
        >
          {isSupabaseConfigured ? (
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
          ) : (
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
          )}
          <p
            className={`text-[11px] leading-relaxed ${
              isSupabaseConfigured ? "text-emerald-800" : "text-amber-800"
            }`}
          >
            {isSupabaseConfigured ? (
              <>
                <strong className="font-semibold">Supabase Auth aktif.</strong>{" "}
                Masuk memakai akun yang terdaftar di proyek Supabase. Data materi
                masih disimpan di browser sampai migrasi konten selesai.
              </>
            ) : (
              <>
                <strong className="font-semibold">Pratinjau frontend.</strong> Form
                ini belum terhubung ke Supabase Auth. Masukkan email dan kata sandi
                apa pun (min. 6 karakter) untuk melihat dashboard.
              </>
            )}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between px-1 text-xs text-slate-500">
        <Link href="/" className="inline-flex items-center gap-1.5 font-medium transition hover:text-slate-900">
          ← Kembali ke beranda
        </Link>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
          Akses khusus pemilik
        </span>
      </div>
    </motion.div>
  );
}
