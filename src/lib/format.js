/**
 * Format byte count into KB with 1024 bytes/KB.
 * >= 100 KB displays as integer KB; smaller values display 1 decimal place.
 */
export function fmtKB(bytes) {
  const kb = bytes / 1024;
  if (kb >= 100) {
    return `${Math.round(kb)} KB`;
  }
  return `${kb.toFixed(1)} KB`;
}

/**
 * Sanitize original filename (without extension) for download filenames.
 * Replaces characters outside [A-Za-z0-9_-] with '-', max 30 chars, fallback 'photo'.
 */
export function safeName(filename) {
  if (!filename || typeof filename !== "string") return "photo";
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const cleaned = withoutExt
    .replace(/[^A-Za-z0-9_-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 30);
  return cleaned || "photo";
}

export function extForType(type) {
  if (type === "image/webp") return "webp";
  if (type === "image/png") return "png";
  return "jpg";
}

export function formatLabel(type) {
  if (type === "image/webp") return "WebP";
  if (type === "image/png") return "PNG";
  return "JPG";
}
