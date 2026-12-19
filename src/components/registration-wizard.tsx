
"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  FileImage,
  Globe2,
  LoaderCircle,
  MapPin,
  UploadCloud,
} from "lucide-react";
import { packages, formatRupiah } from "@/lib/packages";
import { submitRegistration } from "@/app/actions/register";

type Step = 1 | 2 | 3 | 4;
type LocationSource = "gps" | "ip" | "manual";

export default function RegistrationWizard() {
  const params = useSearchParams();
  const initialPackage = params.get("paket") || "75-mbps";

  const [packageId, setPackageId] = useState(
    packages.some((p) => p.id === initialPackage)
      ? initialPackage
      : "75-mbps"
  );

  const [step, setStep] = useState<Step>(1);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phonePrimary, setPhonePrimary] = useState("");
  const [phoneSecondary, setPhoneSecondary] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationSource, setLocationSource] =
    useState<LocationSource>("manual");
  const [locationStatus, setLocationStatus] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [success, setSuccess] = useState<{
    reference: string;
    whatsappNumber: string;
  } | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);

  const selected = useMemo(
    () => packages.find((p) => p.id === packageId)!,
    [packageId]
  );

  function validCoordinates(lat: string, lng: string) {
    const a = Number(lat);
    const b = Number(lng);

    return (
      lat.trim() !== "" &&
      lng.trim() !== "" &&
      Number.isFinite(a) &&
      Number.isFinite(b) &&
      a >= -90 &&
      a <= 90 &&
      b >= -180 &&
      b <= 180
    );
  }

  function getGps() {
    setError("");
    setLocationStatus("Meminta lokasi GPS...");

    if (!navigator.geolocation) {
      setLocationStatus(
        "Browser tidak mendukung GPS. Silakan isi koordinat manual."
      );
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLatitude(position.coords.latitude.toFixed(6));
        setLongitude(position.coords.longitude.toFixed(6));
        setLocationSource("gps");
        setLocationStatus("Lokasi GPS berhasil diperoleh.");
      },
      (err) => {
        const message =
          err.code === 1
            ? "Izin lokasi ditolak."
            : err.code === 3
              ? "GPS mengalami timeout."
              : "Lokasi tidak dapat diperoleh.";

        setLocationStatus(
          `${message} Coba lagi atau masukkan koordinat manual.`
        );
      },
      {
        enableHighAccuracy: true,
        timeout: 12000,
        maximumAge: 30000,
      }
    );
  }

  async function getIpLocation() {
    setError("");
    setLocationStatus("Mendeteksi perkiraan lokasi dari IP...");

    try {
      const response = await fetch("https://ipapi.co/json/");

      if (!response.ok) {
        throw new Error("Layanan lokasi IP sedang tidak tersedia.");
      }

      const data = await response.json();

      if (
        typeof data.latitude !== "number" ||
        typeof data.longitude !== "number"
      ) {
        throw new Error(
          "Koordinat tidak ditemukan dari lokasi IP."
        );
      }

      setLatitude(data.latitude.toFixed(6));
      setLongitude(data.longitude.toFixed(6));
      setLocationSource("ip");

      setLocationStatus(
        `Perkiraan lokasi IP${data.city ? `: ${data.city}` : ""}. Akurasinya tidak sepresisi GPS.`
      );
    } catch (e) {
      setLocationStatus(
        e instanceof Error
          ? e.message
          : "Gagal mendeteksi lokasi IP. Masukkan koordinat manual."
      );
    }
  }

  function choosePhoto(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Gunakan foto JPG, PNG, atau WebP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran foto maksimal 5 MB.");
      return;
    }

    setError("");

    if (photoPreview) {
      URL.revokeObjectURL(photoPreview);
    }

    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  function validateCurrentStep() {
    setError("");

    if (step === 1) {
      if (fullName.trim().length < 3) {
        setError("Masukkan nama lengkap sesuai KTP.");
        return false;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("Masukkan alamat email yang valid.");
        return false;
      }

      if (!/^[+0-9][0-9\s-]{7,17}$/.test(phonePrimary.trim())) {
        setError("Nomor HP utama tidak valid.");
        return false;
      }
    }

    if (step === 2 && !validCoordinates(latitude, longitude)) {
      setError(
        "Masukkan koordinat latitude dan longitude yang valid."
      );
      return false;
    }

    if (step === 3 && !photo) {
      setError("Silakan unggah foto rumah terlebih dahulu.");
      return false;
    }

    return true;
  }

  async function submit() {
    setError("");

    if (!consent) {
      setError("Centang persetujuan setelah memeriksa data.");
      return;
    }

    if (!photo) {
      setError("Foto rumah belum tersedia.");
      return;
    }

    setBusy(true);

    try {
      const formData = new FormData();

      formData.set("packageId", packageId);
      formData.set("fullName", fullName);
      formData.set("email", email);
      formData.set("phonePrimary", phonePrimary);
      formData.set("phoneSecondary", phoneSecondary);
      formData.set("latitude", latitude);
      formData.set("longitude", longitude);
      formData.set("locationSource", locationSource);
      formData.set("consent", "yes");
      formData.set("housePhoto", photo);

      const result = await submitRegistration(formData);

      if (!result.ok) {
        setError(result.error);
        return;
      }

      setSuccess({
        reference: result.reference,
        whatsappNumber: result.whatsappNumber,
      });
    } catch {
      setError(
        "Terjadi kesalahan saat menyimpan pendaftaran. Silakan coba lagi."
      );
    } finally {
      setBusy(false);
    }
  }

  function openWhatsApp() {
    if (!success) return;

    const maps = `https://www.google.com/maps?q=${latitude},${longitude}`;

    const message = [
      "*PENDAFTARAN INDIHOME BARU*",
      "",
      `Referensi: ${success.reference}`,
      `Paket: ${selected.speed} Mbps - ${formatRupiah(selected.price)}/bln`,
      `Nama: ${fullName}`,
      `Email: ${email}`,
      `HP utama: ${phonePrimary}`,
      `HP kedua: ${phoneSecondary || "-"}`,
      `Lokasi: ${maps}`,
      `Sumber lokasi: ${locationSource.toUpperCase()}`,
      `Foto rumah: ${photo?.name || "-"}`,
      `Waktu: ${new Date().toLocaleString("id-ID")}`,
      "",
      "Data pendaftaran telah disimpan. Mohon bantu tindak lanjut.",
    ].join("\n");

    window.location.href = `https://wa.me/${success.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  if (success) {
    return (
      <div className="mx-auto max-w-2xl success-box text-center">
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-green-100 text-green-700">
          <Check size={32} />
        </div>

        <h2 className="text-2xl font-black">
          Pendaftaran berhasil dicatat!
        </h2>

        <p className="mt-2 text-sm text-slate-600">
          Data sudah tersimpan. Simpan nomor referensi berikut
          untuk keperluan tindak lanjut.
        </p>

        <div className="my-5 rounded-xl border border-green-200 bg-white p-4">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Nomor referensi
          </span>

          <strong className="mt-1 block text-2xl text-green-700">
            {success.reference}
          </strong>
        </div>

        <p className="notice mb-5 text-left">
          WhatsApp akan dibuka dengan ringkasan pendaftaran.
          Periksa pesan dan tekan tombol Kirim di WhatsApp
          untuk menyelesaikan konfirmasi. Membuka WhatsApp
          tidak berarti pesan sudah terkirim.
        </p>

        <button className="btn-primary w-full" onClick={openWhatsApp}>
          Lanjutkan ke WhatsApp <ArrowRight size={17} />
        </button>

        <Link
          href="/"
          className="mt-4 inline-block text-sm font-bold text-slate-500 hover:text-brand"
        >
          Kembali ke beranda
        </Link>
      </div>
    );
  }

  return (
    <div className="register-wrap">
      <section className="form-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="eyebrow">Formulir pendaftaran</span>
            <h2 className="mt-3 text-xl font-black">
              Lengkapi data pelanggan
            </h2>
          </div>

          <span className="text-xs font-bold text-slate-400">
            LANGKAH {step} DARI 4
          </span>
        </div>

        <div className="progress">
          {["Data Diri", "Lokasi", "Foto Rumah", "Review"].map(
            (label, index) => (
              <div
                className={`progress-item ${step === index + 1 ? "active" : ""} ${step > index + 1 ? "done" : ""}`}
                key={label}
              >
                <span>
                  {step > index + 1 ? (
                    <Check size={14} />
                  ) : (
                    index + 1
                  )}
                </span>
                {label}
              </div>
            )
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2 }}
          >
            {step === 1 && (
              <div className="form-grid">
                <div className="field full">
                  <label>Nama sesuai KTP *</label>
                  <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Masukkan nama lengkap"
                  />
                </div>

                <div className="field full">
                  <label>Email *</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                  />
                </div>

                <div className="field">
                  <label>Nomor HP utama *</label>
                  <input
                    type="tel"
                    value={phonePrimary}
                    onChange={(e) => setPhonePrimary(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>

                <div className="field">
                  <label>Nomor HP kedua</label>
                  <input
                    type="tel"
                    value={phoneSecondary}
                    onChange={(e) => setPhoneSecondary(e.target.value)}
                    placeholder="Opsional"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h3 className="font-extrabold">
                    Tentukan lokasi rumah
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Gunakan GPS untuk hasil lebih presisi atau IP
                    untuk perkiraan lokasi.
                  </p>
                </div>

                <div className="location-actions">
                  <button type="button" onClick={getGps}>
                    <MapPin className="mr-1 inline" size={15} />
                    Gunakan GPS
                  </button>

                  <button type="button" onClick={getIpLocation}>
                    <Globe2 className="mr-1 inline" size={15} />
                    Deteksi Lokasi IP
                  </button>
                </div>

                {locationStatus && (
                  <p className="notice">{locationStatus}</p>
                )}

                <div className="form-grid">
                  <div className="field">
                    <label>Latitude *</label>
                    <input
                      inputMode="decimal"
                      value={latitude}
                      onChange={(e) => {
                        setLatitude(e.target.value);
                        setLocationSource("manual");
                      }}
                      placeholder="-5.1477"
                    />
                  </div>

                  <div className="field">
                    <label>Longitude *</label>
                    <input
                      inputMode="decimal"
                      value={longitude}
                      onChange={(e) => {
                        setLongitude(e.target.value);
                        setLocationSource("manual");
                      }}
                      placeholder="119.4327"
                    />
                  </div>
                </div>

                <p className="text-xs text-slate-500">
                  Latitude: -90 sampai 90. Longitude: -180 sampai
                  180. Pastikan pin berada di lokasi rumah yang benar.
                </p>

                {validCoordinates(latitude, longitude) && (
                  <a
                    className="inline-flex items-center gap-2 text-sm font-bold text-brand"
                    target="_blank"
                    rel="noreferrer"
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                  >
                    Periksa di Google Maps <ArrowRight size={14} />
                  </a>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div>
                  <h3 className="font-extrabold">
                    Unggah foto rumah
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Pilih foto bagian depan rumah agar lokasi lebih
                    mudah dikenali.
                  </p>
                </div>

                <div className="upload-box">
                  <UploadCloud
                    className="mx-auto mb-2 text-brand"
                    size={34}
                  />

                  <b className="text-sm text-slate-800">
                    Pilih atau jatuhkan foto rumah
                  </b>

                  <p className="mt-1 text-xs">
                    JPG, PNG, atau WebP · Maksimal 5 MB
                  </p>

                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) =>
                      choosePhoto(e.target.files?.[0])
                    }
                  />

                  {photoPreview && (
                    <img
                      className="preview"
                      src={photoPreview}
                      alt="Preview foto rumah"
                    />
                  )}

                  {photo && (
                    <p className="mt-2 text-xs font-bold text-slate-700">
                      <FileImage className="mr-1 inline" size={14} />
                      {photo.name}
                    </p>
                  )}
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h3 className="font-extrabold">
                  Periksa ringkasan pendaftaran
                </h3>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex justify-between gap-4">
                    <b>Paket</b>
                    <span className="text-right">
                      {selected.speed} Mbps · {formatRupiah(selected.price)}/bln
                    </span>
                  </div>

                  <div className="mb-3 flex justify-between gap-4">
                    <b>Nama</b>
                    <span className="text-right">{fullName}</span>
                  </div>

                  <div className="mb-3 flex justify-between gap-4">
                    <b>Email</b>
                    <span className="text-right">{email}</span>
                  </div>

                  <div className="mb-3 flex justify-between gap-4">
                    <b>HP utama</b>
                    <span className="text-right">{phonePrimary}</span>
                  </div>

                  <div className="mb-3 flex justify-between gap-4">
                    <b>HP kedua</b>
                    <span className="text-right">
                      {phoneSecondary || "-"}
                    </span>
                  </div>

                  <div className="mb-3 flex justify-between gap-4">
                    <b>Koordinat</b>
                    <span className="text-right">
                      {latitude}, {longitude}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <b>Foto</b>
                    <span className="text-right">
                      {photo?.name}
                    </span>
                  </div>
                </div>

                <label className="flex items-start gap-3 text-xs leading-5 text-slate-600">
                  <input
                    className="mt-1 accent-rose-600"
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                  />

                  Saya menyatakan informasi di atas sudah benar dan
                  bersedia dihubungi untuk tindak lanjut pendaftaran.
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {error && (
          <p className="error-text" role="alert">
            {error}
          </p>
        )}

        <div className="form-actions">
          <button
            className="btn-outline"
            type="button"
            disabled={busy}
            onClick={() => {
              setError("");
              setStep((s) => Math.max(1, s - 1) as Step);
            }}
          >
            {step === 1 ? (
              "Kembali ke paket"
            ) : (
              <>
                <ArrowLeft size={15} /> Kembali
              </>
            )}
          </button>

          {step < 4 ? (
            <button
              className="btn-primary"
              type="button"
              onClick={() => {
                if (validateCurrentStep()) {
                  setStep((s) => Math.min(4, s + 1) as Step);
                }
              }}
            >
              Lanjutkan <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="btn-primary"
              type="button"
              disabled={busy}
              onClick={submit}
            >
              {busy ? (
                <>
                  <LoaderCircle className="animate-spin" size={16} />
                  Menyimpan...
                </>
              ) : (
                <>
                  Simpan & Konfirmasi <ArrowRight size={16} />
                </>
              )}
            </button>
          )}
        </div>
      </section>

      <aside className="summary-panel">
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
          <li>Data disimpan setelah konfirmasi</li>
        </ul>

        <div className="mt-5 border-t border-slate-100 pt-4">
          <label className="mb-2 block text-xs font-extrabold">
            Ganti paket
          </label>

          <select
            className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
          >
            {packages.map((p) => (
              <option key={p.id} value={p.id}>
                {p.speed} Mbps — {formatRupiah(p.price)}
              </option>
            ))}
          </select>
        </div>

        <p className="notice mt-5">
          Pendaftaran akan disimpan ke sistem sebelum WhatsApp dibuka.
          Pesan WhatsApp tetap perlu dikirim secara manual.
        </p>
      </aside>
    </div>
  );
}
