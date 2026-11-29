# Product Requirements Document (PRD)

**Nama Proyek:** Web Profil Interaktif & Simulasi Fisika (Fokus: Suhu dan Kalor)
**Pemilik Proyek:** Ira Juwita (Mahasiswa, Universitas Nurul Huda)
**Target Pembaca PRD:** AI Development Agent (Cursor, GitHub Copilot, Devin, dll.)

## 1. Ringkasan Proyek (Project Overview)

Aplikasi berbasis web ini berfungsi ganda: sebagai **profil pribadi / portofolio** untuk Ira Juwita, dan sebagai **platform pembelajaran fisika interaktif**. Platform ini memiliki fokus utama pada materi "Suhu dan Kalor" yang dilengkapi dengan simulasi virtual untuk keperluan mengajar. Aplikasi dirancang agar *scalable*, memungkinkan pemilik untuk menambahkan materi baru di masa depan melalui sistem CMS (Content Management System) internal.

## 2. Rekomendasi Tech Stack

Berdasarkan kebutuhan untuk UI yang menarik, interaktif, manajemen konten mandiri, serta rencana *deployment* di Vercel dan Supabase, berikut adalah *stack* yang diwajibkan:

* **Frontend Framework:** Next.js (App Router, React 18+). Sangat optimal untuk di-deploy di Vercel, mendukung SSR/SSG untuk performa cepat.

* **Styling & UI Components:** Tailwind CSS (untuk styling cepat) + Shadcn UI (untuk komponen dashboard/admin yang rapi).

* **Animasi & Interaktivitas:** Framer Motion (untuk animasi karakter fisika dan transisi halaman yang halus).

* **Mesin Simulasi Fisika:** p5.js atau Matter.js (diintegrasikan ke dalam komponen React) untuk membuat interaksi virtual "Suhu dan Kalor" (misal: simulasi partikel saat dipanaskan, termometer interaktif).

* **Backend & Database (BaaS):** Supabase (PostgreSQL, Supabase Auth, dan Supabase Storage untuk menyimpan gambar/aset materi).

* **Deployment:** Vercel (Frontend & Serverless Functions) dan Supabase (Database & Auth).

## 3. Fitur Utama (Core Features)

### 3.1. Halaman Profil (Personal Profile)

* **Hero Section:** Menampilkan nama "Ira Juwita", status "Mahasiswa Universitas Nurul Huda", dan pengantar singkat tentang dedikasinya terhadap pendidikan fisika.

* **Karakter Interaktif (Mascot):** Karakter animasi fisika (misalnya ilmuwan kartun atau wujud visual partikel/kalor) yang bereaksi terhadap kursor atau *scroll* pengunjung menggunakan Framer Motion.

### 3.2. Modul Materi Fisika (Suhu dan Kalor)

* **Daftar Materi:** Halaman yang menampilkan kartu-kartu materi (Suhu, Skala Termometer, Kalor Jenis, Asas Black, Perpindahan Kalor).

* **Detail Materi:** Halaman bacaan interaktif yang mengombinasikan teks, gambar, dan rumus fisika (mendukung format LaTeX/KaTeX).

### 3.3. Simulasi Virtual Mengajar (Virtual Teaching Simulations)

* **Interactive Canvas:** Area khusus tempat pengguna (guru/siswa) dapat memanipulasi variabel fisika.

* **Skenario Simulasi Suhu & Kalor:**

  * *Simulasi 1:* Memanaskan air dengan bunsen burner (mengamati perubahan suhu pada termometer dan pergerakan partikel yang semakin cepat).

  * *Simulasi 2:* Pencampuran dua zat dengan suhu berbeda (visualisasi Asas Black).

* *Kontrol Simulasi:* Slider untuk suhu, tombol play/pause, dan reset.

### 3.4. Admin Dashboard (CMS Internal)

* **Autentikasi:** Halaman login khusus untuk Ira Juwita menggunakan Supabase Auth.

* **Manajemen Materi (CRUD):**

  * *Create, Read, Update, Delete* konten materi fisika secara dinamis.

  * Rich Text Editor untuk menulis materi baru ke depannya.

  * Fitur upload gambar pendukung materi (disimpan di Supabase Storage).

## 4. Skema Database (Supabase PostgreSQL)

*Instruksi untuk AI: Buat tabel-tabel berikut menggunakan Supabase SQL Editor atau Prisma ORM jika dikonfigurasi.*

**Tabel `users` (Supabase Auth terintegrasi)**

* `id` (uuid, PK)

* `email` (string)

* `role` (string - default: 'admin')

**Tabel `materials` (Materi Fisika)**

* `id` (uuid, PK)

* `title` (varchar) - Contoh: "Pengenalan Asas Black"

* `slug` (varchar, unique) - Untuk URL SEO friendly

* `content` (text/markdown) - Isi materi (teks, rumus)

* `image_url` (varchar, nullable) - Cover materi

* `created_at` (timestamp)

* `updated_at` (timestamp)

**Tabel `simulations` (Data Simulasi jika butuh skenario dinamis)**

* `id` (uuid, PK)

* `material_id` (uuid, FK ke materials)

* `simulation_type` (varchar) - Contoh: 'particle_heating', 'asas_black'

* `default_config` (jsonb) - Variabel default (suhu awal, massa, dll)

## 5. Arahan Desain dan UI/UX (Guidelines for AI)

* **Tema Warna:**

  * Gunakan skema warna yang mencerminkan "Suhu" dan "Kalor". Kombinasi gradasi Biru Es (Suhu Dingin/Rendah) ke Oranye/Merah Hangat (Suhu Panas/Kalor).

  * *Primary:* `#ef4444` (Red-500)

  * *Secondary:* `#3b82f6` (Blue-500)

  * *Background:* `#f8fafc` (Slate-50) untuk kesan bersih dan akademis.

* **Tipografi:** Font Sans-Serif modern dan ramah (misal: *Inter* atau *Quicksand* untuk kesan edukasi yang menyenangkan).

* **Karakter & Ilustrasi:** Pastikan AI mem-placeholder area untuk file `.svg` atau animasi Lottie/Spline yang akan diunggah user nantinya untuk "Karakter Fisika".

* **Responsivitas:** Wajib 100% responsif (Mobile-first design) karena banyak siswa/pengguna mengakses dari smartphone, termasuk *canvas* simulasinya.

## 6. Alur Implementasi yang Direkomendasikan untuk AI (AI Execution Steps)

*Instruksi untuk AI dalam memulai *coding*:*

1. **Inisialisasi Proyek:** Jalankan `npx create-next-app@latest`, instal Tailwind, Framer Motion, dan Supabase Client.

2. **Setup Environment:** Siapkan koneksi Vercel dan variabel lingkungan (Environment Variables) untuk `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

3. **Bangun Landing Page:** Buat halaman profil Ira Juwita dengan animasi karakter.

4. **Kembangkan Frontend Pembelajaran:** Buat UI untuk daftar materi dan detail materi "Suhu dan Kalor" statis terlebih dahulu.

5. **Integrasi Mesin Simulasi:** Buat komponen klien (`"use client"`) untuk kanvas simulasi p5.js/Matter.js.

6. **Backend & CMS:** Hubungkan Supabase Auth, buat UI Dashboard Admin terlindungi (*protected routes*), dan integrasikan fitur CRUD ke tabel `materials`.

7. **Finalisasi & Deployment:** Pastikan seluruh routing berjalan lancar untuk di-deploy ke Vercel.