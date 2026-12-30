import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  Expand,
  Flame,
  Gauge,
  GraduationCap,
  Scale,
  Sparkles,
  Thermometer,
  Waves,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { InlineFormula } from "@/components/formula";
import { MaterialContent } from "@/components/material-content";
import {
  MaterialActions,
  ReadingProgressBar,
  ReadingStatus,
} from "@/components/material-reading-tools";
import { Quiz } from "@/components/quiz";
import {
  getAdjacentMaterials,
  getMaterialBySlug,
  getMaterialSlugs,
  getPublishedMaterials,
} from "@/lib/content";
import type { MaterialIcon } from "@/lib/materials";
import { getQuiz } from "@/lib/quizzes";
import { SITE_URL } from "@/lib/site";
import { slugify } from "@/lib/utils";

export const revalidate = 300;

const icons = {
  thermometer: Thermometer,
  gauge: Gauge,
  flame: Flame,
  scale: Scale,
  waves: Waves,
  expand: Expand,
} satisfies Record<MaterialIcon, typeof Thermometer>;

const covers = {
  cool: "from-blue-600 via-sky-500 to-cyan-400",
  warm: "from-red-600 via-orange-500 to-amber-400",
  mixed: "from-blue-600 via-violet-500 to-orange-500",
} as const;

const accents = {
  cool: "bg-blue-50 text-blue-700",
  warm: "bg-orange-50 text-orange-700",
  mixed: "bg-violet-50 text-violet-700",
} as const;

export async function generateStaticParams() {
  const slugs = await getMaterialSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);
  if (!material) return { title: "Materi tidak ditemukan" };
  return {
    title: material.title,
    description: material.summary,
    alternates: { canonical: `${SITE_URL}/materi/${material.slug}` },
    openGraph: {
      title: `${material.title} · Ira Juwita`,
      description: material.summary,
    },
  };
}

