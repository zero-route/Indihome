"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { PhotoError, prepareHousePhoto } from "@/lib/image";

export function usePhoto() {
  const [photo, setPhoto] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(false);
  const urlRef = useRef("");
  const tokenRef = useRef(0);

  useEffect(() => {
    return () => {
      tokenRef.current += 1;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    };
  }, []);

  const select = useCallback(async (file: File | null | undefined) => {
    if (!file) return;
    tokenRef.current += 1;
    const token = tokenRef.current;
    setProcessing(true);
    setError("");
    try {
      const prepared = await prepareHousePhoto(file);
      if (token !== tokenRef.current) return;
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
      const url = URL.createObjectURL(prepared);
      urlRef.current = url;
      setPhoto(prepared);
      setPreviewUrl(url);
    } catch (caught) {
      if (token !== tokenRef.current) return;
      setError(caught instanceof PhotoError ? caught.message : "Foto tidak dapat diproses. Coba pilih foto lain.");
    } finally {
      if (token === tokenRef.current) setProcessing(false);
    }
  }, []);

  const remove = useCallback(() => {
    tokenRef.current += 1;
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = "";
    setPhoto(null);
    setPreviewUrl("");
    setError("");
    setProcessing(false);
  }, []);

  return { photo, previewUrl, error, processing, select, remove };
}
