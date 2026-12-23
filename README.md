# Ira Juwita — Ruang Belajar Suhu & Kalor

Situs profil interaktif dan media pembelajaran fisika untuk Ira Juwita (Universitas Nurul Huda). Dibangun dengan Next.js App Router, Tailwind CSS v4, Framer Motion, dan KaTeX.

Fokus fase ini adalah **frontend lengkap yang bisa dilihat dan dicoba**, ditambah fondasi Supabase Auth. Integrasi database materi dan storage dilanjutkan pada tahap berikutnya.

## Menjalankan proyek

```bash
npm install
npm run dev
```

Buka <http://localhost:3000>.

Build produksi:

```bash
npm run build
npm run start
```

> Jika PowerShell memblokir `npm.ps1`, gunakan `npm.cmd run dev`.

## Halaman

| Rute | Isi |
| --- | --- |
| `/` | Landing profil: hero + maskot reaktif kursor, spektrum termal, materi unggulan, pratinjau lab, tentang Ira, teaser CMS, CTA |
| `/materi` | Daftar 5 modul dengan pencarian dan filter kategori |
| `/materi/[slug]` | Detail materi: tujuan pembelajaran, blok konten, rumus KaTeX, daftar isi, navigasi materi sebelumnya/berikutnya, tautan simulasi |
| `/simulasi` | Tiga lab virtual dalam tab: **Pemanasan Air**, **Pencampuran Zat (Asas Black)**, dan **Es Mencair (kalor lebur)** |
| `/simulasi?lab=mixing` | Deep link langsung ke lab pencampuran |
| `/simulasi?lab=ice` | Deep link langsung ke lab es mencair |
| `/admin/login` | Pratinjau login admin (fase frontend) |
| `/admin` | Dashboard CMS pratinjau: statistik, tabel materi, pencarian, tambah/edit/hapus |

Halaman 404 kustom tersedia di rute yang tidak dikenal. `sitemap.xml` dan `robots.txt` dibuat otomatis; area `/admin` tidak diindeks.

## Simulasi

Semuanya interaktif dan berjalan di browser. Dua lab pertama memakai engine Canvas 2D ringan (bukan library eksternal) agar tetap mulus di ponsel; lab es memakai animasi CSS/Framer Motion:

- **Pemanasan Air** — slider massa, suhu awal, dan daya pemanas; partikel bergerak makin cepat saat suhu naik; perhitungan `Q = m · c · ΔT` dan waktu pemanasan.
- **Pencampuran Zat** — atur massa/suhu zat A dan B, jalankan pencampuran, lalu lihat suhu kesetimbangan dan neraca energi sesuai Asas Black.
- **Es Mencair** — es teh di meja: atur suhu ruangan dan massa es, amati suhu yang bertahan 0 °C selama es melebur (`Q = m · L`), lalu naik menuju suhu ruangan setelah es habis.

## Aira, asisten virtual

Karakter mengambang **Aira** tampil di seluruh halaman (dipasang di `app/layout.tsx`). Klik karakternya untuk membuka ruang chat. Aira menjawab dengan basis pengetahuan lokal di `lib/aira.ts` — hanya seputar materi Suhu & Kalor, simulasi, profil Ira, dan cara memakai situs. Pertanyaan di luar topik akan ditolak dengan sopan, tanpa memanggil layanan AI eksternal.

## Struktur penting

```
app/(public)/          halaman publik + layout header/footer
app/admin/             login dan dashboard CMS (pratinjau)
components/            hero, maskot, kartu materi, formula, reveal
components/aira/       karakter dan ruang chat Aira
components/simulations/ engine canvas dan panel kontrol lab
lib/aira.ts            basis pengetahuan dan pencocokan pertanyaan Aira
lib/materials.ts       seluruh konten materi + metadata
app/globals.css        token warna, tipografi, animasi, utilitas termal
```

Palet: latar `#f8fafc`, aksen panas `#ef4444`, aksen dingin `#3b82f6`, gradien biru → violet → oranye → merah. Font Inter (teks) dan Quicksand (judul).

