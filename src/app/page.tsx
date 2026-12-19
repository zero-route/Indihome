import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Headphones, House, Wifi, Zap, ShieldCheck, ClipboardList } from "lucide-react";
import { packages, formatRupiah } from "@/lib/packages";

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark"><House size={23} strokeWidth={2.8} /></span>
            <span>Dims Internet<small>IndiHome</small></span>
          </Link>
          <nav className="nav-links">
            <a href="#beranda">Beranda</a>
            <a href="#paket">Paket</a>
            <a href="#cara-daftar">Cara Daftar</a>
          </nav>
          <div className="flex items-center gap-3">
            <a className="hidden sm:flex items-center gap-2 text-xs font-bold text-slate-700" href="https://wa.me/6285122458298" target="_blank" rel="noreferrer"><Headphones size={16}/> Butuh Bantuan?</a>
            <Link className="btn-primary text-xs" href="/daftar">Daftar Sekarang <ArrowRight size={15}/></Link>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="beranda">
          <div className="container hero-grid">
            <div>
              <span className="eyebrow">Pendaftaran pelanggan baru</span>
              <h1>Internet Stabil,<br/>Rumah <span>Lebih Produktif.</span></h1>
              <p>Pilih paket internet IndiHome yang sesuai untuk kebutuhan rumah, belajar, bekerja, dan menikmati hiburan bersama keluarga.</p>
              <div className="flex flex-wrap gap-3">
                <a className="btn-primary" href="#paket">Lihat Paket <ArrowRight size={17}/></a>
                <a className="btn-outline" href="#cara-daftar">Cara Daftar</a>
              </div>
              <div className="mt-7 flex items-center gap-3 text-xs text-slate-500">
                <span className="flex -space-x-2"><span className="h-8 w-8 rounded-full bg-rose-200 border-2 border-white"/><span className="h-8 w-8 rounded-full bg-orange-200 border-2 border-white"/><span className="h-8 w-8 rounded-full bg-slate-300 border-2 border-white"/></span>
                <span><b className="block text-slate-800">Proses pendaftaran praktis</b>Isi data dan lanjutkan konfirmasi melalui WhatsApp.</span>
              </div>
            </div>
            <div className="hero-art" role="img" aria-label="Rumah modern dengan koneksi Wi-Fi dan aksen cahaya merah" />
          </div>
        </section>

        <section className="section" id="paket">
          <div className="container">
            <div className="section-heading">
              <div><h2>Pilih paket internet</h2><p>Nikmati pilihan kecepatan untuk kebutuhan yang berbeda.</p></div>
              <span className="hidden md:inline-flex items-center gap-2 text-xs text-slate-500"><ShieldCheck size={16} className="text-brand"/> Pilih sesuai kebutuhan rumah</span>
            </div>
            <div className="package-grid">
              {packages.map((item) => (
                <article className={`package-card ${item.recommended ? "selected" : ""}`} key={item.id}>
                  {item.recommended && <span className="recommend">★ Rekomendasi</span>}
                  <h3><span className="text-brand">▮▮▮</span> {item.speed} Mbps</h3>
                  <div className="package-price">{formatRupiah(item.price)}<span> /bln</span></div>
                  <p>{item.description}</p>
                  <div className="package-devices"><Check size={14} className="inline text-brand"/> {item.devices}</div>
                  <Link href={`/daftar?paket=${item.id}`} className="package-select block text-center">Pilih Paket</Link>
                </article>
              ))}
            </div>
            <div className="steps-row" id="cara-daftar">
              <div className="info-step"><span className="step-icon"><Wifi size={20}/></span><div><b>1. Pilih Paket</b><small>Pilih kecepatan sesuai kebutuhan.</small></div></div>
              <div className="info-step"><span className="step-icon"><ClipboardList size={20}/></span><div><b>2. Isi Data</b><small>Lengkapi informasi dan lokasi rumah.</small></div></div>
              <div className="info-step"><span className="step-icon"><ArrowUpRight size={20}/></span><div><b>3. Konfirmasi</b><small>Periksa data lalu lanjutkan ke WhatsApp.</small></div></div>
            </div>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="container grid gap-8 md:grid-cols-3">
            <div><Zap className="mb-4 text-brand" size={28}/><h3 className="font-extrabold text-lg">Pilihan fleksibel</h3><p className="mt-2 text-sm leading-6 text-slate-500">Pilih paket berdasarkan kebutuhan perangkat dan aktivitas di rumah.</p></div>
            <div><ShieldCheck className="mb-4 text-brand" size={28}/><h3 className="font-extrabold text-lg">Data lebih terstruktur</h3><p className="mt-2 text-sm leading-6 text-slate-500">Informasi pendaftaran dicatat agar dapat ditindaklanjuti dengan lebih rapi.</p></div>
            <div><Headphones className="mb-4 text-brand" size={28}/><h3 className="font-extrabold text-lg">Konfirmasi mudah</h3><p className="mt-2 text-sm leading-6 text-slate-500">Setelah pendaftaran disimpan, lanjutkan komunikasi melalui WhatsApp.</p></div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="brand"><span className="brand-mark"><House size={22}/></span><span>Dims Internet<small>IndiHome</small></span></div>
          <p>© {new Date().getFullYear()} Dims Internet. Informasi paket mengikuti data yang dikonfigurasi pengelola.</p>
        </div>
      </footer>
    </>
  );
}
