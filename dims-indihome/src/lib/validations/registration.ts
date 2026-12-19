import { z } from "zod";

const phoneRegex = /^[+0-9][0-9\s-]{7,17}$/;

export const registrationSchema = z.object({
  packageId: z.string().min(1),
  fullName: z.string().trim().min(3, "Nama minimal 3 karakter").max(120),
  email: z.string().trim().email("Format email tidak valid").max(160),
  phonePrimary: z.string().trim().regex(phoneRegex, "Nomor HP tidak valid"),
  phoneSecondary: z.string().trim().optional().default(""),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  locationSource: z.enum(["gps", "ip", "manual"]),
  consent: z.literal("yes")
});

export type RegistrationInput = z.infer<typeof registrationSchema>;
