"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, LoaderCircle, Send } from "lucide-react";
import { submitRegistration } from "@/app/actions/register";
import { getWhatsappNumber } from "@/lib/config";
import { formatRupiah, packages } from "@/lib/packages";
import { parseCoordinate } from "@/lib/validations/fields";
import { buildWhatsappMessage } from "@/lib/whatsapp";
import { Field } from "./wizard/field";
import { LocationStep } from "./wizard/location-step";
import { PhotoStep } from "./wizard/photo-step";
import { ReviewStep } from "./wizard/review-step";
import { SuccessPanel } from "./wizard/success-panel";
import {
  INITIAL_VALUES,
  STEP_INFO,
  type FieldErrors,
  type FieldName,
  type FormValues,
  type Step,
  type SuccessState
} from "./wizard/types";
import { useLocationDetect, type DetectedLocation } from "./wizard/use-location";
import { usePhoto } from "./wizard/use-photo";
import { firstInvalidField, stepOfField, validateStep } from "./wizard/validate";

const DEFAULT_PACKAGE = "75-mbps";
const ALL_STEPS: Step[] = [1, 2, 3, 4];

export default function RegistrationWizard() {
  const params = useSearchParams();
  const requested = params.get("paket");
  const [packageId, setPackageId] = useState(
    packages.some((item) => item.id === requested) ? (requested as string) : DEFAULT_PACKAGE
  );
  const [step, setStep] = useState<Step>(1);
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState<SuccessState | null>(null);

  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const pendingFocus = useRef<FieldName | null>(null);
  const firstRender = useRef(true);
  const reduceMotion = useReducedMotion();
  const photoState = usePhoto();

  const selected = useMemo(() => packages.find((item) => item.id === packageId) ?? packages[0], [packageId]);

  const handleDetected = useCallback((result: DetectedLocation) => {
    setValues((current) => ({
      ...current,
      latitude: result.latitude,
      longitude: result.longitude,
      locationSource: result.source
    }));
    setErrors((current) => ({ ...current, latitude: undefined, longitude: undefined }));
  }, []);

  const location = useLocationDetect(handleDetected);

  const focusField = useCallback((name: FieldName) => {
    formRef.current?.querySelector<HTMLElement>(`[name="${name}"]`)?.focus();
  }, []);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    const target = pendingFocus.current;
    pendingFocus.current = null;
    if (target) {
      focusField(target);
    } else {
      headingRef.current?.focus();
    }
  }, [step, focusField]);

  function update<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => (current[field as FieldName] ? { ...current, [field]: undefined } : current));
    setFormError("");
  }

  function updateCoordinate(field: "latitude" | "longitude", value: string) {
    location.cancel();
    setValues((current) => ({ ...current, [field]: value, locationSource: "manual" }));
    setErrors((current) => (current[field] ? { ...current, [field]: undefined } : current));
  }

  function goToStep(target: Step, focus?: FieldName) {
    pendingFocus.current = focus ?? null;
    if (target === step) {
      if (focus) focusField(focus);
      pendingFocus.current = null;
      return;
    }
    setStep(target);
  }

  function next() {
    const stepErrors = validateStep(step, values, Boolean(photoState.photo));
    const invalid = firstInvalidField(step, stepErrors);
    if (invalid) {
      setErrors((current) => ({ ...current, ...stepErrors }));
      focusField(invalid);
      return;
    }
    setFormError("");
    goToStep(Math.min(4, step + 1) as Step);
  }

  function back() {
    setFormError("");
    goToStep(Math.max(1, step - 1) as Step);
  }

  async function submit() {
    for (const target of ALL_STEPS) {
      const stepErrors = validateStep(target, values, Boolean(photoState.photo));
      const invalid = firstInvalidField(target, stepErrors);
      if (invalid) {
        setErrors(stepErrors);
        goToStep(target, invalid);
        return;
      }
    }
    if (!photoState.photo) return;

    setBusy(true);
    setFormError("");
    setErrors({});

    try {
      const honeypot = formRef.current?.elements.namedItem("website");
      const formData = new FormData();
      formData.set("packageId", selected.id);
      formData.set("fullName", values.fullName);
      formData.set("email", values.email);
      formData.set("phonePrimary", values.phonePrimary);
      formData.set("phoneSecondary", values.phoneSecondary);
      formData.set("latitude", values.latitude);
      formData.set("longitude", values.longitude);
      formData.set("locationSource", values.locationSource);
      formData.set("consent", "yes");
      formData.set("website", honeypot instanceof HTMLInputElement ? honeypot.value : "");
      formData.set("housePhoto", photoState.photo);

      const result = await submitRegistration(formData);

      if (!result.ok) {
        const field = result.field as FieldName | undefined;
        const fieldStep = field ? stepOfField(field) : null;
        if (field && fieldStep) {
          const serverErrors: FieldErrors = {};
          serverErrors[field] = result.error;
          setErrors(serverErrors);
          goToStep(fieldStep, field);
        } else {
          setFormError(result.error);
        }
        return;
      }

      const latitude = parseCoordinate(values.latitude, "latitude");
      const longitude = parseCoordinate(values.longitude, "longitude");
      const message = buildWhatsappMessage({
        reference: result.reference,
        pkg: selected,
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phonePrimary: values.phonePrimary.trim(),
        phoneSecondary: values.phoneSecondary.trim(),
        latitude: latitude === null ? values.latitude : String(latitude),
        longitude: longitude === null ? values.longitude : String(longitude),
        locationSource: values.locationSource,
        submittedAt: new Date()
      });

      setSuccess({
        reference: result.reference,
        whatsappNumber: result.whatsappNumber || getWhatsappNumber(),
        message
      });
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    } catch {
      setFormError("Koneksi terputus atau server sedang sibuk. Data Anda masih ada di formulir, silakan coba kirim lagi.");
    } finally {
      setBusy(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (step < 4) next();
    else void submit();
  }

  if (success) return <SuccessPanel {...success} />;

  const info = STEP_INFO[step - 1];

  return (
    <div className="register-wrap">
      <section className="form-panel" aria-labelledby="wizard-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="eyebrow">Formulir pendaftaran</span>
            <h2 id="wizard-title" className="mt-3 text-xl font-black">
              Lengkapi data pelanggan
            </h2>
          </div>
          <span className="text-xs font-bold text-slate-500">
            LANGKAH {step} DARI 4
          </span>
        </div>

        <ol className="progress" aria-label="Langkah pendaftaran">
          {STEP_INFO.map((item, index) => {
            const number = index + 1;
            return (
              <li
                key={item.label}
                className={`progress-item ${step === number ? "active" : ""} ${step > number ? "done" : ""}`}
                aria-current={step === number ? "step" : undefined}
              >
                <span aria-hidden="true">{step > number ? <Check size={14} /> : number}</span>
                {item.label}
              </li>
            );
          })}
        </ol>

        <form ref={formRef} onSubmit={handleSubmit} noValidate>
          <div className="step-head">
            <h3 ref={headingRef} tabIndex={-1} className="step-title">
              {info.title}
            </h3>
            <p className="field-hint">{info.description}</p>
          </div>

          <input
            className="hp-field"
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            defaultValue=""
          />

          <motion.div
            key={step}
            initial={reduceMotion ? false : { opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.2 }}
          >
            {step === 1 && (
              <div className="form-grid">
                <Field label="Nama lengkap" required full error={errors.fullName}>
                  {(control) => (
                    <input
                      {...control}
                      name="fullName"
                      autoComplete="name"
                      maxLength={120}
                      value={values.fullName}
                      onChange={(event) => update("fullName", event.target.value)}
                      placeholder="Masukkan nama lengkap"
                    />
                  )}
                </Field>
                <Field label="Email" required full error={errors.email}>
                  {(control) => (
                    <input
                      {...control}
                      name="email"
                      type="email"
                      autoComplete="email"
                      maxLength={160}
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      placeholder="nama@email.com"
                    />
                  )}
                </Field>
                <Field label="Nomor HP utama" required error={errors.phonePrimary} hint="Nomor aktif, sebaiknya terhubung WhatsApp.">
                  {(control) => (
                    <input
                      {...control}
                      name="phonePrimary"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      maxLength={18}
                      value={values.phonePrimary}
                      onChange={(event) => update("phonePrimary", event.target.value)}
                      placeholder="081234567890"
                    />
                  )}
                </Field>
                <Field label="Nomor HP kedua" error={errors.phoneSecondary} hint="Opsional.">
                  {(control) => (
                    <input
                      {...control}
                      name="phoneSecondary"
                      type="tel"
                      inputMode="tel"
                      autoComplete="off"
                      maxLength={18}
                      value={values.phoneSecondary}
                      onChange={(event) => update("phoneSecondary", event.target.value)}
                      placeholder="Opsional"
                    />
                  )}
                </Field>
              </div>
            )}

            {step === 2 && (
              <LocationStep
                values={values}
                errors={errors}
                status={location.status}
                busyKind={location.busyKind}
                onChange={updateCoordinate}
                onGps={location.detectGps}
                onIp={location.detectIp}
              />
            )}

            {step === 3 && (
              <PhotoStep
                photo={photoState.photo}
                previewUrl={photoState.previewUrl}
                processing={photoState.processing}
                error={photoState.error}
                fieldError={errors.housePhoto}
                onSelect={(file) => {
                  setErrors((current) => (current.housePhoto ? { ...current, housePhoto: undefined } : current));
                  void photoState.select(file);
                }}
                onRemove={photoState.remove}
              />
            )}

            {step === 4 && (
              <ReviewStep
                values={values}
                pkg={selected}
                previewUrl={photoState.previewUrl}
                errors={errors}
                onEdit={(target) => goToStep(target)}
                onConsent={(checked) => update("consent", checked)}
              />
            )}
          </motion.div>

          {formError ? (
            <p className="error-text" role="alert">
              {formError}
            </p>
          ) : null}

          <div className="form-actions">
            {step === 1 ? (
              <Link className="btn-outline" href="/#paket">
                <ArrowLeft size={15} aria-hidden="true" /> Kembali ke paket
              </Link>
            ) : (
              <button className="btn-outline" type="button" disabled={busy} onClick={back}>
                <ArrowLeft size={15} aria-hidden="true" /> Kembali
              </button>
            )}

            {step < 4 ? (
              <button className="btn-primary" type="submit" disabled={busy || (step === 3 && photoState.processing)}>
                Lanjutkan <ArrowRight size={16} aria-hidden="true" />
              </button>
            ) : (
              <button className="btn-primary" type="submit" disabled={busy}>
                {busy ? (
                  <>
                    <LoaderCircle className="animate-spin" size={16} aria-hidden="true" /> Menyimpan...
                  </>
                ) : (
                  <>
                    Kirim Pendaftaran <Send size={16} aria-hidden="true" />
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </section>

      <aside className="summary-panel" aria-label="Ringkasan paket">
        <h3 className="font-black">Ringkasan Paket</h3>

        <div className="summary-price">
          <strong>{selected.speed} Mbps</strong>
          <b>
            {formatRupiah(selected.price)}
            <small className="text-xs">/bln</small>
          </b>
        </div>

        <ul className="summary-list">
          <li>{selected.description}</li>
          <li>{selected.devices}</li>
          <li>Data tersimpan saat Anda menekan Kirim Pendaftaran</li>
        </ul>

        <div className="summary-change">
          <label htmlFor="package-select" className="mb-2 block text-xs font-extrabold">
            Ganti paket
          </label>
          <select
            id="package-select"
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
            value={packageId}
            disabled={busy}
            onChange={(event) => setPackageId(event.target.value)}
          >
            {packages.map((item) => (
              <option key={item.id} value={item.id}>
                {item.speed} Mbps — {formatRupiah(item.price)}
              </option>
            ))}
          </select>
        </div>

        <p className="notice mt-5">
          Pendaftaran disimpan lebih dulu. Setelah itu Anda membuka WhatsApp dan menekan Kirim sendiri di sana.
        </p>
      </aside>
    </div>
  );
}
