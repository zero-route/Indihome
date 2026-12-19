"use server";

import { randomBytes } from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { packages } from "@/lib/packages";
import { registrationSchema } from "@/lib/validations/registration";

export type RegistrationResult =
  | { ok: true; reference: string; whatsappNumber: string }
  | { ok: false; error: string };

export async function submitRegistration(formData: FormData): Promise<RegistrationResult> {
  const raw = {
    packageId: String(formData.get("packageId") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phonePrimary: String(formData.get("phonePrimary") ?? ""),
    phoneSecondary: String(formData.get("phoneSecondary") ?? ""),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    locationSource: String(formData.get("locationSource") ?? "manual"),
    consent: String(formData.get("consent") ?? "")
  };

  const parsed = registrationSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Periksa kembali data pendaftaran." };
  }

  const selectedPackage = packages.find((item) => item.id === parsed.data.packageId);
  if (!selectedPackage) return { ok: false, error: "Paket yang dipilih tidak tersedia." };

  const file = formData.get("housePhoto");
  if (!(file instanceof File) || file.size === 0) {
    return { ok: false, error: "Foto rumah wajib diunggah." };
  }
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    return { ok: false, error: "Foto harus berformat JPG, PNG, atau WebP." };
  }
  if (file.size > 5 * 1024 * 1024) {
    return { ok: false, error: "Ukuran foto maksimal 5 MB." };
  }

  try {
    const supabase = await createSupabaseServerClient();
    const reference = `DIM-${new Date().toISOString().slice(0, 10).replaceAll("-", "")}-${randomBytes(3).toString("hex").toUpperCase()}`;
    const extension = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const storagePath = `${reference}/house.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("registration-photos")
      .upload(storagePath, file, { contentType: file.type, upsert: false });

    if (uploadError) throw new Error(`Upload foto gagal: ${uploadError.message}`);

    const { data: customer, error: customerError } = await supabase
      .from("customers")
      .insert({
        full_name: parsed.data.fullName,
        email: parsed.data.email,
        phone_primary: parsed.data.phonePrimary,
        phone_secondary: parsed.data.phoneSecondary || null
      })
      .select("id")
      .single();

    if (customerError) {
      await supabase.storage.from("registration-photos").remove([storagePath]);
      throw new Error(customerError.message);
    }

    const { error: registrationError } = await supabase
      .from("registrations")
      .insert({
        reference,
        customer_id: customer.id,
        package_id: selectedPackage.id,
        package_name: `${selectedPackage.speed} Mbps`,
        package_speed: selectedPackage.speed,
        package_price: selectedPackage.price,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        location_source: parsed.data.locationSource,
        photo_path: storagePath,
        status: "submitted"
      });

    if (registrationError) {
      await supabase.storage.from("registration-photos").remove([storagePath]);
      await supabase.from("customers").delete().eq("id", customer.id);
      throw new Error(registrationError.message);
    }

    return { ok: true, reference, whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285122458298" };
  } catch (error) {
    console.error("Registration submission failed:", error);
    return {
      ok: false,
      error: error instanceof Error ? error.message : "Pendaftaran belum dapat disimpan. Silakan coba lagi."
    };
  }
}
