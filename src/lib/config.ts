const DEFAULT_WHATSAPP_NUMBER = "6285122458298";

export const PHOTO_MAX_BYTES = 3.5 * 1024 * 1024;
export const PHOTO_INPUT_MAX_BYTES = 10 * 1024 * 1024;

export function getWhatsappNumber(): string {
  const digits = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "");
  return /^62\d{8,13}$/.test(digits) ? digits : DEFAULT_WHATSAPP_NUMBER;
}
