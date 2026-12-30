-- Skema awal Supabase untuk Ruang Belajar Suhu & Kalor.
-- Jalankan seluruh file ini di Supabase SQL Editor pada proyek baru.
-- Aman dijalankan ulang untuk tabel, indeks, fungsi, dan trigger.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Profil admin (terhubung ke Supabase Auth)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role text not null default 'admin' check (role in ('admin', 'editor')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', 'Ira Juwita')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Materi
-- ---------------------------------------------------------------------------
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  summary text not null default '',
  category text not null default 'Kalor',
  level text not null default 'Pemula' check (level in ('Pemula', 'Menengah', 'Lanjutan')),
  accent text not null default 'cool' check (accent in ('cool', 'warm', 'mixed')),
  icon text not null default 'thermometer' check (icon in ('thermometer', 'gauge', 'flame', 'scale', 'waves', 'expand')),
  reading_time integer not null default 5 check (reading_time > 0),
  tags text[] not null default '{}',
  objectives text[] not null default '{}',
  formula_preview text not null default '',
  cover_url text,
  content jsonb not null default '[]'::jsonb,
  simulation_label text,
  simulation_href text,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Untuk database yang dibuat sebelum modul Pemuaian Zat ditambahkan.
alter table public.materials drop constraint if exists materials_icon_check;
alter table public.materials add constraint materials_icon_check
  check (icon in ('thermometer', 'gauge', 'flame', 'scale', 'waves', 'expand'));

create index if not exists materials_status_idx on public.materials (status);
create index if not exists materials_category_idx on public.materials (category);

-- ---------------------------------------------------------------------------
-- Simulasi (metadata; engine tetap di frontend)
-- ---------------------------------------------------------------------------
create table if not exists public.simulations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text not null default '',
  config jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

insert into public.simulations (slug, title, description)
values
  ('pemanasan-air', 'Pemanasan Air', 'Amati perubahan suhu dan gerak partikel saat air dipanaskan.'),
  ('pencampuran-zat', 'Pencampuran Zat', 'Uji suhu kesetimbangan dua zat dengan Asas Black.'),
  ('es-mencair', 'Es Mencair', 'Ikuti es teh di meja: suhu bertahan 0 °C selama es melebur, lalu naik setelah es habis.')
on conflict (slug) do nothing;

-- Lab 3D (engine ada di frontend; baris ini hanya metadata)
insert into public.simulations (slug, title, description)
values
  ('termometer-3d', 'Lab Termometer 3D', 'Baca skala Celsius, Réaumur, Fahrenheit, dan Kelvin; pilih zat pengisi raksa atau alkohol.'),
  ('pemuaian-3d', 'Lab Pemuaian 3D', 'Uji celah muai rel kereta dan lengkungan strip bimetal untuk berbagai bahan.'),
  ('asas-black-3d', 'Lab Asas Black 3D', 'Campurkan dua zat dan amati grafik suhu menuju kesetimbangan termal.'),
  ('konduksi-3d', 'Lab Konduksi 3D', 'Bandingkan kecepatan hantaran panas pada tembaga, aluminium, besi, dan kayu.'),
  ('konveksi-3d', 'Lab Konveksi 3D', 'Amati arus konveksi zat cair saat dipanaskan dari bawah.'),
  ('radiasi-3d', 'Lab Radiasi 3D', 'Pelajari hukum Stefan–Boltzmann: suhu, jarak, dan warna permukaan.')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------------------
-- updated_at otomatis
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists materials_set_updated_at on public.materials;
create trigger materials_set_updated_at
before update on public.materials
for each row execute function public.set_updated_at();

drop trigger if exists simulations_set_updated_at on public.simulations;
create trigger simulations_set_updated_at
before update on public.simulations
for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.profiles enable row level security;
alter table public.materials enable row level security;
alter table public.simulations enable row level security;

drop policy if exists "profiles: read own" on public.profiles;
create policy "profiles: read own"
on public.profiles for select
to authenticated
using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "materials: read published" on public.materials;
create policy "materials: read published"
on public.materials for select
to anon, authenticated
using (status = 'published' or public.is_admin());

drop policy if exists "materials: admin insert" on public.materials;
create policy "materials: admin insert"
on public.materials for insert
to authenticated
with check (public.is_admin());

drop policy if exists "materials: admin update" on public.materials;
create policy "materials: admin update"
on public.materials for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "materials: admin delete" on public.materials;
create policy "materials: admin delete"
on public.materials for delete
to authenticated
using (public.is_admin());

drop policy if exists "simulations: read active" on public.simulations;
create policy "simulations: read active"
on public.simulations for select
to anon, authenticated
using (is_active or public.is_admin());

drop policy if exists "simulations: admin write" on public.simulations;
create policy "simulations: admin write"
on public.simulations for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Artikel / Berita
-- ---------------------------------------------------------------------------
create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  category text not null default 'Fenomena',
  tags text[] not null default '{}',
  author text not null default 'Ira Juwita',
  reading_time integer not null default 4 check (reading_time > 0),
  accent text not null default 'cool' check (accent in ('cool', 'warm', 'mixed')),
  icon text not null default 'book' check (icon in ('sparkles', 'flask', 'book', 'history', 'train', 'globe')),
  content jsonb not null default '[]'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'published')),
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists articles_status_idx on public.articles (status);
create index if not exists articles_published_at_idx on public.articles (published_at desc);

