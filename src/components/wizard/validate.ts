import {
  validateCoordinate,
  validateEmail,
  validateFullName,
  validatePrimaryPhone,
  validateSecondaryPhone
} from "@/lib/validations/fields";
import type { FieldErrors, FieldName, FormValues, Step } from "./types";

export const STEP_FIELDS: Record<Step, FieldName[]> = {
  1: ["fullName", "email", "phonePrimary", "phoneSecondary"],
  2: ["latitude", "longitude"],
  3: ["housePhoto"],
  4: ["consent"]
};

export function stepOfField(field: string): Step | null {
  for (const step of [1, 2, 3, 4] as Step[]) {
    if ((STEP_FIELDS[step] as string[]).includes(field)) return step;
  }
  return null;
}

export function validateStep(step: Step, values: FormValues, hasPhoto: boolean): FieldErrors {
  const errors: FieldErrors = {};
  const assign = (field: FieldName, message: string | null) => {
    if (message) errors[field] = message;
  };

  if (step === 1) {
    assign("fullName", validateFullName(values.fullName));
    assign("email", validateEmail(values.email));
    assign("phonePrimary", validatePrimaryPhone(values.phonePrimary));
    assign("phoneSecondary", validateSecondaryPhone(values.phoneSecondary, values.phonePrimary));
  }
  if (step === 2) {
    assign("latitude", validateCoordinate(values.latitude, "latitude"));
    assign("longitude", validateCoordinate(values.longitude, "longitude"));
  }
  if (step === 3 && !hasPhoto) {
    errors.housePhoto = "Foto rumah wajib diunggah.";
  }
  if (step === 4 && !values.consent) {
    errors.consent = "Centang persetujuan sebelum mengirim pendaftaran.";
  }
  return errors;
}

export function firstInvalidField(step: Step, errors: FieldErrors): FieldName | undefined {
  return STEP_FIELDS[step].find((field) => errors[field]);
}