export default async function MaterialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const material = await getMaterialBySlug(slug);
  if (!material) notFound();

  const Icon = icons[material.icon];
  const { previous, next } = await getAdjacentMaterials(material.slug);
  const headings = material.content
    .filter((block) => block.type === "heading")
    .map((block) => ({
      text: block.type === "heading" ? block.text : "",
      id:
        block.type === "heading"
          ? (block.id ?? slugify(block.text))
          : "",
    }));

  const allMaterials = await getPublishedMaterials();
  const others = allMaterials
    .filter((item) => item.slug !== material.slug)
    .slice(0, 3);
  const quiz = getQuiz(material.slug);

  return (
    <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-8 sm:px-8">
      <ReadingProgressBar slug={material.slug} />
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/materi" className="transition hover:text-slate-900">
          Materi
        </Link>
        <span className="text-slate-300">/</span>
        <span className="font-medium text-slate-700">{material.title}</span>
      </nav>

      <header
        className={`relative mt-5 overflow-hidden rounded-[32px] bg-gradient-to-br ${covers[material.accent]} p-6 shadow-soft sm:p-9 lg:p-10`}
      >
        <div className="absolute inset-0 bg-grid opacity-[0.14]" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-white/10" />
        <svg
          className="absolute -right-16 -top-20 h-80 w-80 text-white/12"
          viewBox="0 0 200 200"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="100" cy="100" r="84" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="100" cy="100" r="58" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="100" cy="100" r="30" stroke="currentColor" strokeWidth="1.4" />
          <circle cx="184" cy="100" r="5" fill="currentColor" />
          <circle cx="100" cy="16" r="4" fill="currentColor" />
        </svg>

        <div className="relative grid gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:items-end">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] ${accents[material.accent]}`}>
                <Icon className="h-3.5 w-3.5" />
                {material.category}
              </span>
              <span className="rounded-full border border-white/25 bg-white/15 px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white backdrop-blur">
                {material.level}
              </span>
            </div>

            <h1 className="mt-5 font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.85rem]">
              {material.title}
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {material.summary}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-[11px] font-medium text-white/70">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur">
                <Clock className="h-3.5 w-3.5" />
                {material.readingTime} menit baca
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur">
                <GraduationCap className="h-3.5 w-3.5" />
                Universitas Nurul Huda
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 backdrop-blur">
                <Sparkles className="h-3.5 w-3.5" />
                Diperbarui {material.updatedAt}
              </span>
            </div>
          </div>

          <div className="hidden rounded-2xl border border-white/25 bg-white/10 px-5 py-4 text-white backdrop-blur-md lg:block">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
              Rumus inti
            </p>
            <div className="mt-2 overflow-x-auto text-lg text-white thin-scrollbar">
              <InlineFormula latex={material.formulaPreview} />
            </div>
          </div>
        </div>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <article className="min-w-0">
          <div className="rounded-[28px] border border-slate-900/8 bg-white p-5 shadow-sm sm:p-7">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-slate-900 text-white">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  Setelah membaca
                </p>
                <p className="text-sm font-bold text-slate-900">
                  Tujuan pembelajaran
                </p>
              </div>
            </div>
            <ul className="mt-4 grid gap-2.5 sm:grid-cols-1">
              {material.objectives.map((objective, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 text-sm leading-relaxed text-slate-600"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-100 text-[10px] font-bold text-emerald-700">
                    ✓
                  </span>
                  {objective}
                </li>
              ))}
            </ul>
          </div>

          <div id="materi-awal" className="mt-7 scroll-mt-28">
            <MaterialContent blocks={material.content} slug={material.slug} />
          </div>
          <div id="materi-selesai" aria-hidden="true" />

          <MaterialActions slug={material.slug} title={material.title} />

          {quiz.length > 0 && <Quiz slug={material.slug} questions={quiz} />}

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {previous ? (
              <Link
                href={`/materi/${previous.slug}`}
                className="group rounded-2xl border border-slate-900/8 bg-white p-4 transition hover:border-slate-900/20"
              >
                <span className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  <ArrowLeft className="h-3 w-3" /> Sebelumnya
                </span>
                <p className="mt-1.5 text-sm font-semibold text-slate-800 transition group-hover:text-slate-950">
                  {previous.title}
                </p>
              </Link>
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-900/10 p-4">
                <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                  Awal modul
                </span>
                <p className="mt-1.5 text-sm font-medium text-slate-400">
                  Kamu di materi pertama.
                </p>
              </div>
            )}

            {next ? (
              <Link
                href={`/materi/${next.slug}`}
                className="group rounded-2xl border border-slate-900/8 bg-white p-4 text-right transition hover:border-slate-900/20"
              >
                <span className="flex items-center justify-end gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Selanjutnya <ArrowRight className="h-3 w-3" />
                </span>
                <p className="mt-1.5 text-sm font-semibold text-slate-800 transition group-hover:text-slate-950">
                  {next.title}
                </p>
              </Link>
            ) : (
              <Link
                href="/materi"
                className="group rounded-2xl border border-slate-900/8 bg-white p-4 text-right transition hover:border-slate-900/20"
              >
                <span className="flex items-center justify-end gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                  Selesai <ArrowRight className="h-3 w-3" />
                </span>
                <p className="mt-1.5 text-sm font-semibold text-slate-800">
                  Kembali ke daftar materi
                </p>
              </Link>
            )}
          </div>
        </article>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <ReadingStatus slug={material.slug} />

          {material.simulation && (
            <div className="relative overflow-hidden rounded-[24px] border border-slate-900/8 bg-slate-950 p-5 shadow-soft">
              <div className="absolute -right-6 -top-8 h-28 w-28 rounded-full bg-orange-500/30 blur-2xl" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/75">
                  <Sparkles className="h-3 w-3" />
                  Simulasi terkait
                </span>
                <p className="mt-3 text-sm font-semibold leading-relaxed text-white">
                  Uji konsep ini langsung di lab virtual.
                </p>
                <Link
                  href={material.simulation.href}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-semibold text-slate-900 transition hover:bg-orange-50"
                >
                  {material.simulation.label}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}

          {headings.length > 0 && (
            <div className="rounded-[24px] border border-slate-900/8 bg-white p-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Di halaman ini
              </p>
              <nav className="mt-3 space-y-1">
                {headings.map((heading, index) => (
                  <a
                    key={heading.id}
                    href={`#${heading.id}`}
                    className="group flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs leading-relaxed text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
                  >
                    <span className="mt-0.5 text-[10px] font-semibold text-slate-300 group-hover:text-slate-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    {heading.text}
                  </a>
                ))}
              </nav>
            </div>
          )}

          <div className="rounded-[24px] border border-slate-900/8 bg-white p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Materi lain
            </p>
            <div className="mt-3 space-y-1">
              {others.map((item) => (
                <Link
                  key={item.slug}
                  href={`/materi/${item.slug}`}
                  className="group flex items-center justify-between gap-2 rounded-xl px-2 py-2.5 transition hover:bg-slate-50"
                >
                  <span className="text-xs font-medium leading-snug text-slate-600 transition group-hover:text-slate-900">
                    {item.title}
                  </span>
                  <ArrowRight className="h-3 w-3 shrink-0 text-slate-300 transition group-hover:text-slate-600" />
                </Link>
              ))}
            </div>
            <Link
              href="/materi"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
            >
              Semua materi <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