drop trigger if exists articles_set_updated_at on public.articles;
create trigger articles_set_updated_at
before update on public.articles
for each row execute function public.set_updated_at();

alter table public.articles enable row level security;

drop policy if exists "articles: read published" on public.articles;
create policy "articles: read published"
on public.articles for select
to anon, authenticated
using (status = 'published' or public.is_admin());

drop policy if exists "articles: admin insert" on public.articles;
create policy "articles: admin insert"
on public.articles for insert
to authenticated
with check (public.is_admin());

drop policy if exists "articles: admin update" on public.articles;
create policy "articles: admin update"
on public.articles for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "articles: admin delete" on public.articles;
create policy "articles: admin delete"
on public.articles for delete
to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Statistik pengunjung (ramah privasi, tanpa IP / user-agent lengkap)
-- ---------------------------------------------------------------------------
create table if not exists public.page_views (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  path text not null check (char_length(path) between 1 and 200),
  title text,
  page_type text,
  referrer text,
  visitor_id text not null check (char_length(visitor_id) between 8 and 64),
  user_id uuid references auth.users (id) on delete set null,
  device text check (device is null or device in ('mobile', 'tablet', 'desktop', 'unknown'))
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);
create index if not exists page_views_path_idx on public.page_views (path);
create index if not exists page_views_visitor_idx on public.page_views (visitor_id);

alter table public.page_views enable row level security;

-- Situs publik boleh mencatat kunjungan (lewat /api/track) tanpa bisa membaca.
drop policy if exists "page views: public insert" on public.page_views;
create policy "page views: public insert"
on public.page_views for insert
to anon, authenticated
with check (
  char_length(path) between 1 and 200
  and char_length(visitor_id) between 8 and 64
  and (user_id is null or user_id = auth.uid())
);

-- Hanya admin yang bisa membaca dan membersihkan statistik.
drop policy if exists "page views: admin read" on public.page_views;
create policy "page views: admin read"
on public.page_views for select
to authenticated
using (public.is_admin());

drop policy if exists "page views: admin delete" on public.page_views;
create policy "page views: admin delete"
on public.page_views for delete
to authenticated
using (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage untuk cover dan gambar materi
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('materials', 'materials', true)
on conflict (id) do nothing;

drop policy if exists "material assets: public read" on storage.objects;
create policy "material assets: public read"
on storage.objects for select
to anon, authenticated
using (bucket_id = 'materials');

drop policy if exists "material assets: admin insert" on storage.objects;
create policy "material assets: admin insert"
on storage.objects for insert
to authenticated
with check (bucket_id = 'materials' and public.is_admin());

drop policy if exists "material assets: admin update" on storage.objects;
create policy "material assets: admin update"
on storage.objects for update
to authenticated
using (bucket_id = 'materials' and public.is_admin())
with check (bucket_id = 'materials' and public.is_admin());

drop policy if exists "material assets: admin delete" on storage.objects;
create policy "material assets: admin delete"
on storage.objects for delete
to authenticated
using (bucket_id = 'materials' and public.is_admin());
