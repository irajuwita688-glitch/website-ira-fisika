/**
 * Alamat email publik pemilik situs untuk sapaan dan saran.
 * Default memakai alamat milik Ira; bisa diganti lewat NEXT_PUBLIC_CONTACT_EMAIL.
 */
export const CONTACT_EMAIL =
  process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || "irajuwita688@gmail.com";

/** Topik pesan yang bisa dipilih pengunjung di formulir kontak. */
export const CONTACT_TOPICS = ["Sapaan", "Saran", "Pertanyaan", "Lainnya"] as const;

export type ContactTopic = (typeof CONTACT_TOPICS)[number];

export const CONTACT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  emailMax: 120,
  messageMin: 10,
  messageMax: 2000,
} as const;
