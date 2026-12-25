"use server";

import { randomBytes } from "crypto";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { packages } from "@/lib/packages";
import { registrationSchema } from "@/lib/validations/registration";

export type RegistrationResult =
  | {
      ok: true;
      reference: string;
      whatsappNumber: string;
    }
  | {
      ok: false;
      error: string;
    };

const STORAGE_BUCKET = "registration-photos";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

function getFileExtension(type: string): string {
  switch (type) {
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}

async function removeUploadedFile(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  path: string
) {
  try {
    await supabase.storage
      .from(STORAGE_BUCKET)
      .remove([path]);
  } catch (error) {
    console.error("Failed to remove uploaded file:", error);
  }
}

export async function submitRegistration(
  formData: FormData
): Promise<RegistrationResult> {
  const raw = {
    packageId: String(formData.get("packageId") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    email: String(formData.get("email") ?? ""),
    phonePrimary: String(formData.get("phonePrimary") ?? ""),
    phoneSecondary: String(formData.get("phoneSecondary") ?? ""),
    latitude: formData.get("latitude"),
    longitude: formData.get("longitude"),
    locationSource: String(
      formData.get("locationSource") ?? "manual"
    ),
    consent: String(formData.get("consent") ?? ""),
  };

  const parsed = registrationSchema.safeParse(raw);

  if (!parsed.success) {
    return {
      ok: false,
      error:
        parsed.error.issues[0]?.message ??
        "Periksa kembali data pendaftaran.",
    };
  }

  const selectedPackage = packages.find(
    (item) => item.id === parsed.data.packageId
  );

  if (!selectedPackage) {
    return {
      ok: false,
      error: "Paket internet yang dipilih tidak tersedia.",
    };
  }

  const file = formData.get("housePhoto");

  if (!(file instanceof File) || file.size === 0) {
    return {
      ok: false,
      error: "Foto rumah wajib diunggah.",
    };
  }

  if (!ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      ok: false,
      error: "Format foto harus JPG, PNG, atau WebP.",
    };
  }

  if (file.size > MAX_FILE_SIZE) {
    return {
      ok: false,
      error: "Ukuran foto maksimal 5 MB.",
    };
  }

  let uploadedPath: string | null = null;
  let customerId: string | null = null;

  try {
    const supabase = await createSupabaseServerClient();

    const date = new Date()
      .toISOString()
      .slice(0, 10)
      .replaceAll("-", "");

    const reference = `DIM-${date}-${randomBytes(3)
      .toString("hex")
      .toUpperCase()}`;

    const extension = getFileExtension(file.type);
    uploadedPath = `${reference}/house.${extension}`;

    // Upload foto rumah ke Supabase Storage.
    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(uploadedPath, file, {
        contentType: file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      throw new Error(
        `Upload foto gagal: ${uploadError.message}`
      );
    }

    // Simpan data pelanggan.
    const { data: customer, error: customerError } =
      await supabase
        .from("customers")
        .insert({
          full_name: parsed.data.fullName,
          email: parsed.data.email,
          phone_primary: parsed.data.phonePrimary,
          phone_secondary:
            parsed.data.phoneSecondary || null,
        })
        .select("id")
        .single();

    if (customerError || !customer) {
      throw new Error(
        customerError?.message ??
          "Data pelanggan gagal disimpan."
      );
    }

    customerId = customer.id;

    // Simpan data pendaftaran.
    const { error: registrationError } = await supabase
      .from("registrations")
      .insert({
        reference,
        customer_id: customerId,
        package_id: selectedPackage.id,
        package_name: `${selectedPackage.speed} Mbps`,
        package_speed: selectedPackage.speed,
        package_price: selectedPackage.price,
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
        location_source: parsed.data.locationSource,
        photo_path: uploadedPath,
        status: "submitted",
      });

    if (registrationError) {
      throw new Error(
        registrationError.message
      );
    }

    return {
      ok: true,
      reference,
      whatsappNumber:
        process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ||
        "6285122458298",
    };
  } catch (error) {
    console.error(
      "Registration submission failed:",
      error
    );

    // Bersihkan foto jika penyimpanan database gagal.
    if (uploadedPath) {
      try {
        const supabase =
          await createSupabaseServerClient();

        await removeUploadedFile(
          supabase,
          uploadedPath
        );
      } catch (cleanupError) {
        console.error(
          "Storage cleanup failed:",
          cleanupError
        );
      }
    }

    // Bersihkan data pelanggan jika sudah terbuat.
    if (customerId) {
      try {
        const supabase =
          await createSupabaseServerClient();

        await supabase
          .from("customers")
          .delete()
          .eq("id", customerId);
      } catch (cleanupError) {
        console.error(
          "Customer cleanup failed:",
          cleanupError
        );
      }
    }

    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Pendaftaran gagal diproses. Silakan coba kembali.",
    };
  }
}
