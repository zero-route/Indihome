import { ArrowRight, Globe2, LoaderCircle, MapPin } from "lucide-react";
import { buildMapsUrl } from "@/lib/whatsapp";
import { parseCoordinate } from "@/lib/validations/fields";
import { Field } from "./field";
import type { LocationStatus } from "./use-location";
import type { FieldErrors, FormValues } from "./types";

type LocationStepProps = {
  values: FormValues;
  errors: FieldErrors;
  status: LocationStatus;
  busyKind: "gps" | "ip" | null;
  onChange: (field: "latitude" | "longitude", value: string) => void;
  onGps: () => void;
  onIp: () => void;
};

export function LocationStep({ values, errors, status, busyKind, onChange, onGps, onIp }: LocationStepProps) {
  const hasValidCoordinates =
    parseCoordinate(values.latitude, "latitude") !== null && parseCoordinate(values.longitude, "longitude") !== null;

  return (
    <div className="space-y-5">
      <div className="location-actions">
        <button type="button" onClick={onGps} disabled={busyKind !== null}>
          {busyKind === "gps" ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <MapPin size={15} aria-hidden="true" />}
          {busyKind === "gps" ? "Mencari lokasi..." : "Gunakan GPS"}
        </button>
        <button type="button" onClick={onIp} disabled={busyKind !== null}>
          {busyKind === "ip" ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <Globe2 size={15} aria-hidden="true" />}
          {busyKind === "ip" ? "Mendeteksi..." : "Deteksi Lokasi IP"}
        </button>
      </div>

      <div className="location-status" data-state={status.state} role="status" aria-live="polite">
        {status.state === "idle" ? null : status.message}
      </div>

      <div className="form-grid">
        <Field label="Latitude" required error={errors.latitude} hint="Contoh: -5.147700">
          {(control) => (
            <input
              {...control}
              name="latitude"
              inputMode="decimal"
              autoComplete="off"
              value={values.latitude}
              onChange={(event) => onChange("latitude", event.target.value)}
              placeholder="-5.147700"
            />
          )}
        </Field>
        <Field label="Longitude" required error={errors.longitude} hint="Contoh: 119.432700">
          {(control) => (
            <input
              {...control}
              name="longitude"
              inputMode="decimal"
              autoComplete="off"
              value={values.longitude}
              onChange={(event) => onChange("longitude", event.target.value)}
              placeholder="119.432700"
            />
          )}
        </Field>
      </div>

      <p className="field-hint">
        Latitude berkisar -90 sampai 90, longitude -180 sampai 180. Pastikan titik berada di rumah yang akan dipasang.
      </p>

      {hasValidCoordinates ? (
        <a
          className="inline-flex items-center gap-2 text-sm font-bold text-brand"
          target="_blank"
          rel="noopener noreferrer"
          href={buildMapsUrl(values.latitude, values.longitude)}
        >
          Periksa di Google Maps <ArrowRight size={14} aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}
