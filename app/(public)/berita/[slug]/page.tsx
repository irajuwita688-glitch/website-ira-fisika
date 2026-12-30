import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  FlaskConical,
  Info,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCover } from "@/components/news-explorer";
import {
  formatArticleDate,
  getArticleBySlug,
  getPublishedArticles,
  staticArticles,
} from "@/lib/articles";
import { SITE_URL } from "@/lib/site";

export const revalidate = 300;

export function generateStaticParams() {
  return staticArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Artikel tidak ditemukan" };
  return {
    title: article.title,
    description: article.excerpt,
    openGraph: {
      title: `${article.title} · Ira Juwita`,
      description: article.excerpt,
      type: "article",
      publishedTime: article.publishedAt,
    },
  };
}

export default async function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const all = await getPublishedArticles();
  const related = all
    .filter((item) => item.slug !== article.slug)
    .sort((a, b) => {
      const scoreA = a.category === article.category ? 1 : 0;
      const scoreB = b.category === article.category ? 1 : 0;
      return scoreB - scoreA;
    })
    .slice(0, 3);

  return (
    <article className="mx-auto w-full max-w-7xl px-5 pb-6 pt-8 sm:px-8">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap items-center gap-2 text-xs text-slate-500"
      >
        <Link href="/" className="transition hover:text-slate-900">
          Beranda
        </Link>
        <span className="text-slate-300">/</span>
        <Link href="/berita" className="transition hover:text-slate-900">
          Berita
        </Link>
        <span className="text-slate-300">/</span>
        <span className="line-clamp-1 font-medium text-slate-700">
          {article.title}
        </span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <ArticleCover
            article={article}
            className="h-56 rounded-[32px] sm:h-72"
          />

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
            <span className="rounded-full bg-slate-900 px-3 py-1 text-[11px] font-semibold text-white">
              {article.category}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <UserRound className="h-3.5 w-3.5" />
              {article.author}
            </span>
            <span>{formatArticleDate(article.publishedAt)}</span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              {article.readingTime} menit baca
            </span>
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold leading-tight tracking-[-0.02em] text-slate-900 sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600 sm:text-lg">
            {article.excerpt}
          </p>

          {article.isPlaceholder && (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-amber-200/70 bg-amber-50/80 px-4 py-3 text-xs leading-relaxed text-amber-900">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                <strong>Artikel contoh (placeholder).</strong> Isi tulisan ini
                disediakan sebagai contoh tampilan. Ganti dengan artikel asli
                melalui panel Admin → Artikel atau berkas{" "}
                <code className="rounded bg-white/70 px-1 py-0.5 text-[11px]">
                  lib/articles.ts
                </code>
                .
              </span>
            </div>
          )}

          <div className="mt-8 space-y-7">
            {article.content.map((block, index) => (
              <section key={index}>
                {block.heading && (
                  <h2 className="font-display text-xl font-bold text-slate-900 sm:text-2xl">
                    {block.heading}
                  </h2>
                )}
                <div className={block.heading ? "mt-3 space-y-3.5" : "space-y-3.5"}>
                  {block.paragraphs.map((paragraph, pIndex) => (
                    <p
                      key={pIndex}
                      className="text-[15px] leading-[1.8] text-slate-700"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {block.bullets && (
                  <ul className="mt-4 space-y-2.5 rounded-2xl border border-slate-900/8 bg-white/70 p-4 sm:p-5">
                    {block.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-thermal" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {article.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-2 border-t border-slate-900/8 pt-5">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Tag
              </span>
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-slate-900/8 bg-white/70 px-3 py-1 text-[11px] font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <Link
            href="/berita"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-slate-900/10 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-900/25"
          >
            <ArrowLeft className="h-4 w-4" />
            Semua artikel
          </Link>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-[28px] border border-slate-900/8 bg-white/80 p-5 backdrop-blur">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Lanjut belajar
            </p>
            <p className="mt-2 font-display text-base font-bold text-slate-900">
              Ubah bacaan jadi pengalaman
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
              Coba simulasi 3D dan modul materi untuk mendalami konsep pada
              artikel ini.
            </p>
            <div className="mt-4 space-y-2">
              <Link
                href="/simulasi"
                className="flex items-center justify-between rounded-2xl bg-slate-900 px-4 py-3 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <span className="inline-flex items-center gap-2">
                  <FlaskConical className="h-4 w-4" />
                  Buka Lab Simulasi
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/materi"
                className="flex items-center justify-between rounded-2xl border border-slate-900/10 bg-white px-4 py-3 text-xs font-semibold text-slate-700 transition hover:border-slate-900/25"
              >
                <span className="inline-flex items-center gap-2">
                  <BookOpen className="h-4 w-4" />
                  Lihat modul materi
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          {related.length > 0 && (
            <div className="rounded-[28px] border border-slate-900/8 bg-white/80 p-5 backdrop-blur">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Artikel lain
              </p>
              <ul className="mt-3 space-y-3">
                {related.map((item) => (
                  <li key={item.slug} className="border-b border-slate-900/6 pb-3 last:border-0 last:pb-0">
                    <Link
                      href={`/berita/${item.slug}`}
                      className="group block"
                    >
                      <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-blue-600">
                        {item.category}
                      </p>
                      <p className="mt-1 text-[13px] font-semibold leading-snug text-slate-800 transition group-hover:text-blue-700">
                        {item.title}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: article.title,
            description: article.excerpt,
            datePublished: article.publishedAt,
            author: { "@type": "Person", name: article.author },
            publisher: { "@type": "Person", name: "Ira Juwita" },
            mainEntityOfPage: `${SITE_URL}/berita/${article.slug}`,
          }),
        }}
      />
    </article>
  );
}
