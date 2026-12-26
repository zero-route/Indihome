"use server";

import { randomBytes } from "crypto";
import { headers } from "next/headers";
import { PHOTO_MAX_BYTES, getWhatsappNumber } from "@/lib/config";
import { detectImageType } from "@/lib/image-type";
import { packages } from "@/lib/packages";
import { isRateLimited } from "@/lib/rate-limit";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { registrationSchema } from "@/lib/validations/registration";

export type RegistrationResult =
  | { ok: true; reference: string; whatsappNumber: string }
  | { ok: false; error: string; field?: string };

const BUCKET = "registration-photos";
const GENERIC_ERROR = "Pendaftaran belum dapat disimpan. Silakan coba lagi beberapa saat lagi.";
const IP_LIMIT = 5;
const IP_WINDOW_MS = 10 * 60 * 1000;
const EMAIL_LIMIT = 3;
const EMAIL_WINDOW_MS = 60 * 60 * 1000;

function readText(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function getClientKey(): Promise<string> {
  const store = await headers();
  const forwarded = store.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || store.get("x-real-ip") || "unknown";
}

function createReference(): string {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `DIM-${date}-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export async function submitRegistration(formData: FormData): Promise<RegistrationResult> {
  if (readText(formData, "website").length > 0) {
    return { ok: false, error: "Pendaftaran tidak dapat diproses." };
  }

  if (isRateLimited(`ip:${await getClientKey()}`, IP_LIMIT, IP_WINDOW_MS)) {
    return { ok: false, error: "Terlalu banyak percobaan. Silakan coba lagi dalam beberapa menit." };
  }

  const parsed = registrationSchema.safeParse({
    packageId: readText(formData, "packageId"),
    fullName: readText(formData, "fullName"),
    email: readText(formData, "email"),
    phonePrimary: readText(formData, "phonePrimary"),
    phoneSecondary: readText(formData, "phoneSecondary"),
    latitude: readText(formData, "latitude"),
    longitude: readText(formData, "longitude"),
    locationSource: readText(formData, "locationSource"),
    consent: readText(formData, "consent")
  });

  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return {
      ok: false,
      error: issue?.message ?? "Periksa kembali data pendaftaran.",
      field: issue ? String(issue.path[0] ?? "") || undefined : undefined
    };
  }

  const data = parsed.data;
  const selectedPackage = packages.find((item) => item.id === data.packageId);
  if (!selectedPackage) return { ok: false, error: "Paket yang dipilih tidak tersedia.", field: "packageId" };

  const file = formData.get("housePhoto");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Foto rumah wajib diunggah.", field: "housePhoto" };
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return { ok: false, error: "Ukuran foto terlalu besar. Pilih foto lain atau ambil ulang.", field: "housePhoto" };
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected) {
    return { ok: false, error: "Foto harus berformat JPG, PNG, atau WebP.", field: "housePhoto" };
  }

  let supabase;
  try {
    supabase = getSupabaseAdmin();
  } catch {
    console.error("registration_failed", "config");
    return { ok: false, error: GENERIC_ERROR };
  }

  const since = new Date(Date.now() - EMAIL_WINDOW_MS).toISOString();
  const { count, error: countError } = await supabase
    .from("customers")
    .select("id", { count: "exact", head: true })
    .eq("email", data.email)
    .gte("created_at", since);

  if (countError) {
    console.error("registration_failed", "email_check", countError.code);
    return { ok: false, error: GENERIC_ERROR };
  }
  if ((count ?? 0) >= EMAIL_LIMIT) {
    return { ok: false, error: "Email ini sudah beberapa kali dipakai mendaftar. Coba lagi nanti.", field: "email" };
  }

  const reference = createReference();
  const storagePath = `${reference}/house.${detected.extension}`;

  const { error: uploadError } = await supabase.storage
    .from(BUCKET)
    .upload(storagePath, bytes, { contentType: detected.mime, upsert: false });

  if (uploadError) {
    console.error("registration_failed", "upload", uploadError.message);
    return { ok: false, error: GENERIC_ERROR };
  }

  const { data: customer, error: customerError } = await supabase
    .from("customers")
    .insert({
      full_name: data.fullName,
      email: data.email,
      phone_primary: data.phonePrimary,
      phone_secondary: data.phoneSecondary || null
    })
    .select("id")
    .single();

  if (customerError || !customer) {
    console.error("registration_failed", "customer", customerError?.code);
    await supabase.storage.from(BUCKET).remove([storagePath]);
    return { ok: false, error: GENERIC_ERROR };
  }

  const { error: registrationError } = await supabase.from("registrations").insert({
    reference,
    customer_id: customer.id,
    package_id: selectedPackage.id,
    package_name: `${selectedPackage.speed} Mbps`,
    package_speed: selectedPackage.speed,
    package_price: selectedPackage.price,
    latitude: data.latitude,
    longitude: data.longitude,
    location_source: data.locationSource,
    photo_path: storagePath,
    consent_at: new Date().toISOString(),
    status: "submitted"
  });

  if (registrationError) {
    console.error("registration_failed", "registration", registrationError.code);
    await supabase.storage.from(BUCKET).remove([storagePath]);
    await supabase.from("customers").delete().eq("id", customer.id);
    return { ok: false, error: GENERIC_ERROR };
  }

  return { ok: true, reference, whatsappNumber: getWhatsappNumber() };
}
