"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  FlaskConical,
  Home,
  Info,
  Menu,
  Newspaper,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/materi", label: "Materi", icon: BookOpen },
  { href: "/simulasi", label: "Lab Simulasi", icon: FlaskConical },
  { href: "/berita", label: "Berita", icon: Newspaper },
  { href: "/tentang", label: "Tentang", icon: Info },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
];

/** Membuka palet pencarian global (didengarkan oleh SearchPalette). */
export function openSearchPalette() {
  window.dispatchEvent(new CustomEvent("ira:open-search"));
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 28,
    restDelta: 0.001,
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearchPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/admin") return pathname.startsWith("/admin");
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-50">
      <div
        className={cn(
          "transition-all duration-300",
          scrolled
            ? "border-b border-slate-900/8 bg-white/80 shadow-[0_10px_40px_-30px_rgba(15,23,42,0.5)] backdrop-blur-xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[72px] w-full max-w-7xl items-center justify-between gap-3 px-5 sm:px-8">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            aria-label="Ira Juwita — beranda"
          >
            <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-thermal shadow-[0_10px_24px_-12px_rgba(239,68,68,0.9)]">
              <span className="absolute inset-0 bg-noise opacity-20" />
              <svg
                viewBox="0 0 24 24"
                className="relative h-5 w-5 text-white"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v11.2a4.2 4.2 0 1 0 0 5.6" />
                <path d="M12 8h2.4M12 11.5h3.2" />
              </svg>
            </span>
            <span className="flex flex-col leading-none">
              <span className="font-display text-[1.05rem] font-bold tracking-tight text-slate-900">
                Ira Juwita
              </span>
              <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.18em] text-slate-500">
                Fisika &amp; Kalor
              </span>
            </span>
          </Link>

          <nav
            aria-label="Navigasi utama"
            className="hidden items-center gap-0.5 lg:flex"
          >
            {links.map((link) => {
              const active = isActive(link.href);
              const isAdmin = link.href === "/admin";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "text-slate-900"
                      : "text-slate-600 hover:text-slate-900",
                    isAdmin && !active && "text-slate-500",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-full bg-slate-900/[0.07]"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative inline-flex items-center gap-1.5">
                    {isAdmin && <ShieldCheck className="h-3.5 w-3.5" />}
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={openSearchPalette}
              aria-label="Cari di situs (Ctrl+K)"
              title="Cari materi, artikel, dan lab (Ctrl+K)"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-slate-900/10 bg-white/70 px-3 text-sm text-slate-500 backdrop-blur transition hover:border-slate-900/20 hover:text-slate-900 xl:pr-4"
            >
              <Search className="h-4 w-4" />
              <span className="hidden text-[13px] xl:inline">Cari...</span>
              <kbd className="ml-2 hidden rounded-md border border-slate-900/10 bg-slate-50 px-1.5 py-0.5 text-[10px] font-semibold text-slate-400 xl:inline">
                Ctrl K
              </kbd>
            </button>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              className="grid h-10 w-10 place-items-center rounded-full border border-slate-900/10 bg-white/80 text-slate-700 lg:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
        <motion.div
          style={{ scaleX: progress }}
          className="h-px origin-left bg-thermal"
        />
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="mx-4 mt-2 overflow-hidden rounded-3xl border border-slate-900/8 bg-white/95 p-2 shadow-soft backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Navigasi seluler" className="grid gap-0.5 sm:grid-cols-2">
              {links.map((link) => {
                const Icon = link.icon;
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition",
                      active
                        ? "bg-slate-900/[0.06] text-slate-900"
                        : "text-slate-600 hover:bg-slate-900/[0.04]",
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="h-4 w-4 opacity-70" />
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 opacity-40" />
                  </Link>
                );
              })}
            </nav>
            <div className="mt-1 px-1 pb-1">
              <Link
                href="/simulasi"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-2xl bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white"
              >
                <FlaskConical className="h-4 w-4" />
                Mulai Lab Simulasi
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
