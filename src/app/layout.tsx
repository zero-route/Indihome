import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Internet | Pendaftaran IndiHome",
  description: "Pilih paket internet dan ajukan pendaftaran Indihome. "
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
