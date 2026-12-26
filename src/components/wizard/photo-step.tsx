import { useRef, useState, type DragEvent } from "react";
import { AlertCircle, ImagePlus, LoaderCircle, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { formatBytes } from "@/lib/image";

type PhotoStepProps = {
  photo: File | null;
  previewUrl: string;
  processing: boolean;
  error: string;
  fieldError?: string;
  onSelect: (file: File | null | undefined) => void;
  onRemove: () => void;
};

export function PhotoStep({ photo, previewUrl, processing, error, fieldError, onSelect, onRemove }: PhotoStepProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const message = error || fieldError;

  function openPicker() {
    inputRef.current?.click();
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    if (processing) return;
    onSelect(event.dataTransfer.files?.[0]);
  }

  return (
    <div className="space-y-4">
      <input
        ref={inputRef}
        hidden
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => {
          onSelect(event.target.files?.[0]);
          event.target.value = "";
        }}
      />

      {photo && previewUrl ? (
        <div className="photo-card">
          <img className="photo-card__image" src={previewUrl} alt="Pratinjau foto rumah yang dipilih" />
          <div className="photo-card__body">
            <p className="photo-card__meta">
              Foto siap diunggah · {formatBytes(photo.size)}
            </p>
            <div className="photo-card__actions">
              <button type="button" className="btn-outline" onClick={openPicker} disabled={processing} name="housePhoto">
                {processing ? <LoaderCircle className="animate-spin" size={15} aria-hidden="true" /> : <RefreshCw size={15} aria-hidden="true" />}
                {processing ? "Memproses..." : "Ganti foto"}
              </button>
              <button type="button" className="btn-outline" onClick={onRemove} disabled={processing}>
                <Trash2 size={15} aria-hidden="true" /> Hapus
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          className={`dropzone${dragging ? " is-dragging" : ""}${message ? " has-error" : ""}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          {processing ? (
            <LoaderCircle className="animate-spin text-brand" size={34} aria-hidden="true" />
          ) : (
            <UploadCloud className="text-brand" size={34} aria-hidden="true" />
          )}
          <b>{processing ? "Memproses foto..." : "Tarik foto ke sini"}</b>
          <p>JPG, PNG, atau WebP · hingga 10 MB · otomatis dikecilkan</p>
          <button type="button" className="btn-outline" onClick={openPicker} disabled={processing} name="housePhoto">
            <ImagePlus size={15} aria-hidden="true" /> Pilih foto
          </button>
        </div>
      )}

      <p className="field-hint">
        Saat dikecilkan, data tersembunyi di foto seperti lokasi GPS ikut terhapus. Lokasi rumah hanya diambil dari langkah sebelumnya.
      </p>

      {message ? (
        <p className="field-error" role="alert">
          <AlertCircle size={14} aria-hidden="true" />
          <span>{message}</span>
        </p>
      ) : null}
    </div>
  );
}
