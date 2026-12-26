export type Step = 1 | 2 | 3 | 4;

export type LocationSource = "gps" | "ip" | "manual";

export type FieldName =
  | "fullName"
  | "email"
  | "phonePrimary"
  | "phoneSecondary"
  | "latitude"
  | "longitude"
  | "housePhoto"
  | "consent";

export type FieldErrors = Partial<Record<FieldName, string>>;

export type FormValues = {
  fullName: string;
  email: string;
  phonePrimary: string;
  phoneSecondary: string;
  latitude: string;
  longitude: string;
  locationSource: LocationSource;
  consent: boolean;
};

export type SuccessState = {
  reference: string;
  whatsappNumber: string;
  message: string;
};

export const INITIAL_VALUES: FormValues = {
  fullName: "",
  email: "",
  phonePrimary: "",
  phoneSecondary: "",
  latitude: "",
  longitude: "",
  locationSource: "manual",
  consent: false
};

export const STEP_INFO: ReadonlyArray<{ label: string; title: string; description: string }> = [
  { label: "Data Diri", title: "Data diri pelanggan", description: "Isi data sesuai identitas agar tim kami mudah menghubungi Anda." },
  { label: "Lokasi", title: "Lokasi pemasangan", description: "Gunakan GPS untuk hasil paling presisi, atau isi koordinat secara manual." },
  { label: "Foto Rumah", title: "Foto rumah", description: "Unggah foto bagian depan rumah agar lokasi lebih mudah dikenali." },
  { label: "Review", title: "Periksa pendaftaran", description: "Pastikan semua data sudah benar sebelum dikirim." }
];
