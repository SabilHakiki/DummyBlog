import { appUrl } from "../api";

/**
 * Gambar yang dipakai saat gambar artikel (file lokal) tidak ada di
 * storage/app/public — gambar online.
 */
export const FALLBACK_IMAGE = "https://picsum.photos/seed/article/800/450";

function isUrl(value) {
  return typeof value === "string" && /^https?:\/\//i.test(value.trim());
}

/**
 * Url gambar artikel:
 * - Jika `image` sudah berupa URL (misalnya dari DB: https://picsum.photos/...),
 *   pakai URL tersebut langsung.
 * - Jika berupa path lokal, pakai endpoint storage Laravel.
 */
export function articleImageUrl(image) {
  if (!image) {
    return null;
  }

  if (isUrl(image)) {
    return image;
  }

  return `${appUrl}/storage/${image}`;
}
