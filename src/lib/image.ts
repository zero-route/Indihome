import { PHOTO_INPUT_MAX_BYTES, PHOTO_MAX_BYTES } from "@/lib/config";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_DIMENSION = 1600;
const QUALITIES = [0.82, 0.7, 0.55, 0.4];

export class PhotoError extends Error {}

type LoadedImage = {
  source: CanvasImageSource;
  width: number;
  height: number;
  release: () => void;
};

async function loadImage(file: File): Promise<LoadedImage> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
    if (bitmap) {
      return { source: bitmap, width: bitmap.width, height: bitmap.height, release: () => bitmap.close() };
    }
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch {
    URL.revokeObjectURL(url);
    throw new PhotoError("Foto tidak dapat dibaca. Coba pilih foto lain.");
  }
  return {
    source: image,
    width: image.naturalWidth,
    height: image.naturalHeight,
    release: () => URL.revokeObjectURL(url)
  };
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function prepareHousePhoto(file: File): Promise<File> {
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new PhotoError("Gunakan foto berformat JPG, PNG, atau WebP.");
  }
  if (file.size > PHOTO_INPUT_MAX_BYTES) {
    throw new PhotoError("Ukuran foto maksimal 10 MB. Pilih foto yang lebih kecil.");
  }

  const loaded = await loadImage(file);
  try {
    if (loaded.width < 1 || loaded.height < 1) {
      throw new PhotoError("Foto tidak dapat dibaca. Coba pilih foto lain.");
    }
    const scale = Math.min(1, MAX_DIMENSION / Math.max(loaded.width, loaded.height));
    const width = Math.max(1, Math.round(loaded.width * scale));
    const height = Math.max(1, Math.round(loaded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) throw new PhotoError("Browser tidak dapat memproses foto. Coba browser lain.");

    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    context.drawImage(loaded.source, 0, 0, width, height);

    for (const quality of QUALITIES) {
      const blob = await canvasToBlob(canvas, quality);
      if (blob && blob.size > 0 && blob.size <= PHOTO_MAX_BYTES) {
        return new File([blob], "foto-rumah.jpg", { type: "image/jpeg", lastModified: Date.now() });
      }
    }
    throw new PhotoError("Foto masih terlalu besar setelah dikecilkan. Pilih foto lain.");
  } finally {
    loaded.release();
  }
}
