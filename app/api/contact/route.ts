import { NextResponse } from "next/server";
import {
  CONTACT_EMAIL,
  CONTACT_LIMITS,
  CONTACT_TOPICS,
  type ContactTopic,
} from "@/lib/contact";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

type RateStore = Map<string, number[]>;

const globalForRate = globalThis as unknown as { __contactRate?: RateStore };
const rateStore: RateStore = (globalForRate.__contactRate ??= new Map());

function getClientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(key: string) {
  const now = Date.now();
  const recent = (rateStore.get(key) ?? []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS,
  );
  if (recent.length >= RATE_LIMIT_MAX) {
    rateStore.set(key, recent);
    return true;
  }
  recent.push(now);
  rateStore.set(key, recent);
  return false;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type ContactPayload = {
  name?: unknown;
  email?: unknown;
  topic?: unknown;
  message?: unknown;
  website?: unknown;
};

type SendResult =
  | { status: "sent" }
  | { status: "needs_activation" }
  | { status: "failed"; detail?: string };

async function sendWithResend(input: {
  apiKey: string;
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}): Promise<SendResult> {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || CONTACT_EMAIL;
  const from =
    process.env.CONTACT_FROM_EMAIL?.trim() || "Website Ira <onboarding@resend.dev>";
  const subject = `[Website Ira] ${input.topic} dari ${input.name}`;
  const html = `
    <div style="font-family:Inter,Segoe UI,Arial,sans-serif;color:#0f172a;line-height:1.6">
      <h2 style="margin:0 0 12px;font-size:18px">Pesan baru dari website Ira Juwita</h2>
      <table style="border-collapse:collapse;font-size:14px">
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Nama</td><td><strong>${escapeHtml(input.name)}</strong></td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Email</td><td>${input.email ? escapeHtml(input.email) : "-"}</td></tr>
        <tr><td style="padding:4px 12px 4px 0;color:#64748b">Topik</td><td>${escapeHtml(input.topic)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:16px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;white-space:pre-wrap">${escapeHtml(input.message)}</div>
      <p style="margin-top:16px;font-size:12px;color:#94a3b8">Dikirim otomatis dari formulir kontak ${escapeHtml(SITE_URL)}</p>
    </div>
  `;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${input.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        html,
        text: `Nama: ${input.name}\nEmail: ${input.email || "-"}\nTopik: ${input.topic}\n\n${input.message}`,
        ...(input.email ? { reply_to: input.email } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });

    if (response.ok) return { status: "sent" };

    const detail = await response.text().catch(() => "");
    return { status: "failed", detail: detail.slice(0, 300) };
  } catch (error) {
    return { status: "failed", detail: String(error).slice(0, 300) };
  }
}

async function sendWithFormSubmit(input: {
  name: string;
  email: string;
  topic: ContactTopic;
  message: string;
}): Promise<SendResult> {
  const to = process.env.CONTACT_TO_EMAIL?.trim() || CONTACT_EMAIL;

  try {
    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(to)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Origin: SITE_URL,
          Referer: `${SITE_URL}/`,
          "User-Agent": "Mozilla/5.0 (compatible; WebsiteIraBot/1.0)",
        },
        body: JSON.stringify({
          name: input.name,
          email: input.email || to,
          _replyto: input.email || undefined,
          topic: input.topic,
          message: input.message,
          _subject: `[Website Ira] ${input.topic} dari ${input.name}`,
          _template: "table",
          _captcha: "false",
        }),
        signal: AbortSignal.timeout(15000),
      },
    );

    const data = (await response.json().catch(() => null)) as {
      success?: string | boolean;
      message?: string;
    } | null;

    if (!response.ok || !data) {
      return { status: "failed", detail: `HTTP ${response.status}` };
    }

    if (data.success === true || data.success === "true") {
      return { status: "sent" };
    }

    if (/activation|activate/i.test(data.message ?? "")) {
      return { status: "needs_activation" };
    }

    return { status: "failed", detail: (data.message ?? "").slice(0, 300) };
  } catch (error) {
    return { status: "failed", detail: String(error).slice(0, 300) };
  }
}

export async function POST(request: Request) {
  const clientKey = getClientKey(request);
  if (isRateLimited(clientKey)) {
    return NextResponse.json(
      {
        ok: false,
        reason: "rate_limited",
        message: "Terlalu banyak pesan dalam waktu singkat. Coba lagi beberapa menit lagi.",
      },
      { status: 429 },
    );
  }

  let payload: ContactPayload | null = null;
  try {
    payload = (await request.json()) as ContactPayload;
  } catch {
    payload = null;
  }

  if (!payload || typeof payload !== "object") {
    return NextResponse.json(
      { ok: false, reason: "invalid", message: "Format permintaan tidak valid." },
      { status: 400 },
    );
  }

  // Honeypot: bot mengisi kolom tersembunyi "website", manusia tidak.
  if (typeof payload.website === "string" && payload.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const email = typeof payload.email === "string" ? payload.email.trim() : "";
  const topicRaw = typeof payload.topic === "string" ? payload.topic.trim() : "";
  const topic: ContactTopic = (CONTACT_TOPICS as readonly string[]).includes(topicRaw)
    ? (topicRaw as ContactTopic)
    : "Lainnya";
  const message = typeof payload.message === "string" ? payload.message.trim() : "";

  if (name.length < CONTACT_LIMITS.nameMin || name.length > CONTACT_LIMITS.nameMax) {
    return NextResponse.json(
      {
        ok: false,
        reason: "invalid",
        message: `Nama harus ${CONTACT_LIMITS.nameMin}–${CONTACT_LIMITS.nameMax} karakter.`,
      },
      { status: 400 },
    );
  }

  if (email && (email.length > CONTACT_LIMITS.emailMax || !EMAIL_PATTERN.test(email))) {
    return NextResponse.json(
      { ok: false, reason: "invalid", message: "Alamat email tidak valid." },
      { status: 400 },
    );
  }

  if (
    message.length < CONTACT_LIMITS.messageMin ||
    message.length > CONTACT_LIMITS.messageMax
  ) {
    return NextResponse.json(
      {
        ok: false,
        reason: "invalid",
        message: `Pesan harus ${CONTACT_LIMITS.messageMin}–${CONTACT_LIMITS.messageMax} karakter.`,
      },
      { status: 400 },
    );
  }

  const resendKey = process.env.RESEND_API_KEY?.trim();
  const result = resendKey
    ? await sendWithResend({ apiKey: resendKey, name, email, topic, message })
    : await sendWithFormSubmit({ name, email, topic, message });

  if (result.status === "sent") {
    return NextResponse.json({ ok: true });
  }

  if (result.status === "needs_activation") {
    return NextResponse.json(
      {
        ok: false,
        reason: "needs_activation",
        message:
          "Layanan email otomatis baru saja diaktifkan. Silakan kirim lewat aplikasi email Anda sebagai alternatif.",
      },
      { status: 503 },
    );
  }

  console.error("[contact] gagal mengirim email:", result.detail);
  return NextResponse.json(
    {
      ok: false,
      reason: "delivery_failed",
      message:
        "Pesan belum berhasil dikirim. Anda bisa mengirim langsung lewat aplikasi email Anda.",
    },
    { status: 502 },
  );
}
