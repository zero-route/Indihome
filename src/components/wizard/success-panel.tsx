"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, MessageCircle } from "lucide-react";
import { buildWhatsappUrl } from "@/lib/whatsapp";
import type { SuccessState } from "./types";

export function SuccessPanel({ reference, whatsappNumber, message }: SuccessState) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [copyState, setCopyState] = useState<"idle" | "done" | "failed">("idle");

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  async function copyMessage() {
    try {
      await navigator.clipboard.writeText(message);
      setCopyState("done");
    } catch {
      setCopyState("failed");
    }
  }

  return (
    <div className="mx-auto max-w-2xl success-box text-center">
      <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700">
        <Check size={32} aria-hidden="true" />
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="text-2xl font-black outline-none">
        Pendaftaran tersimpan
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Data Anda sudah kami terima. Catat nomor referensi ini untuk keperluan tindak lanjut.
      </p>

      <div className="my-5 rounded-xl border border-green-200 bg-white p-4">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Nomor referensi</span>
        <strong className="mt-1 block break-all text-2xl text-green-700">{reference}</strong>
      </div>

      <p className="notice mb-5 text-left">
        WhatsApp siap dibuka. Periksa pesan dan tekan Kirim di WhatsApp untuk menyelesaikan pengiriman. Membuka WhatsApp belum berarti pesan sudah terkirim.
      </p>

      <a className="btn-primary w-full" href={buildWhatsappUrl(whatsappNumber, message)} target="_blank" rel="noopener noreferrer">
        <MessageCircle size={17} aria-hidden="true" /> Buka WhatsApp
      </a>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <button type="button" className="btn-outline" onClick={copyMessage}>
          <Copy size={15} aria-hidden="true" /> Salin pesan
        </button>
        <span className="text-xs font-bold text-slate-500" role="status" aria-live="polite">
          {copyState === "done" ? "Pesan tersalin." : copyState === "failed" ? "Tidak bisa menyalin otomatis. Salin dari kotak di bawah." : ""}
        </span>
      </div>

      <details className="mt-4 text-left">
        <summary className="cursor-pointer text-sm font-bold text-slate-600">Lihat isi pesan</summary>
        <textarea className="message-preview" readOnly value={message} rows={12} aria-label="Isi pesan WhatsApp" />
      </details>

      <Link href="/" className="mt-5 inline-block text-sm font-bold text-slate-500 hover:text-brand">
        Kembali ke beranda
      </Link>
    </div>
  );
}
