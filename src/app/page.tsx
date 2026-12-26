import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Headphones,
  House,
  Wifi,
  Zap,
  ShieldCheck,
  ClipboardList,
  Menu,
  X
} from "lucide-react";
import { packages, formatRupiah } from "@/lib/packages";

export default function HomePage() {
  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">
              <House size={23} strokeWidth={2.8} />
            </span>
            <span>
              Internet Rumah
              <small>IndiHome</small>
            </span>
          </Link>

          <nav className="nav-links">
            <a href="#beranda">Beranda</a>
            <a href="#paket">Paket</a>
            <a href="#cara-daftar">Cara Daftar</a>
          </nav>

          <div className="header-actions">
            <a
              className="help-link"
              href="https://wa.me/6285122458298"
              target="_blank"
              rel="noreferrer"
            >
              <Headphones size={16} />
              Butuh Bantuan?
            </a>

            <Link className="btn-primary header-cta" href="/daftar">
              Daftar Sekarang <ArrowRight size={15} />
            </Link>

            <details className="mobile-menu">
              <summary aria-label="Buka menu navigasi">
                <Menu className="menu-open" size={23} />
                <X className="menu-close" size={23} />
              </summary>

              <div className="mobile-menu-panel">
                <a href="#beranda">Beranda</a>
                <a href="#paket">Paket Internet</a>
                <a href="#cara-daftar">Cara Daftar</a>
                <a
                  href="https://wa.me/6285122458298"
                  target="_blank"
                  rel="noreferrer"
                >
                  Butuh Bantuan?
                </a>
              </div>
            </details>
          </div>
        </div>
      </header>

      <main>
        <section className="hero" id="beranda">
          <div className="container hero-grid">
            <div className="hero-content">
              <span className="eyebrow">
                Pendaftaran pelanggan baru
              </span>

              <h1>
                Internet Stabil,
                <br />
                Rumah <span>Lebih Produktif.</span>
              </h1>

              <p>
                Pilih paket internet IndiHome yang sesuai untuk kebutuhan
                rumah, belajar, bekerja, dan menikmati hiburan bersama keluarga.
              </p>

              <div className="hero-actions">
                <a className="btn-primary" href="#paket">
                  Lihat Paket <ArrowRight size={17} />
                </a>

                <a className="btn-outline" href="#cara-daftar">
                  Cara Daftar
                </a>
              </div>

              <div className="hero-trust">
                <span className="trust-circles">
                  <span />
                  <span />
                  <span />
                </span>

                <span>
                  <b>Proses pendaftaran praktis</b>
                  Isi data dan lanjutkan konfirmasi melalui WhatsApp.
                </span>
              </div>
            </div>

            <div
              className="hero-art"
              role="img"
              aria-label="Rumah modern dengan koneksi Wi-Fi dan aksen cahaya merah"
            />
          </div>
        </section>

        <section className="section packages-section" id="paket">
          <div className="container">
            <div className="section-heading">
              <div>
                <h2>Pilih paket internet</h2>
                <p>
                  Nikmati pilihan kecepatan untuk kebutuhan yang berbeda.
                </p>
              </div>

              <span className="package-note">
                <ShieldCheck size={16} />
                Pilih sesuai kebutuhan rumah
              </span>
            </div>

            <div className="package-grid">
              {packages.map((item) => (
                <article
                  className={`package-card ${
                    item.recommended ? "recommended" : ""
                  }`}
                  key={item.id}
                >
                  {item.recommended && (
                    <span className="recommend">
                      ★ Rekomendasi
                    </span>
                  )}

                  <h3>
                    <span className="package-signal">▮▮▮</span>
                    {item.speed} Mbps
                  </h3>

                  <div className="package-price">
                    {formatRupiah(item.price)}
                    <span>/bln</span>
                  </div>

                  <p>{item.description}</p>

                  <div className="package-devices">
                    <Check size={14} />
                    {item.devices}
                  </div>

                  <Link
                    href={`/daftar?paket=${item.id}`}
                    className="package-select"
                  >
                    Pilih Paket <ArrowRight size={14} />
                  </Link>
                </article>
              ))}
            </div>

            <div className="steps-row" id="cara-daftar">
              <div className="info-step">
                <span className="step-icon">
                  <Wifi size={20} />
                </span>
                <div>
                  <b>1. Pilih Paket</b>
                  <small>Pilih kecepatan sesuai kebutuhan.</small>
                </div>
              </div>

              <div className="info-step">
                <span className="step-icon">
                  <ClipboardList size={20} />
                </span>
                <div>
                  <b>2. Isi Data</b>
                  <small>Lengkapi informasi dan lokasi rumah.</small>
                </div>
              </div>

              <div className="info-step">
                <span className="step-icon">
                  <ArrowUpRight size={20} />
                </span>
                <div>
                  <b>3. Konfirmasi</b>
                  <small>Periksa data lalu lanjutkan ke WhatsApp.</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="benefits-section">
          <div className="container benefits-grid">
            <div>
              <Zap className="benefit-icon" size={28} />
              <h3>Pilihan fleksibel</h3>
              <p>
                Pilih paket berdasarkan kebutuhan perangkat dan aktivitas
                di rumah.
              </p>
            </div>

            <div>
              <ShieldCheck className="benefit-icon" size={28} />
              <h3>Data lebih terstruktur</h3>
              <p>
                Informasi pendaftaran dicatat agar dapat ditindaklanjuti
                dengan lebih rapi.
              </p>
            </div>

            <div>
              <Headphones className="benefit-icon" size={28} />
              <h3>Konfirmasi mudah</h3>
              <p>
                Setelah pendaftaran disimpan, lanjutkan komunikasi melalui
                WhatsApp.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="brand">
            <span className="brand-mark">
              <House size={22} />
            </span>
            <span>
              Dims Internet
              <small>IndiHome</small>
            </span>
          </div>

          <p>
            © {new Date().getFullYear()} Dims Internet. Informasi paket
            mengikuti data yang dikonfigurasi pengelola.
          </p>
        </div>
      </footer>
    </>
  );
}
