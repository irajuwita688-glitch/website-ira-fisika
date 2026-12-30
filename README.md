# Ira Juwita — Ruang Belajar Suhu & Kalor

Situs profil interaktif dan media pembelajaran fisika untuk Ira Juwita (Universitas Nurul Huda). Dibangun dengan Next.js App Router, Tailwind CSS v4, Framer Motion, Three.js (React Three Fiber), KaTeX, dan Supabase.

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

> Jika PowerShell memblokir `npm.ps1`, gunakan `npm.cmd run dev` / `npm.cmd run build`.

## Halaman

| Rute | Isi |
| --- | --- |
| `/` | Beranda: hero interaktif, fitur utama, modul unggulan, pratinjau lab, artikel terbaru, dan ajakan menyapa Ira |
| `/materi` | Enam modul Suhu & Kalor dengan pencarian, filter kategori, filter simpan/selesai, serta progres belajar |
| `/materi/[slug]` | Materi bertahap: tujuan pembelajaran, rumus KaTeX, analogi sehari-hari, mini simulasi per sub-bab, contoh soal, rangkuman, kuis, bookmark, dan tandai selesai |
| `/simulasi` | Lab Simulasi: 6 lab 3D + 3 eksperimen 2D dalam tab, dengan pencarian/filter dan deep link `?lab=<id>` |
| `/berita` | Artikel fisika dengan kategori, pencarian, dan kartu artikel unggulan |
| `/berita/[slug]` | Bacaan artikel, berbagi/salin tautan, dan artikel terkait |
| `/tentang` | Visi & misi, foto, biodata singkat, keahlian, dan tombol **Sapa saya** |
| `/admin/login` | Masuk admin (Supabase Auth; mode pratinjau bila Supabase belum diisi) |
| `/admin` | Dashboard admin: kelola **Materi**, **Artikel**, dan **Statistik** pengunjung |

Halaman 404 kustom tersedia di rute yang tidak dikenal. `sitemap.xml` dan `robots.txt` dibuat otomatis; area `/admin` tidak diindeks.

## Fitur belajar

- **Mode terang & gelap** — tombol ganti tema di header; pilihan disimpan di `localStorage` (`ira-theme`). Mode gelap juga menyesuaikan pencahayaan lab 3D.
- **Pencarian global** — tombol cari di header atau `Ctrl/Cmd + K`; mencari materi, lab, artikel, dan halaman.
- **Progres belajar lokal** — bookmark, materi selesai, persentase bacaan terjauh, dan skor terbaik kuis disimpan di `localStorage` (`ira-learning-v1`), tanpa perlu akun.
- **Kuis instan** — umpan balik benar/salah langsung, pembahasan, dan skor akhir per materi.
- **Profesor 3D** — karakter pendamping berbasis Three.js yang melambai, mengangguk, mengacungkan jempol, berpikir, dan menyemangati; memberi sapaan di Beranda, memuji saat kuis berhasil, dan menghibur saat belum tepat.

## Lab simulasi

Semua lab berjalan di browser dengan panel kontrol (slider, pilihan bahan, data real-time, dan misi). Lab 3D memakai React Three Fiber + Drei (`OrbitControls`), dimuat dinamis tanpa SSR agar ringan di ponsel.

| `?lab=` | Lab | Inti |
| --- | --- | --- |
| `thermo` | Termometer 3D | Skala Celsius, Réaumur, Fahrenheit, Kelvin; pilih zat pengisi (raksa/alkohol); misi membaca suhu |
| `expansion` | Pemuaian 3D | Celah rel kereta & strip bimetal; bahan baja, aluminium, tembaga; misi menghitung muai |
| `black` | Asas Black 3D | Campurkan dua zat, grafik suhu menuju kesetimbangan, misi menentukan suhu campuran |
| `conduction` | Konduksi 3D | Balapan hantaran panas pada tembaga, aluminium, besi, dan kayu |
| `convection` | Konveksi 3D | Arus konveksi zat cair saat dipanaskan dari bawah |
| `radiation` | Radiasi 3D | Hukum Stefan–Boltzmann: suhu, jarak, dan warna permukaan |
| `heating` | Eksperimen Pemanasan (2D) | Partikel bergerak makin cepat saat dipanaskan; `Q = m·c·ΔT` |
| `mixing` | Eksperimen Pencampuran (2D) | Suhu kesetimbangan dua zat dan neraca energi |
| `ice` | Es Mencair (2D) | Kalor lebur: suhu bertahan 0 °C selama es melebur |

## Materi

Enam modul di `lib/materials.ts` (urutan belajar disarankan):

1. Suhu dan Pengukurannya
2. Skala Termometer & Konversi
3. Pemuaian Zat: Padat, Cair, dan Gas
4. Kalor dan Kalor Jenis
5. Asas Black
6. Perpindahan Kalor

