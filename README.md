# Internet Indihome — Next.js Public Website

Fondasi Next.js untuk website publik Internet / pendaftaran IndiHome. Fokus rilis ini adalah **end-user website**: homepage, daftar paket, wizard pendaftaran, lokasi, upload foto, penyimpanan Supabase, dan konfirmasi WhatsApp.

## Stack

- Next.js App Router + React + TypeScript
- Tailwind CSS
- Motion untuk transisi wizard
- Supabase PostgreSQL + Storage
- Zod untuk validasi server-side
- Vercel untuk deployment

## Fitur yang tersedia

- Homepage responsif dengan identitas merah-putih.
- Lima paket dari source lama:
  - 20 Mbps — Rp216.000/bulan
  - 50 Mbps — Rp271.000/bulan
  - 75 Mbps — Rp305.000/bulan
  - 150 Mbps — Rp422.000/bulan
  - 200 Mbps — Rp577.000/bulan
- Wizard pendaftaran 4 langkah: data diri, lokasi, foto rumah, review.
- GPS browser, IP geolocation, koordinat manual, validasi rentang koordinat.
- Foto JPG/PNG/WebP hingga 10 MB dikecilkan otomatis di browser (maks. 1600 px, JPEG) dan metadata EXIF terhapus. Server memeriksa tipe asli lewat magic bytes dan membatasi 3,5 MB.
- Server action menyimpan customer, registration, dan foto ke Supabase memakai service-role key (hanya di server).
- Nomor referensi pendaftaran.
- WhatsApp click-to-chat setelah data berhasil disimpan.
- Tidak ada fallback lokasi palsu.

## Prasyarat

- Node.js 20.9 atau lebih baru.
- Project Supabase.
- Akun Vercel (untuk deployment).

## Instalasi lokal

```bash
npm install
cp .env.example .env.local
```

Isi `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_ONLY_SERVICE_ROLE_KEY
NEXT_PUBLIC_WHATSAPP_NUMBER=6285122458298
```

`SUPABASE_SERVICE_ROLE_KEY` hanya dibaca di server. Jangan beri awalan `NEXT_PUBLIC_`. Anon key tidak lagi dipakai.

Jalankan migration berurutan di Supabase SQL Editor: `0001_public_registration.sql`, lalu `0002_secure_registration.sql`. Migration kedua mencabut policy insert publik, sehingga data hanya bisa masuk lewat server action. Setelah itu:

```bash
npm run dev
```

Buka `http://localhost:3000`.

## Alur Hybrid Registration

1. Pengguna memilih paket dan mengisi form.
2. Browser meminta GPS hanya setelah tombol GPS ditekan, atau pengguna menggunakan IP/manual.
3. Foto divalidasi di browser dan server.
4. Server action menyimpan foto ke bucket privat `registration-photos`.
5. Data pelanggan masuk ke `customers`.
6. Data pendaftaran dan snapshot paket masuk ke `registrations`.
7. Sistem mengembalikan nomor referensi.
8. Pengguna memilih tombol WhatsApp untuk membuka pesan terformat dan mengirimnya secara manual.

**Penting:** berhasil membuka WhatsApp bukan berarti pesan telah dikirim. UI menjelaskan hal ini.

## Struktur utama

```text
src/
  app/
    actions/register.ts
    daftar/page.tsx
    globals.css
    layout.tsx
    page.tsx
  components/
    registration-wizard.tsx
    site-header.tsx
    wizard/
  lib/
    packages.ts
    supabase/admin.ts
    validations/fields.ts
    validations/registration.ts
    image.ts
    image-type.ts
    rate-limit.ts
    whatsapp.ts
    config.ts
supabase/migrations/0001_public_registration.sql
supabase/migrations/0002_secure_registration.sql
```

## Keamanan

Sudah diterapkan:

1. Tulis data hanya lewat server action dengan service-role key. Policy insert anon dicabut di migration 0002.
2. Honeypot, batas 5 pendaftaran per IP per 10 menit (memori instance), dan batas 3 pendaftaran per email per jam (database).
3. Tipe foto dicek dari magic bytes, bukan dari tipe yang dikirim browser.
4. Pesan error database tidak dikirim ke pengguna.
5. Persetujuan disimpan dengan waktu (`consent_at`).

Masih disarankan sebelum go-live:

1. Rate limit memori tidak dibagi antar instance serverless. Untuk trafik besar pakai store bersama atau CAPTCHA.
2. Pertimbangkan menyatukan insert ke satu fungsi RPC/transaction agar tidak ada data parsial.
3. Tambahkan mekanisme admin/server-side untuk membaca foto privat dengan signed URL.
4. Tambahkan kebijakan privasi dan masa retensi data.
5. Putar (rotate) key Supabase yang pernah ada di `.env.example` lama, karena masih tersimpan di riwayat git.
6. Verifikasi harga paket dan penggunaan merek sebelum publikasi komersial.

## Deploy ke Vercel

1. Push repository ke GitHub.
2. Import repository di Vercel.
3. Tambahkan `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), dan `NEXT_PUBLIC_WHATSAPP_NUMBER` pada Environment Variables.
4. Deploy.
5. Pastikan domain production diizinkan untuk penggunaan Supabase dan uji GPS melalui HTTPS.

## Catatan

- Harga paket dipertahankan dari source repository yang diberikan dan harus diverifikasi sebelum digunakan secara komersial.
- Nomor WhatsApp default dipertahankan dari source lama: `6285122458298`.
- Admin dashboard sengaja belum dibuat. Schema awal sudah menyimpan status pendaftaran untuk mendukung pengembangan dashboard di fase berikutnya.

