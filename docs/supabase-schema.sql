-- ============================================================
-- SKEMA DATABASE SUPABASE (PostgreSQL) — TUNE UP SQUAD RHYTHM
-- Jalankan seluruh script ini di: Supabase Dashboard -> SQL Editor
-- ============================================================

-- 1. Tabel Roles & Profil Admin (terhubung ke Supabase Auth)
CREATE TABLE IF NOT EXISTS public.roles (
  id BIGSERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL,
  permissions JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS public.admin_profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role_id BIGINT NOT NULL REFERENCES public.roles(id) ON DELETE RESTRICT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabel Konten Website
CREATE TABLE IF NOT EXISTS public.site_settings (
  key_name TEXT PRIMARY KEY,
  value_text TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS public.story_steps (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  color_var TEXT NOT NULL DEFAULT '--blue',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.pdn_items (
  id BIGSERIAL PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('FOWN', 'ADMIN', 'MEMBER')),
  code TEXT NOT NULL,
  label TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.fown_members (
  id BIGSERIAL PRIMARY KEY,
  role_title TEXT NOT NULL,
  row_order INT NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  photo_path TEXT NOT NULL DEFAULT '',
  bg_color TEXT NOT NULL DEFAULT '#8ec2f5',
  status TEXT NOT NULL DEFAULT 'Aktif',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.divisions (
  id BIGSERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  page_file TEXT NOT NULL,
  title TEXT NOT NULL,
  icon TEXT NOT NULL,
  code TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  lead_name TEXT NOT NULL,
  lead_photo TEXT NOT NULL DEFAULT '',
  logo_path TEXT NOT NULL DEFAULT '',
  lead_status TEXT NOT NULL DEFAULT 'Aktif',
  reg_url TEXT NOT NULL DEFAULT '',
  reg_open BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.division_members (
  id BIGSERIAL PRIMARY KEY,
  division_id BIGINT NOT NULL REFERENCES public.divisions(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role_label TEXT NOT NULL,
  photo_path TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Aktif',
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.updates (
  id BIGSERIAL PRIMARY KEY,
  month_label TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Event',
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  photo_path TEXT NOT NULL DEFAULT '',
  link_url TEXT NOT NULL DEFAULT '',
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.bases (
  id BIGSERIAL PRIMARY KEY,
  base_label TEXT NOT NULL DEFAULT 'Base 1',
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  reg_url TEXT NOT NULL DEFAULT '',
  reg_open BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS public.channels (
  id BIGSERIAL PRIMARY KEY,
  icon TEXT NOT NULL DEFAULT '📢',
  name TEXT NOT NULL,
  url TEXT NOT NULL DEFAULT '',
  color_class TEXT NOT NULL DEFAULT 'ch-blue',
  sort_order INT NOT NULL DEFAULT 1
);

-- 3. Fungsi Helper Cek Izin Role di RLS
CREATE OR REPLACE FUNCTION public.has_admin_perm(required_perm TEXT)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_profiles ap
    JOIN public.roles r ON r.id = ap.role_id
    WHERE ap.id = auth.uid()
      AND r.permissions ? required_perm
  );
$$;

-- 4. Aktifkan Row Level Security (RLS)
ALTER TABLE public.roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.story_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pdn_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fown_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.divisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.division_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.bases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.channels ENABLE ROW LEVEL SECURITY;

-- Publik boleh MEMBACA konten website
DROP POLICY IF EXISTS "public_read_settings" ON public.site_settings;
CREATE POLICY "public_read_settings" ON public.site_settings FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_story" ON public.story_steps;
CREATE POLICY "public_read_story" ON public.story_steps FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_pdn" ON public.pdn_items;
CREATE POLICY "public_read_pdn" ON public.pdn_items FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_fown" ON public.fown_members;
CREATE POLICY "public_read_fown" ON public.fown_members FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_divisions" ON public.divisions;
CREATE POLICY "public_read_divisions" ON public.divisions FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_div_members" ON public.division_members;
CREATE POLICY "public_read_div_members" ON public.division_members FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_updates" ON public.updates;
CREATE POLICY "public_read_updates" ON public.updates FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_bases" ON public.bases;
CREATE POLICY "public_read_bases" ON public.bases FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "public_read_channels" ON public.channels;
CREATE POLICY "public_read_channels" ON public.channels FOR SELECT USING (TRUE);

-- Admin yang login boleh membaca roles & profil sendiri (atau semua jika punya perm 'users')
DROP POLICY IF EXISTS "auth_read_roles" ON public.roles;
CREATE POLICY "auth_read_roles" ON public.roles FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "admin_write_roles" ON public.roles;
CREATE POLICY "admin_write_roles" ON public.roles FOR ALL TO authenticated
  USING (public.has_admin_perm('users')) WITH CHECK (public.has_admin_perm('users'));

DROP POLICY IF EXISTS "read_own_or_all_profiles" ON public.admin_profiles;
CREATE POLICY "read_own_or_all_profiles" ON public.admin_profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.has_admin_perm('users'));

DROP POLICY IF EXISTS "manage_profiles" ON public.admin_profiles;
CREATE POLICY "manage_profiles" ON public.admin_profiles FOR ALL TO authenticated
  USING (public.has_admin_perm('users')) WITH CHECK (public.has_admin_perm('users'));

-- Kebijakan TULIS berdasarkan Role Permission
DROP POLICY IF EXISTS "write_settings" ON public.site_settings;
CREATE POLICY "write_settings" ON public.site_settings FOR ALL TO authenticated
  USING (public.has_admin_perm('hero') OR public.has_admin_perm('filosofi') OR public.has_admin_perm('divisi'))
  WITH CHECK (public.has_admin_perm('hero') OR public.has_admin_perm('filosofi') OR public.has_admin_perm('divisi'));

DROP POLICY IF EXISTS "write_story" ON public.story_steps;
CREATE POLICY "write_story" ON public.story_steps FOR ALL TO authenticated
  USING (public.has_admin_perm('story')) WITH CHECK (public.has_admin_perm('story'));

DROP POLICY IF EXISTS "write_pdn" ON public.pdn_items;
CREATE POLICY "write_pdn" ON public.pdn_items FOR ALL TO authenticated
  USING (public.has_admin_perm('pdn')) WITH CHECK (public.has_admin_perm('pdn'));

DROP POLICY IF EXISTS "write_fown" ON public.fown_members;
CREATE POLICY "write_fown" ON public.fown_members FOR ALL TO authenticated
  USING (public.has_admin_perm('fown')) WITH CHECK (public.has_admin_perm('fown'));

DROP POLICY IF EXISTS "write_divisions" ON public.divisions;
CREATE POLICY "write_divisions" ON public.divisions FOR ALL TO authenticated
  USING (public.has_admin_perm('divisi')) WITH CHECK (public.has_admin_perm('divisi'));

DROP POLICY IF EXISTS "write_div_members" ON public.division_members;
CREATE POLICY "write_div_members" ON public.division_members FOR ALL TO authenticated
  USING (public.has_admin_perm('divisi')) WITH CHECK (public.has_admin_perm('divisi'));

DROP POLICY IF EXISTS "write_updates" ON public.updates;
CREATE POLICY "write_updates" ON public.updates FOR ALL TO authenticated
  USING (public.has_admin_perm('updates') OR public.has_admin_perm('story'))
  WITH CHECK (public.has_admin_perm('updates') OR public.has_admin_perm('story'));

DROP POLICY IF EXISTS "write_bases" ON public.bases;
CREATE POLICY "write_bases" ON public.bases FOR ALL TO authenticated
  USING (public.has_admin_perm('divisi') OR public.has_admin_perm('hero'))
  WITH CHECK (public.has_admin_perm('divisi') OR public.has_admin_perm('hero'));

DROP POLICY IF EXISTS "write_channels" ON public.channels;
CREATE POLICY "write_channels" ON public.channels FOR ALL TO authenticated
  USING (public.has_admin_perm('hero') OR public.has_admin_perm('divisi'))
  WITH CHECK (public.has_admin_perm('hero') OR public.has_admin_perm('divisi'));

-- 5. Storage Bucket 'photos' untuk upload foto dari Admin Panel
INSERT INTO storage.buckets (id, name, public)
VALUES ('photos', 'photos', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "public_view_photos" ON storage.objects;
CREATE POLICY "public_view_photos" ON storage.objects FOR SELECT USING (bucket_id = 'photos');

DROP POLICY IF EXISTS "admin_upload_photos" ON storage.objects;
CREATE POLICY "admin_upload_photos" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'photos' AND EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = auth.uid()));

DROP POLICY IF EXISTS "admin_update_photos" ON storage.objects;
CREATE POLICY "admin_update_photos" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'photos' AND EXISTS (SELECT 1 FROM public.admin_profiles WHERE id = auth.uid()));

-- 6. Seed Data Awal (1 Role tunggal: Admin dengan akses penuh)
INSERT INTO public.roles (name, label, permissions) VALUES
  ('admin', 'Admin', '["hero","filosofi","story","pdn","fown","divisi","updates","users"]'::jsonb)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.site_settings (key_name, value_text) VALUES
  ('site_title', 'TUNE UP'),
  ('tagline', 'Different voices, different stories, one rhythm.'),
  ('base_name', 'RHYTHM'),
  ('logo_path', 'logo.jpg'),
  ('telegram_group_url', 'https://t.me/tuneup_rhythm'),
  ('telegram_channel_url', 'https://t.me/tuneup_channel'),
  ('ch_ofc_url', 'https://t.me/tuneup_channel'),
  ('ch_menfess_url', 'https://t.me/tuneup_menfess'),
  ('ch_shitpost_url', 'https://t.me/tuneup_shitpost'),
  ('filosofi_1', 'Logo TUNE UP menggambarkan squad yang penuh kreativitas, semangat, dan kebersamaan. Dua karakter yang memainkan gitar dan bernyanyi melambangkan keberanian berekspresi, kepercayaan diri, serta kemampuan untuk saling melengkapi. Elemen musik dan ornamen dekoratif mencerminkan keberagaman bakat, imajinasi, dan energi yang dinamis.'),
  ('filosofi_2', 'Warna Baby Blue sebagai warna utama melambangkan ketenangan, kebebasan, dan kreativitas. Dipadukan dengan soft pink, lavender, butter yellow, dan mint yang merepresentasikan kelembutan, keceriaan, kehangatan, serta kesegaran. Perpaduan warna pastel ini mencerminkan squad yang ramah, penuh warna, dan positif.'),
  ('filosofi_3', 'TUNE UP bukan sekadar tentang menjadi lebih baik, tetapi tentang tumbuh bersama, menciptakan harmoni, dan menyebarkan kebahagiaan. Setiap perbedaan menjadi melodi yang saling melengkapi, menciptakan kebersamaan yang indah dan bermakna.'),
  ('quote_text', '“Different voices, different stories, but one rhythm that brings us together.”'),
  ('closing_text', 'Tune Up bukan tentang siapa yang paling bersinar di atas panggung. Ini tentang bagaimana setiap orang bisa menjadi bagian dari sebuah melodi yang sama.'),
  ('member_reg_title', 'Gabung Jadi Member Note!'),
  ('member_reg_desc', 'Yuk jadi bagian dari harmoni TUNE UP di Base RHYTHM! Terbuka untuk kamu yang suka musik, ramah, aktif, dan ingin tumbuh bersama.'),
  ('member_reg_url', 'https://t.me/tuneup_rhythm'),
  ('member_reg_status', 'open'),
  ('admin_reg_desc', 'Pilih divisi yang sesuai dengan minat dan bakatmu untuk ikut membangun TUNE UP.')
ON CONFLICT (key_name) DO NOTHING;

INSERT INTO public.bases (base_label, name, description, reg_url, reg_open, sort_order)
SELECT * FROM (VALUES
  ('Base 1', 'RHYTHM', 'Base utama keluarga besar TUNE UP! Terbuka untuk kamu yang suka musik, ramah, aktif, dan ingin tumbuh bersama.', 'https://t.me/tuneup_rhythm', TRUE, 1)
) AS v(base_label, name, description, reg_url, reg_open, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.bases);

INSERT INTO public.channels (icon, name, url, color_class, sort_order)
SELECT * FROM (VALUES
  ('📢', 'CH OFC', 'https://t.me/tuneup_channel', 'ch-blue', 1),
  ('💌', 'CH MENFESS', 'https://t.me/tuneup_menfess', 'ch-pink', 2),
  ('🎲', 'SHITPOST', 'https://t.me/tuneup_shitpost', 'ch-lav', 3)
) AS v(icon, name, url, color_class, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.channels);

INSERT INTO public.story_steps (title, content, color_var, sort_order)
SELECT * FROM (VALUES
  ('2026 — AWAL MULA', 'Tune Up berawal dari sebuah studio musik kecil di sudut kota pada tahun 2026. Tempat yang awalnya hanya menjadi ruang pelarian bagi beberapa anak muda dengan kegemaran yang sama terhadap musik. Tidak ada rencana besar ataupun ambisi untuk menjadi terkenal. Mereka hanya ingin bermain musik, menciptakan lagu dan menikmati waktu bersama.', '--blue', 1),
  ('PERTEMUAN PERTAMA', 'Pertemuan pertama mereka terjadi secara tidak sengaja ketika beberapa musisi muda dengan latar belakang berbeda bertemu dalam sebuah sesi latihan terbuka. Ada yang terbiasa bermain gitar, mengisi melodi melalui keyboard, menjaga tempo lewat drum, hingga menghidupkan suasana melalui vokal. Dari beberapa sesi latihan yang awalnya hanya untuk bersenang-senang, terbentuklah sebuah kelompok musik bernama Tune Up pada tahun 2027.', '--pink', 2),
  ('2027 — MAKNA NAMA', 'Nama Tune Up dipilih sebagai simbol proses menyelaraskan nada, memperbaiki ritme, dan menemukan harmoni di antara perbedaan. Seiring berjalannya waktu, mereka mulai berani membawakan karya sendiri, mengikuti pertunjukan musik lokal, hingga tampil di beberapa panggung kecil. Genre pop menjadi identitas utama mereka, dengan sentuhan pop-rock dan alternative yang memberikan warna tersendiri pada setiap karya.', '--lav', 3),
  ('TANTANGAN', 'Perjalanan mereka tentu tidak selalu berjalan mulus. Perbedaan pendapat, kesibukan masing-masing, dan proses kreatif sering kali menjadi tantangan. Namun, Tune Up tidak dibangun hanya berdasarkan kemampuan bermusik, melainkan juga rasa saling percaya dan keinginan untuk tumbuh bersama.', '--yellow', 4),
  ('KINI', 'Kini, Tune Up menjadi ruang bagi siapa pun yang ingin mengekspresikan diri melalui musik. Tidak terbatas pada siapa yang paling mahir memainkan alat musik, tetapi tentang bagaimana setiap individu punya bagian dalam menciptakan sebuah harmoni. Bagi mereka, musik bukan sekadar suara yang dimainkan bersama, melainkan bahasa untuk menyampaikan cerita, perasaan, dan kenangan.', '--mint', 5)
) AS v(title, content, color_var, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.story_steps);

INSERT INTO public.pdn_items (category, code, label, sort_order)
SELECT * FROM (VALUES
  ('FOWN', 'ɢᴇɴᴇ', 'Genesis / MFO', 1),
  ('FOWN', 'ᴍᴀᴇꜱ', 'Maestro / FO', 2),
  ('FOWN', 'ᴍᴀɢɴ', 'Magnate / CFO', 3),
  ('FOWN', 'ɪᴍᴘʀ', 'Impresario / OWN', 4),
  ('FOWN', 'ᴍᴀɴᴅ', 'Mandate / COWN', 5),
  ('ADMIN', 'ᴄᴇʟʟ', 'Cello / CORE', 1),
  ('ADMIN', 'ꜱᴀx', 'Saxophone / SEKRE', 2),
  ('ADMIN', 'ᴘɪᴀ', 'Piano / MPPS', 3),
  ('ADMIN', 'ʙᴀꜱꜱ', 'Bass / SFS', 4),
  ('ADMIN', 'ɢᴜɪᴛ', 'Guitar / EDITING', 5),
  ('ADMIN', 'ʜᴀʀᴘ', 'Harp / KONTEN', 6),
  ('MEMBER', '𝐍𝐨𝐭𝐞', '', 1),
  ('MEMBER', '𝐍𝐎𝐓𝐄', '', 2),
  ('MEMBER', 'ɴᴏᴛᴇ', '', 3)
) AS v(category, code, label, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.pdn_items);

INSERT INTO public.fown_members (role_title, row_order, name, photo_path, bg_color, sort_order)
SELECT * FROM (VALUES
  ('MAIN FOWNDER', 1, 'Nama Main Fownder', 'photos/main.jpg', '#f4a0b8', 1),
  ('FOWNDER', 2, 'Juned', 'photos/juned.jpg', '#8ec2f5', 1),
  ('CFO-FOWNDER', 3, 'Kay', 'photos/kay.jpg', '#f4a0b8', 1),
  ('CFO-FOWNDER', 3, 'Ody', 'photos/ody.jpg', '#b8a0d2', 2),
  ('OWNER', 4, 'Deric', 'photos/deric.jpg', '#8fcfa5', 1),
  ('OWNER', 4, 'Shei', 'photos/shei.jpg', '#f0cf74', 2),
  ('CO-OWNER', 5, 'Agit', 'photos/agit.jpg', '#8ec2f5', 1)
) AS v(role_title, row_order, name, photo_path, bg_color, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.fown_members);

INSERT INTO public.divisions (slug, page_file, title, icon, code, description, lead_name, lead_photo, reg_url, reg_open, sort_order) VALUES
  ('sekre', 'secretary.html', 'SECRETARY', '🎷', 'SAX', 'Mengurus bagian administrasi seperti data member, absensi, jadwal, arsip, dan hal penting lainnya.', 'Alya', 'photos/sekre-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 1),
  ('core', 'core.html', 'CORE TEAM', '🎻', 'CELL', 'Tim inti yang membantu mengatur, menjaga, dan mengembangkan squad bersama founder.', 'Raka', 'photos/core-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 2),
  ('sfs', 'sfs.html', 'SFS DIVISION', '🎸', 'BASS', 'Divisi yang mengurus share for share atau promosi squad agar lebih dikenal dan ramai.', 'Naya', 'photos/sfs-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 3),
  ('mpps', 'mpps.html', 'MPPS DIVISION', '🎹', 'PIA', 'Divisi yang mengurus manfes squad serta memastikan manfes berjalan dengan baik dan teratur.', 'Kevin', 'photos/mpps-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 4),
  ('konten', 'content.html', 'CONTENT DIVISION', '🎶', 'HARP', 'Divisi yang membuat ide, konsep, postingan, dan konten untuk kebutuhan squad.', 'Luna', 'photos/konten-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 5),
  ('editing', 'editing.html', 'EDITING DIVISION', '🎬', 'GUIT', 'Divisi yang fokus pada proses editing seperti video, foto, banner, dan desain lainnya untuk squad.', 'Satria', 'photos/editing-ketua.jpg', 'https://t.me/tuneup_rhythm', TRUE, 6)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.division_members (division_id, name, role_label, photo_path, sort_order)
SELECT d.id, v.name, v.role_label, v.photo_path, v.sort_order
FROM (VALUES
  ('sekre', 'Rani', 'DATA MEMBER', 'photos/sekre-s1.jpg', 1),
  ('sekre', 'Bima', 'ABSENSI & JADWAL', 'photos/sekre-s2.jpg', 2),
  ('sekre', 'Salsa', 'ARSIP', 'photos/sekre-s3.jpg', 3),
  ('core', 'Fajar', 'ANGGOTA CORE', 'photos/core-s1.jpg', 1),
  ('core', 'Putri', 'ANGGOTA CORE', 'photos/core-s2.jpg', 2),
  ('core', 'Gilang', 'ANGGOTA CORE', 'photos/core-s3.jpg', 3),
  ('sfs', 'Tasya', 'STAFF SFS', 'photos/sfs-s1.jpg', 1),
  ('sfs', 'Dimas', 'STAFF SFS', 'photos/sfs-s2.jpg', 2),
  ('sfs', 'Mira', 'STAFF PROMOSI', 'photos/sfs-s3.jpg', 3),
  ('mpps', 'Yoga', 'STAFF MANFES', 'photos/mpps-s1.jpg', 1),
  ('mpps', 'Citra', 'STAFF MANFES', 'photos/mpps-s2.jpg', 2),
  ('mpps', 'Rafi', 'STAFF MANFES', 'photos/mpps-s3.jpg', 3),
  ('konten', 'Zahra', 'IDE & KONSEP', 'photos/konten-s1.jpg', 1),
  ('konten', 'Bayu', 'CAPTION & POSTINGAN', 'photos/konten-s2.jpg', 2),
  ('konten', 'Nabila', 'KONTEN KREATOR', 'photos/konten-s3.jpg', 3),
  ('editing', 'Farel', 'VIDEO EDITOR', 'photos/editing-s1.jpg', 1),
  ('editing', 'Anya', 'FOTO EDITOR', 'photos/editing-s2.jpg', 2),
  ('editing', 'Dito', 'DESAIN & BANNER', 'photos/editing-s3.jpg', 3)
) AS v(slug, name, role_label, photo_path, sort_order)
JOIN public.divisions d ON d.slug = v.slug
WHERE NOT EXISTS (SELECT 1 FROM public.division_members);

INSERT INTO public.updates (month_label, category, title, content, photo_path, link_url, sort_order)
SELECT * FROM (VALUES
  ('Desember 2026', 'Event', 'Acoustic Night & Jamming Session', 'Malam keakraban bareng seluruh member RHYTHM! Bawa lagu favoritmu dan jamming bareng di voice chat.', '', '', 1),
  ('Desember 2026', 'Konten', 'Video Perkenalan Jajaran & Divisi', 'Konten spesial pengenalan pengurus dan divisi Tune Up sudah tayang di channel. Yuk tonton dan ramaikan!', '', '', 2),
  ('Desember 2026', 'Trend', 'Challenge Cover 15 Detik #TuneUpVibe', 'Ikutan trend bulanan kita: nyanyi atau main instrumen 15 detik pakai nuansa pop pastel. Karya terbaik masuk highlight!', '', '', 3)
) AS v(month_label, category, title, content, photo_path, link_url, sort_order)
WHERE NOT EXISTS (SELECT 1 FROM public.updates);
