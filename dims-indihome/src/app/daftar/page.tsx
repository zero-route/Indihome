import RegistrationWizard from "@/components/registration-wizard";
import Link from "next/link";
import { Suspense } from "react";
import { House } from "lucide-react";

export default function RegisterPage() {
  return (
    <>
      <header className="site-header">
        <div className="container nav-inner">
          <Link href="/" className="brand"><span className="brand-mark"><House size={22}/></span><span>Dims Internet<small>IndiHome</small></span></Link>
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-brand">← Kembali ke Beranda</Link>
        </div>
      </header>
      <main className="section">
        <div className="container">
          <div className="mb-7 text-center">
            <span className="eyebrow">Pendaftaran pelanggan baru</span>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Mulai pendaftaran internet</h1>
            <p className="mt-2 text-sm text-slate-500">Lengkapi data berikut. Proses hanya membutuhkan beberapa langkah.</p>
          </div>
          <Suspense fallback={<div className="form-panel text-sm text-slate-500">Memuat formulir pendaftaran...</div>}><RegistrationWizard/></Suspense>
        </div>
      </main>
    </>
  );
}
