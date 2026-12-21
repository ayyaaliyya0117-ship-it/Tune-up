# TUNE UP — Squad RHYTHM (Vanilla JS + Supabase + Vercel / Netlify)

Website Squad **TUNE UP** versi **HTML + CSS + JavaScript Vanilla** yang terhubung ke **Supabase (PostgreSQL + Auth + Storage)** dan siap deploy ke **Vercel** maupun **Netlify**.

## Struktur Folder
```
tuneup-js/
├── index.html                 # Halaman utama (SPA + Divisi view)
├── admin.html                 # Dashboard Admin Panel
├── secretary.html / core.html / sfs.html / mpps.html / content.html / editing.html
├── config.js                  # Konfigurasi publik Supabase (URL & Anon Key)
├── logo.jpg & logo-nav.png    # Logo utama & navbar
├── photos/                    # Aset foto lokal bawaan
├── assets/
│   ├── css/
│   │   ├── main.css           # Stylesheet halaman utama
│   │   ├── admin.css          # Stylesheet dashboard admin
│   │   └── divisi.css         # Stylesheet halaman divisi standalone
│   └── js/
│       ├── supabase-client.js # Koneksi Supabase + data fallback lokal
│       ├── app.js             # Logika halaman utama
│       ├── divisi.js          # Logika halaman divisi standalone
│       ├── music.js           # Melodi latar instrumental + layar masuk
│       ├── admin-views.js     # Template & komponen UI per-tab Admin Panel
│       └── admin.js           # State, auth session, event & CRUD Admin Panel
├── api/manage-user.js         # Serverless Function Vercel (kelola akun admin)
├── netlify/functions/         # Serverless Function Netlify (kelola akun admin)
└── docs/supabase-schema.sql   # Skema tabel, RLS & seed data Supabase
```

## 1. Setup Database di Supabase (Gratis)
1. Buat project baru di [supabase.com](https://supabase.com).
2. Buka menu **SQL Editor** → salin seluruh isi file `docs/supabase-schema.sql` → klik **Run**.

## 2. Buat Akun Admin Pertama
1. Di Supabase Dashboard, buka **Authentication → Users → Add user → Create new user**.
2. Centang **Auto Confirm User**, lalu klik **Create user** dan salin **User UID**-nya.
3. Jalankan SQL berikut di **SQL Editor**:
   ```sql
   INSERT INTO public.admin_profiles (id, email, display_name, role_id)
   SELECT 'PASTE-USER-UID-DI-SINI', 'email-admin@contoh.com', 'Main Admin', id
   FROM public.roles WHERE name = 'super_admin';
   ```

## 3. Hubungkan Website ke Supabase
Isi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `config.js`.

## 4. Deploy ke Vercel / Netlify
Tambahkan environment variables berikut di Vercel / Netlify (untuk fitur tambah/hapus/reset password admin):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY` (jangan pernah ditaruh di `config.js`!)
