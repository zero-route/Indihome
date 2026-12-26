import type { ReactNode } from "react";
import { AlertCircle, Pencil } from "lucide-react";
import { formatRupiah, type InternetPackage } from "@/lib/packages";
import { buildMapsUrl, sourceLabel } from "@/lib/whatsapp";
import type { FieldErrors, FormValues, Step } from "./types";

type ReviewStepProps = {
  values: FormValues;
  pkg: InternetPackage;
  previewUrl: string;
  errors: FieldErrors;
  onEdit: (step: Step) => void;
  onConsent: (checked: boolean) => void;
};

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="review-row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function Group({ title, step, onEdit, children }: { title: string; step?: Step; onEdit: (step: Step) => void; children: ReactNode }) {
  return (
    <section className="review-group">
      <div className="review-group__head">
        <h4>{title}</h4>
        {step ? (
          <button type="button" className="review-edit" onClick={() => onEdit(step)} aria-label={`Ubah ${title}`}>
            <Pencil size={13} aria-hidden="true" /> Ubah
          </button>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function ReviewStep({ values, pkg, previewUrl, errors, onEdit, onConsent }: ReviewStepProps) {
  return (
    <div className="space-y-4">
      <Group title="Paket" onEdit={onEdit}>
        <dl>
          <Row label="Kecepatan">{pkg.speed} Mbps</Row>
          <Row label="Harga">{formatRupiah(pkg.price)}/bln</Row>
        </dl>
      </Group>

      <Group title="Data diri" step={1} onEdit={onEdit}>
        <dl>
          <Row label="Nama">{values.fullName.trim()}</Row>
          <Row label="Email">{values.email.trim()}</Row>
          <Row label="HP utama">{values.phonePrimary.trim()}</Row>
          <Row label="HP kedua">{values.phoneSecondary.trim() || "-"}</Row>
        </dl>
      </Group>

      <Group title="Lokasi" step={2} onEdit={onEdit}>
        <dl>
          <Row label="Koordinat">
            {values.latitude.trim()}, {values.longitude.trim()}
          </Row>
          <Row label="Sumber">{sourceLabel(values.locationSource)}</Row>
          <Row label="Peta">
            <a className="font-bold text-brand" target="_blank" rel="noopener noreferrer" href={buildMapsUrl(values.latitude, values.longitude)}>
              Buka di Google Maps
            </a>
          </Row>
        </dl>
      </Group>

      <Group title="Foto rumah" step={3} onEdit={onEdit}>
        {previewUrl ? <img className="review-photo" src={previewUrl} alt="Foto rumah yang akan dikirim" /> : null}
      </Group>

      <div className={`consent${errors.consent ? " has-error" : ""}`}>
        <label className="consent__label">
          <input
            type="checkbox"
            name="consent"
            checked={values.consent}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
            onChange={(event) => onConsent(event.target.checked)}
          />
          <span>
            Saya menyatakan data di atas benar. Saya mengizinkan nama, kontak, koordinat lokasi, dan foto rumah saya disimpan untuk memproses pendaftaran, serta bersedia dihubungi untuk tindak lanjut.
          </span>
        </label>
        {errors.consent ? (
          <p id="consent-error" className="field-error" role="alert">
            <AlertCircle size={14} aria-hidden="true" />
            <span>{errors.consent}</span>
          </p>
        ) : null}
      </div>
    </div>
  );
}
