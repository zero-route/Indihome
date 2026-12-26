export const PHONE_REGEX = /^(\+62|62|0)8\d{8,11}$/;
export const NAME_REGEX = /^\p{L}[\p{L}\s.'-]*$/u;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type CoordinateKind = "latitude" | "longitude";

export function normalizePhone(value: string): string {
  return value.replace(/[\s-]/g, "");
}

export function validateFullName(value: string): string | null {
  const text = value.trim();
  if (text.length < 3) return "Nama lengkap minimal 3 karakter.";
  if (text.length > 120) return "Nama lengkap maksimal 120 karakter.";
  if (!NAME_REGEX.test(text)) return "Nama hanya boleh berisi huruf, spasi, titik, apostrof, dan tanda hubung.";
  return null;
}

export function validateEmail(value: string): string | null {
  const text = value.trim();
  if (!text) return "Email wajib diisi.";
  if (text.length > 160 || !EMAIL_REGEX.test(text)) return "Format email belum valid, contoh: nama@email.com.";
  return null;
}

export function validatePrimaryPhone(value: string): string | null {
  const text = normalizePhone(value.trim());
  if (!text) return "Nomor HP wajib diisi.";
  if (!PHONE_REGEX.test(text)) return "Gunakan nomor HP Indonesia, contoh: 081234567890.";
  return null;
}

export function validateSecondaryPhone(value: string, primary: string): string | null {
  const text = normalizePhone(value.trim());
  if (!text) return null;
  if (!PHONE_REGEX.test(text)) return "Gunakan nomor HP Indonesia, contoh: 081234567890.";
  if (text === normalizePhone(primary.trim())) return "Nomor cadangan harus berbeda dari nomor utama.";
  return null;
}

export function parseCoordinate(value: unknown, kind: CoordinateKind): number | null {
  let parsed: number;
  if (typeof value === "number") {
    parsed = value;
  } else if (typeof value === "string") {
    const text = value.trim().replace(",", ".");
    if (!/^-?\d+(\.\d+)?$/.test(text)) return null;
    parsed = Number(text);
  } else {
    return null;
  }
  if (!Number.isFinite(parsed)) return null;
  const limit = kind === "latitude" ? 90 : 180;
  if (parsed < -limit || parsed > limit) return null;
  return parsed;
}

export function validateCoordinate(value: string, kind: CoordinateKind): string | null {
  const label = kind === "latitude" ? "Latitude" : "Longitude";
  const limit = kind === "latitude" ? 90 : 180;
  if (!value.trim()) return `${label} wajib diisi.`;
  if (parseCoordinate(value, kind) === null) return `${label} harus berupa angka antara -${limit} dan ${limit}.`;
  return null;
}
