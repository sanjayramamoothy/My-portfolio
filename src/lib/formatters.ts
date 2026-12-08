const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

/**
 * Safely normalizes an array, JSON array string, comma-separated string, or nullish value into a trimmed string array.
 */
export function toList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .map((item) => (item == null ? "" : String(item).trim()))
      .filter(Boolean);
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      try {
        const parsed: unknown = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .map((item) => (item == null ? "" : String(item).trim()))
            .filter(Boolean);
        }
      } catch {
        // Fall through to comma-separated parsing if JSON.parse fails
      }
    }
    return trimmed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
}

/**
 * Alias for `toList` kept for backward compatibility.
 */
export const parseStringList = toList;

/**
 * Formats a `text[]` array, JSON array string, or comma-separated string for form editing.
 */
export function formatListInput(value: unknown): string {
  return toList(value).join(", ");
}

/**
 * Returns a sanitized external http(s) URL, or null if unsafe/invalid.
 */
export function getSafeHttpUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Validates an uploaded image file for MIME type and maximum file size.
 */
export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.has(file.type) && !file.type.startsWith("image/")) {
    return `Unsupported file type: ${file.name}`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return `Image "${file.name}" exceeds the 5 MB limit.`;
  }
  return null;
}

/**
 * Generates a sanitized, collision-resistant storage filename.
 */
export function buildSafeStorageFilename(prefix: string, originalName: string): string {
  const safeName = originalName.replace(/[^a-zA-Z0-9._-]/g, "-");
  const randomSuffix = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now()}-${randomSuffix}-${safeName}`;
}

/**
 * Extracts the storage object path inside a given Supabase public bucket URL.
 */
export function extractStoragePathFromPublicUrl(
  publicUrl: string | null | undefined,
  bucket: string
): string | null {
  if (!publicUrl) return null;
  const marker = `/storage/v1/object/public/${bucket}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return decodeURIComponent(publicUrl.slice(idx + marker.length));
}

/**
 * Sorts projects by `display_order` ascending (nulls last), then `created_at` ascending.
 */
export function sortProjectsByDisplayOrder<
  T extends { display_order?: number | null; created_at?: string | null }
>(items: T[]): T[] {
  return [...items].sort((a, b) => {
    const orderA =
      typeof a.display_order === "number" && Number.isFinite(a.display_order)
        ? a.display_order
        : Number.POSITIVE_INFINITY;
    const orderB =
      typeof b.display_order === "number" && Number.isFinite(b.display_order)
        ? b.display_order
        : Number.POSITIVE_INFINITY;
    if (orderA !== orderB) return orderA - orderB;

    const timeA = a.created_at ? new Date(a.created_at).getTime() : 0;
    const timeB = b.created_at ? new Date(b.created_at).getTime() : 0;
    return timeA - timeB;
  });
}
