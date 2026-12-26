"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Headphones, House, Menu, X } from "lucide-react";

type SiteHeaderProps = {
  variant: "home" | "register";
  whatsappNumber: string;
};

const NAV_LINKS = [
  { href: "/#beranda", label: "Beranda" },
  { href: "/#paket", label: "Paket" },
  { href: "/#cara-daftar", label: "Cara Daftar" }
];

function Brand() {
  return (
    <Link href="/" className="brand">
      <span className="brand-mark">
        <House size={23} strokeWidth={2.8} aria-hidden="true" />
      </span>
      <span>
        Dims Internet<small>IndiHome</small>
      </span>
    </Link>
  );
}

export default function SiteHeader({ variant, whatsappNumber }: SiteHeaderProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    drawerRef.current?.querySelector<HTMLElement>("a, button")?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onResize = () => {
      if (window.innerWidth > 760) setOpen(false);
    };

    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function close() {
    setOpen(false);
  }

  if (variant === "register") {
    return (
      <header className="site-header">
        <div className="container nav-inner">
          <Brand />
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-brand">
            <ArrowLeft size={15} aria-hidden="true" /> Kembali ke Beranda
          </Link>
        </div>
      </header>
    );
  }

  const helpHref = `https://wa.me/${whatsappNumber}`;

  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Brand />
        <nav className="nav-links" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="nav-actions">
          <a className="hidden items-center gap-2 text-xs font-bold text-slate-700 lg:flex" href={helpHref} target="_blank" rel="noopener noreferrer">
            <Headphones size={16} aria-hidden="true" /> Butuh Bantuan?
          </a>
          <Link className="btn-primary nav-cta text-xs" href="/daftar">
            Daftar Sekarang <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className="nav-toggle"
            aria-label="Buka menu"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen(true)}
          >
            <Menu size={22} aria-hidden="true" />
          </button>
        </div>
      </div>

      {open ? (
        <>
          <button type="button" className="nav-backdrop" aria-label="Tutup menu" tabIndex={-1} onClick={close} />
          <div ref={drawerRef} id="mobile-menu" className="nav-drawer" role="dialog" aria-modal="true" aria-label="Menu navigasi">
            <div className="nav-drawer__head">
              <span>Menu</span>
              <button type="button" className="nav-toggle" style={{ display: "inline-flex" }} aria-label="Tutup menu" onClick={() => { close(); toggleRef.current?.focus(); }}>
                <X size={22} aria-hidden="true" />
              </button>
            </div>
            {NAV_LINKS.map((item) => (
              <Link key={item.href} href={item.href} className="nav-drawer__link" onClick={close}>
                {item.label}
              </Link>
            ))}
            <Link className="btn-primary" href="/daftar" onClick={close}>
              Daftar Sekarang <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <a className="btn-outline" href={helpHref} target="_blank" rel="noopener noreferrer" onClick={close}>
              <Headphones size={16} aria-hidden="true" /> Butuh Bantuan?
            </a>
          </div>
        </>
      ) : null}
    </header>
  );
}