Setiap sub-bab utama memiliki kartu **Analogi sehari-hari** dan **mini simulasi interaktif** (dipetakan lewat `lib/material-extras.ts` berdasarkan judul sub-bab), kuis di `lib/quizzes.ts`, serta tautan ke lab 3D yang relevan.

## Admin

Dashboard `/admin` memiliki tiga tab:

- **Materi** — cari/filter modul, ubah metadata, buat modul baru, hapus, atur status Terbit/Draf. Modul bawaan (dari kode) tetap memakai isi lengkapnya (rumus, tabel, contoh soal); menyimpan perubahan pada modul bawaan membuat salinan di Supabase yang menimpa versi kode. Modul baru memakai editor teks sederhana (`## Judul` untuk sub-bab, `- poin` untuk daftar, baris kosong untuk paragraf baru).
- **Artikel** — tulis artikel baru atau ganti artikel contoh bawaan. Artikel berstatus Terbit langsung muncul di `/berita`; Draf hanya terlihat di admin. Artikel contoh yang belum diganti ditandai "Artikel contoh".
- **Statistik** — total tampilan, pengunjung unik, kunjungan hari ini, halaman terpopuler, grafik harian 7/30/90 hari, rincian perangkat & tipe halaman, dan daftar kunjungan terbaru.

Keamanan:

- `proxy.ts` melindungi `/admin/*` (sesi Supabase + `profiles.role = 'admin'`).
- Semua endpoint `/api/admin/materials`, `/api/admin/articles`, dan `/api/analytics` memverifikasi ulang sesi admin di server (`lib/admin-auth.ts`); tanpa sesi admin endpoint mengembalikan 401/403.
- Tanpa Supabase, dashboard berjalan dalam **mode pratinjau**: perubahan hanya tersimpan di memori browser dan hilang saat halaman dimuat ulang.

### Statistik pengunjung & privasi

- `AnalyticsTracker` (dipasang di layout publik) mengirim `POST /api/track` setiap kali rute berubah; area `/admin` tidak dilacak.
- Yang disimpan ke tabel `page_views`: jalur halaman (termasuk `?lab=` pada `/simulasi`), judul halaman, tipe halaman, domain asal kunjungan (`langsung`/`internal`/hostname), jenis perangkat kasar (`mobile`/`tablet`/`desktop`), ID anonim acak di `localStorage` (`ira-visitor-id`), dan ID akun bila pengunjung sedang masuk.
- **Tidak** menyimpan alamat IP, user-agent lengkap, maupun cookie pelacak.
- Publik hanya boleh **insert** ke `page_views`; membaca dan menghapus data hanya admin (RLS Supabase).
- Tanpa Supabase, statistik tidak dikumpulkan sama sekali dan tab Statistik menampilkan panduan aktivasi.
- Untuk menghapus data: jalankan `delete from public.page_views;` di SQL Editor Supabase.

## Supabase

Integrasi Supabase **otomatis aktif** ketika environment variable tersedia. Tanpa kredensial, situs tetap berjalan dengan konten statis (`lib/materials.ts`, `lib/articles.ts`) dan login admin mode pratinjau.

### Menyiapkan proyek

