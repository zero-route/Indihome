"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { parseCoordinate } from "@/lib/validations/fields";

export type LocationStatus = {
  state: "idle" | "loading" | "success" | "error";
  message: string;
};

export type DetectedLocation = {
  latitude: string;
  longitude: string;
  source: "gps" | "ip";
};

class LocationFailure extends Error {}

const IDLE: LocationStatus = { state: "idle", message: "" };

export function useLocationDetect(onResult: (result: DetectedLocation) => void) {
  const [status, setStatus] = useState<LocationStatus>(IDLE);
  const [busyKind, setBusyKind] = useState<"gps" | "ip" | null>(null);
  const controllerRef = useRef<AbortController | null>(null);
  const requestRef = useRef(0);
  const onResultRef = useRef(onResult);

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    return () => {
      requestRef.current += 1;
      controllerRef.current?.abort();
    };
  }, []);

  const cancel = useCallback(() => {
    requestRef.current += 1;
    controllerRef.current?.abort();
    setBusyKind(null);
    setStatus(IDLE);
  }, []);

  const detectGps = useCallback(() => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    controllerRef.current?.abort();

    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setBusyKind(null);
      setStatus({ state: "error", message: "Browser ini tidak mendukung GPS. Isi latitude dan longitude secara manual." });
      return;
    }
    if (!window.isSecureContext) {
      setBusyKind(null);
      setStatus({ state: "error", message: "GPS hanya dapat dipakai lewat koneksi aman (HTTPS). Isi koordinat secara manual." });
      return;
    }

    setBusyKind("gps");
    setStatus({ state: "loading", message: "Meminta lokasi GPS. Setujui izin lokasi di browser Anda." });

    navigator.geolocation.getCurrentPosition(
      (position) => {
        if (requestId !== requestRef.current) return;
        setBusyKind(null);
        const latitude = parseCoordinate(position.coords.latitude, "latitude");
        const longitude = parseCoordinate(position.coords.longitude, "longitude");
        if (latitude === null || longitude === null) {
          setStatus({ state: "error", message: "Koordinat dari GPS tidak valid. Coba lagi atau isi manual." });
          return;
        }
        onResultRef.current({ latitude: latitude.toFixed(6), longitude: longitude.toFixed(6), source: "gps" });
        const accuracy = Number.isFinite(position.coords.accuracy) ? Math.round(position.coords.accuracy) : null;
        setStatus({
          state: "success",
          message: accuracy ? `Lokasi GPS berhasil diperoleh, akurasi sekitar ${accuracy} meter.` : "Lokasi GPS berhasil diperoleh."
        });
      },
      (error) => {
        if (requestId !== requestRef.current) return;
        setBusyKind(null);
        const reason =
          error.code === error.PERMISSION_DENIED
            ? "Izin lokasi ditolak."
            : error.code === error.TIMEOUT
              ? "GPS terlalu lama merespons."
              : "Lokasi tidak dapat diperoleh.";
        setStatus({ state: "error", message: `${reason} Coba lagi atau isi koordinat secara manual.` });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, []);

  const detectIp = useCallback(async () => {
    requestRef.current += 1;
    const requestId = requestRef.current;
    controllerRef.current?.abort();

    const controller = new AbortController();
    controllerRef.current = controller;
    const timer = window.setTimeout(() => controller.abort(), 10000);

    setBusyKind("ip");
    setStatus({ state: "loading", message: "Mendeteksi perkiraan lokasi dari alamat IP." });

    try {
      const response = await fetch("https://ipapi.co/json/", { signal: controller.signal, cache: "no-store" });
      if (response.status === 429) {
        throw new LocationFailure("Layanan lokasi IP sedang dibatasi. Coba lagi nanti atau isi koordinat manual.");
      }
      if (!response.ok) {
        throw new LocationFailure("Layanan lokasi IP sedang tidak tersedia. Isi koordinat secara manual.");
      }
      const body: unknown = await response.json().catch(() => null);
      if (!body || typeof body !== "object") {
        throw new LocationFailure("Layanan lokasi IP memberi respons yang tidak valid. Isi koordinat secara manual.");
      }
      const record = body as Record<string, unknown>;
      const latitude = parseCoordinate(record.latitude, "latitude");
      const longitude = parseCoordinate(record.longitude, "longitude");
      if (record.error === true || latitude === null || longitude === null) {
        throw new LocationFailure("Lokasi tidak ditemukan dari alamat IP. Isi koordinat secara manual.");
      }
      if (requestId !== requestRef.current) return;
      onResultRef.current({ latitude: latitude.toFixed(6), longitude: longitude.toFixed(6), source: "ip" });
      const city = typeof record.city === "string" && record.city.trim() ? record.city.trim().slice(0, 60) : "";
      setStatus({
        state: "success",
        message: `Perkiraan lokasi dari IP${city ? `: sekitar ${city}` : ""}. Akurasinya tidak sepresisi GPS, periksa lagi di peta.`
      });
    } catch (error) {
      if (requestId !== requestRef.current) return;
      if (error instanceof LocationFailure) {
        setStatus({ state: "error", message: error.message });
      } else if (controller.signal.aborted) {
        setStatus({ state: "error", message: "Deteksi lokasi IP terlalu lama. Coba lagi atau isi koordinat manual." });
      } else {
        setStatus({ state: "error", message: "Gagal menghubungi layanan lokasi IP. Periksa koneksi atau isi koordinat manual." });
      }
    } finally {
      window.clearTimeout(timer);
      if (requestId === requestRef.current) setBusyKind(null);
    }
  }, []);

  return { status, busyKind, detectGps, detectIp, cancel };
}
