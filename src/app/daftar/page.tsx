import { Suspense } from "react";
import type { Metadata } from "next";
import RegistrationWizard from "@/components/registration-wizard";
import SiteHeader from "@/components/site-header";
import { getWhatsappNumber } from "@/lib/config";

export const metadata: Metadata = {
  title: "Daftar | Indihome Internet",
  description: "Isi data, lokasi, dan foto rumah untuk mengajukan pendaftaran IndiHome."
};

export default function RegisterPage() {
  return (
    <>
      <SiteHeader variant="register" whatsappNumber={getWhatsappNumber()} />
      <main className="section">
        <div className="container">
          <div className="mb-7 text-center">
            <span className="eyebrow">Pendaftaran pelanggan baru</span>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">Mulai pendaftaran internet</h1>
            <p className="mt-2 text-sm text-slate-500">Lengkapi data berikut. Prosesnya hanya empat langkah.</p>
          </div>
          <Suspense fallback={<div className="form-panel text-sm text-slate-500">Memuat formulir pendaftaran...</div>}>
            <RegistrationWizard />
          </Suspense>
        </div>
      </main>
    </>
  );
}
