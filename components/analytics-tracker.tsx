"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { VISITOR_STORAGE_KEY, type DeviceType } from "@/lib/analytics";

const VISITOR_PATTERN = /^[a-zA-Z0-9-]{8,64}$/;

function getVisitorId(): string | null {
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing && VISITOR_PATTERN.test(existing)) return existing;
    const fresh =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, fresh);
    return fresh;
  } catch {
    return null;
  }
}

function detectDevice(): DeviceType {
  const width = window.innerWidth;
  if (width < 640) return "mobile";
  if (width < 1024) return "tablet";
  return "desktop";
}

function detectReferrer(): string {
  try {
    if (!document.referrer) return "langsung";
    const url = new URL(document.referrer);
    if (url.host === window.location.host) return "internal";
    return url.hostname.replace(/^www\./, "") || "langsung";
  } catch {
    return "langsung";
  }
}

function cleanTitle(): string {
  return document.title
    .replace(/\s*[·|—]\s*Ira Juwita.*$/i, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
}

/**
 * Mengirim satu kunjungan halaman setiap kali rute berubah. Tidak berjalan di
 * area admin. Kegagalan jaringan diabaikan agar tidak mengganggu pengalaman
 * belajar.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const lastKey = useRef<string | null>(null);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/admin")) return;

    const timer = window.setTimeout(() => {
      const search =
        pathname === "/simulasi" ? window.location.search : "";
      const key = `${pathname}${search}`;
      if (lastKey.current === key) return;
      lastKey.current = key;

      const visitorId = getVisitorId();
      if (!visitorId) return;

      const body = JSON.stringify({
        path: key,
        title: cleanTitle(),
        referrer: detectReferrer(),
        device: detectDevice(),
        visitorId,
      });

      try {
        void fetch("/api/track", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
          keepalive: true,
        }).catch(() => undefined);
      } catch {
        // abaikan
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
