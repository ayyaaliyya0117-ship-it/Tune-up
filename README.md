# TUNE UP — Squad RHYTHM (Vanilla JS + Supabase + Netlify)

Website Squad **TUNE UP** versi **HTML + CSS + JavaScript Vanilla** yang terhubung ke **Supabase (PostgreSQL + Auth + Storage)** dan siap deploy ke **Netlify**.

## 1. Setup Database di Supabase (Gratis)
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** → buat query baru → salin seluruh isi file `supabase-schema.sql` lalu klik **Run**.
   - Otomatis membuat tabel (`roles`, `admin_profiles`, `site_settings`, `story_steps`, `pdn_items`, `fown_members`, `divisions`, `division_members`, `updates`), aturan keamanan **Row Level Security (RLS)**, bucket **Storage `photos`**, dan data awal website.

## 2. Buat Akun Super Admin Pertama
1. Di Supabase Dashboard, buka **Authentication → Users → Add user → Create new user**.
2. Masukkan email & password admin utama Anda, centang **Auto Confirm User**, lalu klik **Create user**.
3. Salin **User UID** yang baru dibuat, lalu jalankan SQL berikut di **SQL Editor** (ganti UID & email):
   ```sql
   INSERT INTO public.admin_profiles (id, email, display_name, role_id)
   SELECT 'PASTE-USER-UID-DI-SINI', 'email-admin@contoh.com', 'Main Admin', id
   FROM public.roles WHERE name = 'super_admin';
   ```

## 3. Hubungkan Website ke Supabase
1. Di Supabase Dashboard, buka **Project Settings → API**.
2. Buka file `config.js` di folder ini dan isi:
   ```js
   window.TUNEUP_CONFIG = {
     SUPABASE_URL: 'https://xxxx.supabase.co',
     SUPABASE_ANON_KEY: 'eyJhbGciOi...',
   };
   ```
   *(Selama `config.js` belum diisi, halaman website tetap bisa dibuka secara lokal dengan data bawaan.)*

## 4. Deploy ke Netlify
1. Upload folder `tuneup-js` ke GitHub lalu hubungkan ke **Netlify** (atau deploy via Netlify CLI).
2. Di **Netlify Dashboard → Site Configuration → Environment variables**, tambahkan 2 variabel berikut (agar fitur **Tambah / Hapus / Reset Password User** di tab **Users & Role** berfungsi):
   - `SUPABASE_URL` = URL project Supabase Anda
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` secret key dari Supabase (**Project Settings → API** — jangan pernah ditaruh di `config.js`!).
3. Setelah deploy selesai, buka `https://domain-anda.netlify.app/admin.html` (atau klik titik kecil `•` di pojok kiri bawah footer) untuk login dan edit website tanpa coding.
