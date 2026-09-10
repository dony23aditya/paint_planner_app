export const PHOTO_MAX_BYTES = 25_000_000;
export const PHOTO_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export type SupportedPhotoMime = (typeof PHOTO_MIME_TYPES)[number];

export function validateProjectPhoto(file: { type: string; size: number }) {
  if (!PHOTO_MIME_TYPES.includes(file.type as SupportedPhotoMime)) {
    return { ok: false as const, error: "Pilih foto JPG, PNG, atau WEBP." };
  }
  if (file.size > PHOTO_MAX_BYTES) {
    return { ok: false as const, error: "Ukuran foto maksimal 25 MB." };
  }
  return { ok: true as const, mimeType: file.type as SupportedPhotoMime };
}
