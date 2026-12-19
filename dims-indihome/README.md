# Dims Internet — Next.js Public Website

Fondasi Next.js untuk website publik Dims Internet / pendaftaran IndiHome. Fokus rilis ini adalah **end-user website**: homepage, daftar paket, wizard pendaftaran, lokasi, upload foto, penyimpanan Supabase, dan konfirmasi WhatsApp.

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
- Validasi foto JPG/PNG/WebP maksimal 5 MB.
- Server action menyimpan customer, registration, dan foto ke Supabase.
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
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
NEXT_PUBLIC_WHATSAPP_NUMBER=6285122458298
```

Jalankan migration `supabase/migrations/0001_public_registration.sql` di Supabase SQL Editor, lalu:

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
  components/registration-wizard.tsx
  lib/
    packages.ts
    supabase/server.ts
    validations/registration.ts
supabase/migrations/0001_public_registration.sql
```

## Security & production hardening sebelum go-live

Migration ini adalah baseline awal untuk development. Sebelum menerima data pelanggan secara publik di production:

1. Tambahkan rate limiting / anti-spam pada server action.
2. Pertimbangkan menyatukan insert customer, registration, dan storage metadata melalui PostgreSQL RPC/transaction agar tidak ada data parsial.
3. Tambahkan CAPTCHA atau proteksi abuse jika endpoint mulai disalahgunakan.
4. Perketat policy RLS dan storage. Public tidak boleh membaca data pelanggan/pendaftaran.
5. Tambahkan mekanisme admin/server-side untuk membaca foto privat menggunakan signed URL.
6. Jangan pernah menaruh service-role key di variabel `NEXT_PUBLIC_*`.
7. Tambahkan kebijakan privasi, persetujuan pemrosesan data, dan masa retensi.
8. Verifikasi aturan penggunaan paket, harga, dan merek sebelum publikasi komersial.

## Deploy ke Vercel

1. Push repository ke GitHub.
2. Import repository di Vercel.
3. Tambahkan `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, dan `NEXT_PUBLIC_WHATSAPP_NUMBER` pada Environment Variables.
4. Deploy.
5. Pastikan domain production diizinkan untuk penggunaan Supabase dan uji GPS melalui HTTPS.

## Catatan

- Harga paket dipertahankan dari source repository yang diberikan dan harus diverifikasi sebelum digunakan secara komersial.
- Nomor WhatsApp default dipertahankan dari source lama: `6285122458298`.
- Admin dashboard sengaja belum dibuat. Schema awal sudah menyimpan status pendaftaran untuk mendukung pengembangan dashboard di fase berikutnya.
