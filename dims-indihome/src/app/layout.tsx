import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dims Internet | Pendaftaran IndiHome",
  description: "Pilih paket internet dan ajukan pendaftaran IndiHome dengan mudah melalui Dims Internet."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
