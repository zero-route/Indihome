import { z } from "zod";
import {
  normalizePhone,
  parseCoordinate,
  validateEmail,
  validateFullName,
  validatePrimaryPhone,
  validateSecondaryPhone
} from "./fields";

export const registrationSchema = z
  .object({
    packageId: z.string().min(1, "Paket belum dipilih."),
    fullName: z.string(),
    email: z.string(),
    phonePrimary: z.string(),
    phoneSecondary: z.string(),
    latitude: z.string(),
    longitude: z.string(),
    locationSource: z.enum(["gps", "ip", "manual"], {
      errorMap: () => ({ message: "Sumber lokasi tidak valid." })
    }),
    consent: z.literal("yes", {
      errorMap: () => ({ message: "Persetujuan wajib dicentang sebelum mengirim." })
    })
  })
  .superRefine((data, ctx) => {
    const checks: Array<[string, string | null]> = [
      ["fullName", validateFullName(data.fullName)],
      ["email", validateEmail(data.email)],
      ["phonePrimary", validatePrimaryPhone(data.phonePrimary)],
      ["phoneSecondary", validateSecondaryPhone(data.phoneSecondary, data.phonePrimary)]
    ];
    for (const [path, message] of checks) {
      if (message) ctx.addIssue({ code: z.ZodIssueCode.custom, path: [path], message });
    }
    if (parseCoordinate(data.latitude, "latitude") === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["latitude"], message: "Lokasi belum valid. Isi latitude dengan angka -90 sampai 90." });
    }
    if (parseCoordinate(data.longitude, "longitude") === null) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["longitude"], message: "Lokasi belum valid. Isi longitude dengan angka -180 sampai 180." });
    }
  })
  .transform((data) => ({
    packageId: data.packageId,
    fullName: data.fullName.trim().replace(/\s+/g, " "),
    email: data.email.trim().toLowerCase(),
    phonePrimary: normalizePhone(data.phonePrimary.trim()),
    phoneSecondary: normalizePhone(data.phoneSecondary.trim()),
    latitude: parseCoordinate(data.latitude, "latitude") as number,
    longitude: parseCoordinate(data.longitude, "longitude") as number,
    locationSource: data.locationSource,
    consent: data.consent
  }));

export type RegistrationInput = z.output<typeof registrationSchema>;
