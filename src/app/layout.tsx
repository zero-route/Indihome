import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-sans"
});

export const metadata: Metadata = {
  title: "Pendaftaran IndiHome",
  description: "Pilih paket internet dan ajukan pendaftaran IndiHome dengan mudah melalui Dims Internet."
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#d90024"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={sans.variable}>
      <body>{children}</body>
    </html>
  );
}
