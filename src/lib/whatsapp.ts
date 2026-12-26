import { formatRupiah, type InternetPackage } from "@/lib/packages";

export type WhatsappPayload = {
  reference: string;
  pkg: InternetPackage;
  fullName: string;
  email: string;
  phonePrimary: string;
  phoneSecondary: string;
  latitude: string;
  longitude: string;
  locationSource: "gps" | "ip" | "manual";
  submittedAt: Date;
};

const SOURCE_LABEL: Record<WhatsappPayload["locationSource"], string> = {
  gps: "GPS perangkat",
  ip: "Perkiraan dari IP",
  manual: "Input manual"
};

export function buildMapsUrl(latitude: string, longitude: string): string {
  const lat = latitude.trim().replace(",", ".");
  const lng = longitude.trim().replace(",", ".");
  return `https://www.google.com/maps?q=${lat},${lng}`;
}

export function sourceLabel(source: WhatsappPayload["locationSource"]): string {
  return SOURCE_LABEL[source];
}

export function buildWhatsappMessage(payload: WhatsappPayload): string {
  const time = payload.submittedAt.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
  return [
    "*PENDAFTARAN INDIHOME BARU*",
    "",
    `Referensi: ${payload.reference}`,
    `Paket: ${payload.pkg.speed} Mbps - ${formatRupiah(payload.pkg.price)}/bln`,
    `Nama: ${payload.fullName}`,
    `Email: ${payload.email}`,
    `HP utama: ${payload.phonePrimary}`,
    `HP kedua: ${payload.phoneSecondary || "-"}`,
    `Lokasi: ${buildMapsUrl(payload.latitude, payload.longitude)}`,
    `Sumber lokasi: ${SOURCE_LABEL[payload.locationSource]}`,
    "Foto rumah: sudah diunggah",
    `Waktu: ${time}`,
    "",
    "Data pendaftaran sudah tersimpan di sistem. Mohon bantu tindak lanjut."
  ].join("\n");
}

export function buildWhatsappUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
