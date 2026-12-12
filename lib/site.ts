/**
 * Satu sumber alamat publik situs.
 * Ubah lewat NEXT_PUBLIC_SITE_URL bila nanti memakai domain kustom,
 * tanpa perlu menyentuh metadata, sitemap, maupun robots.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://website-ira-fisika.vercel.app"
).replace(/\/+$/, "");