1. Buat proyek baru di [Supabase](https://supabase.com).
2. Buka **SQL Editor**, tempel isi `supabase/schema.sql`, lalu jalankan (aman dijalankan ulang).
3. Buka **Authentication → Users → Add user**, buat akun Ira dengan email dan kata sandi. Trigger `handle_new_user` otomatis membuat baris `profiles`; pastikan `role = 'admin'` (default memang `admin`).
4. Salin `.env.example` menjadi `.env.local`, isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` dari **Project Settings → API**.
5. Jalankan ulang `npm run dev` (atau build ulang untuk produksi).

### Skema yang tersedia (`supabase/schema.sql`)

- `profiles` — profil terhubung `auth.users`, peran `admin`/`editor`.
- `materials` — judul, slug, ringkasan, kategori, level, konten JSONB, simulasi terkait, status draf/terbit.
- `articles` — artikel/berita dengan kategori, tag, penulis, konten JSONB, status draf/terbit, dan tanggal terbit.
- `page_views` — catatan kunjungan anonim untuk statistik admin.
- `simulations` — metadata simulasi (9 lab sudah di-seed).
- Storage bucket `materials` — cover dan gambar materi, baca publik, tulis khusus admin.
- RLS aktif di semua tabel: publik hanya membaca konten `published` dan boleh insert ke `page_views`; operasi tulis/analitik memerlukan admin.

### Cara konten Supabase digabung dengan konten bawaan

- **Materi**: baris Supabase dengan slug yang sama menggantikan modul bawaan (bila `published`) atau menyembunyikannya (bila `draft`). Modul baru berstatus `published` ditambahkan di belakang urutan kurikulum.
- **Artikel**: baris Supabase dengan slug yang sama menggantikan artikel contoh (bila `published`) atau menyembunyikannya (bila `draft`). Artikel contoh lain tetap tampil dengan label "Artikel contoh".
- Menghapus salinan Supabase modul/artikel bawaan mengembalikannya ke versi kode.

## Variabel lingkungan

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
# opsional untuk kontak:
NEXT_PUBLIC_CONTACT_EMAIL=irajuwita688@gmail.com
CONTACT_TO_EMAIL=irajuwita688@gmail.com
RESEND_API_KEY=
CONTACT_FROM_EMAIL=Website Ira <onboarding@resend.dev>
```

Lihat `.env.example` untuk keterangan tiap variabel. Jangan pernah commit `.env.local`.

## Kontak & saran lewat email

Tombol **Sapa saya** di halaman Tentang dan **Sapa & beri saran** di footer membuka formulir kontak. Pesan dikirim ke `irajuwita688@gmail.com` lewat `POST /api/contact` (`app/api/contact/route.ts`).

- **FormSubmit (default, tanpa API key)** — pengiriman pertama ke alamat tujuan memicu email aktivasi; klik tautan *Activate Form* di kotak masuk pemilik sekali saja, setelah itu semua pesan pengunjung langsung masuk ke inbox.
- **Resend (opsional)** — isi `RESEND_API_KEY` (dan `CONTACT_FROM_EMAIL` bila domain sudah diverifikasi) untuk mengirim langsung dari server.
- **Cadangan** — bila layanan otomatis gagal/belum aktif, formulir menawarkan tombol untuk mengirim lewat aplikasi email pengunjung (`mailto:` dengan subjek dan isi yang sudah terisi) atau menyalin alamat email.
- Alamat tujuan dapat diganti lewat `NEXT_PUBLIC_CONTACT_EMAIL` / `CONTACT_TO_EMAIL`.

## Struktur penting

```
app/(public)/            halaman publik (beranda, materi, simulasi, berita, tentang)
app/(public)/layout.tsx  provider, header/footer, pencarian global, pelacak kunjungan
app/admin/               login dan dashboard admin
app/api/                 contact, track, analytics, admin/materials, admin/articles
components/admin/        dashboard, pengelola materi & artikel, panel statistik
components/professor/    karakter Profesor 3D + provider mood/pesan
components/simulations/  9 lab (6 three/ 3D + 3 eksperimen 2D) & komponen UI lab
components/mini-sims/    17 mini simulasi untuk sub-bab materi
lib/materials.ts         konten lengkap 6 modul + metadata
lib/material-extras.ts   analogi & pemetaan mini simulasi per sub-bab
lib/quizzes.ts           bank soal kuis
lib/articles.ts          artikel contoh + penggabungan dengan Supabase
lib/content.ts           penggabungan materi statis + Supabase
lib/analytics.ts         tipe & agregasi statistik pengunjung
lib/admin-*.ts           tipe, data awal, dan verifikasi admin sisi server
supabase/schema.sql      skema tabel, RLS, trigger, seed simulasi, bucket storage
```

Palet: latar `#f8fafc`, aksen panas `#ef4444`, aksen dingin `#3b82f6`, gradien biru → violet → oranye → merah. Font Inter (teks) dan Quicksand (judul). Token warna & override mode gelap ada di `app/globals.css`.

## Aset & konten yang menunggu diisi pemilik

- **Artikel contoh** di `lib/articles.ts` masih berupa placeholder (ditandai "Artikel contoh"); ganti atau terbitkan artikel asli lewat **Admin → Artikel** setelah Supabase aktif.
- **FormSubmit** perlu diaktivasi sekali lewat tautan di email `irajuwita688@gmail.com` (atau isi `RESEND_API_KEY`).
- **Supabase** perlu dibuat, `supabase/schema.sql` dijalankan, dan env var diisi di `.env.local` + dashboard Vercel agar CMS, artikel dinamis, dan statistik aktif.
- **Akun admin** perlu dibuat di Supabase Auth (email + kata sandi) dengan `profiles.role = 'admin'`.
- Foto profil memakai `public/ira-juwita.png`; data profil/kontak Ira dapat disunting di `app/(public)/tentang/page.tsx` dan `lib/site.ts`.

## Deployment

Proyek siap deploy ke Vercel (terhubung ke repo GitHub `website-ira-fisika`, push ke `main` otomatis production). Tambahkan environment variable Supabase (dan opsional kontak) di dashboard Vercel, lalu redeploy. Ubah `metadataBase` di `app/layout.tsx` dan domain pada `app/sitemap.ts` / `app/robots.ts` jika memakai domain kustom.
