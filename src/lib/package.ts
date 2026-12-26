export type InternetPackage = {
  id: string;
  speed: number;
  price: number;
  devices: string;
  description: string;
  recommended?: boolean;
};

export const packages: InternetPackage[] = [
  { id: "20-mbps", speed: 20, price: 216000, devices: "3–5 perangkat", description: "Untuk kebutuhan internet harian" },
  { id: "50-mbps", speed: 50, price: 271000, devices: "5–10 perangkat", description: "Untuk aktivitas keluarga" },
  { id: "75-mbps", speed: 75, price: 305000, devices: "7–12 perangkat", description: "Untuk rumah dengan banyak perangkat", recommended: true },
  { id: "150-mbps", speed: 150, price: 422000, devices: "12–15 perangkat", description: "Untuk kebutuhan keluarga besar" },
  { id: "200-mbps", speed: 200, price: 577000, devices: "15–20 perangkat", description: "Pilihan kecepatan tertinggi" }
];

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(value);
}
