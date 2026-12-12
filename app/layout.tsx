import type { Metadata, Viewport } from "next";
import { Inter, Quicksand } from "next/font/google";
import { AiraAssistant } from "@/components/aira/aira-assistant";
import { SmoothScroll } from "@/components/smooth-scroll";
import { SITE_URL } from "@/lib/site";
import "katex/dist/katex.min.css";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ira Juwita — Ruang Belajar Suhu & Kalor",
    template: "%s · Ira Juwita",
  },
  description:
    "Portofolio dan ruang belajar fisika interaktif Ira Juwita, mahasiswa Universitas Nurul Huda. Jelajahi materi Suhu dan Kalor lengkap dengan simulasi virtual untuk mengajar.",
  keywords: [
    "Ira Juwita",
    "fisika",
    "suhu dan kalor",
    "simulasi fisika",
    "Universitas Nurul Huda",
    "media pembelajaran",
  ],
  authors: [{ name: "Ira Juwita" }],
  openGraph: {
    title: "Ira Juwita — Ruang Belajar Suhu & Kalor",
    description:
      "Materi fisika interaktif dan simulasi virtual Suhu & Kalor untuk kelas yang lebih hidup.",
    type: "website",
    locale: "id_ID",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ira Juwita — Ruang Belajar Suhu & Kalor",
    description:
      "Materi fisika interaktif dan simulasi virtual Suhu & Kalor untuk kelas yang lebih hidup.",
  },
};

export const viewport: Viewport = {
  themeColor: "#f8fafc",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${inter.variable} ${quicksand.variable}`}>
      <body className="min-h-screen antialiased">
        <SmoothScroll />
        {children}
        <AiraAssistant />
      </body>
    </html>
  );
}