## Aset yang menunggu diisi

- Foto profil Ira sudah memakai `public/ira-juwita.png` di bagian `#tentang` pada `app/(public)/page.tsx`.
- Maskot kelas: SVG ada di `components/physics-mascot.tsx` dan dapat diganti tanpa mengubah tata letak.
- Cover materi: tambahkan gambar ke kartu di `components/material-card.tsx` bila aset tersedia.

## Supabase

Fondasi Supabase sudah disiapkan dan **otomatis aktif** ketika environment variable tersedia. Tanpa kredensial, situs tetap berjalan dengan konten statis dan login admin dalam mode pratinjau.

### Menyiapkan proyek

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu jalankan.
3. Buka **Authentication → Users → Add user**, buat akun Ira dengan email dan kata sandi. Trigger `handle_new_user` otomatis membuat profil admin.
4. Salin `.env.example` menjadi `.env.local`, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari **Project Settings → API**.
5. Jalankan ulang `npm run dev` (atau build ulang untuk produksi).

Dengan konfigurasi aktif:

- `/admin/login` memakai Supabase Auth (email + kata sandi).
- `proxy.ts` menyegarkan sesi, memeriksa peran `admin`, dan mengalihkan pengunjung tanpa akses dari `/admin` ke halaman login.
- Pengguna yang sudah masuk dan membuka `/admin/login` diarahkan kembali ke dashboard.
- Tombol keluar mengakhiri sesi Supabase.
- Status “Supabase” di sidebar dashboard berubah menjadi **Terhubung**.

### Variabel lingkungan

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=   # hanya server, jangan diekspos ke klien
```

### Skema yang tersedia

- `profiles` — profil terhubung `auth.users`, dengan peran `admin`/`editor`.
- `materials` — judul, slug, ringkasan, kategori, level, konten JSONB, simulasi terkait, status draf/terbit.
- `simulations` — metadata simulasi (tiga simulasi awal sudah di-seed).
- Storage bucket `materials` — cover dan gambar materi, baca publik, tulis khusus admin.
- RLS aktif: publik hanya membaca materi berstatus `published`; operasi tulis memerlukan profil admin.

### Yang masih lokal

Dashboard saat ini masih memakai data dari `lib/materials.ts` dan menyimpan perubahan di memori browser. Langkah migrasi berikutnya:

1. Ganti pembacaan `lib/materials.ts` di halaman publik dengan query `materials` (dengan fallback statis).
2. Sambungkan form tambah/edit/hapus di dashboard ke tabel `materials`.
3. Tambahkan upload cover ke bucket `materials`.
4. Pindahkan konten lima modul ke database melalui seed atau editor CMS.


## Kontak & saran lewat email

Tombol **Sapa saya** di bagian Tentang dan **Sapa & beri saran** di footer membuka formulir kontak. Pesan dikirim ke `irajuwita688@gmail.com` lewat `POST /api/contact` (`app/api/contact/route.ts`).

- **FormSubmit (default, tanpa API key)** — pengiriman pertama ke alamat tujuan memicu email aktivasi; klik tautan *Activate Form* di kotak masuk pemilik sekali saja, setelah itu semua pesan pengunjung langsung masuk ke inbox.
- **Resend (opsional)** — isi `RESEND_API_KEY` (dan `CONTACT_FROM_EMAIL` bila domain sudah diverifikasi) untuk mengirim langsung dari server.
- **Cadangan** — bila layanan otomatis gagal/belum aktif, formulir menawarkan tombol untuk mengirim lewat aplikasi email pengunjung (`mailto:` dengan subjek dan isi yang sudah terisi) atau menyalin alamat email.
- Alamat tujuan dapat diganti lewat `NEXT_PUBLIC_CONTACT_EMAIL` / `CONTACT_TO_EMAIL`.

## Deployment

Deploy ke Vercel, lalu tambahkan environment variable Supabase di dashboard Vercel. Ubah `metadataBase` di `app/layout.tsx` dan domain pada `app/sitemap.ts` / `app/robots.ts` jika memakai domain kustom.
