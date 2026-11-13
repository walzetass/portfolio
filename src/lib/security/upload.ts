import crypto from "crypto";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export const ALLOWED_CERTIFICATE_MIME_TYPES = [
  ...ALLOWED_IMAGE_MIME_TYPES,
  "application/pdf",
] as const;

export const MIME_TO_EXTENSION: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "application/pdf": "pdf",
};

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_CERTIFICATE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadBucket = "portfolio-public" | "certificates" | "portfolio-private";

export interface UploadValidationResult {
  valid: boolean;
  error?: string;
  extension?: string;
}

export function validateUploadFile(
  file: { name: string; type: string; size: number },
  bucket: UploadBucket
): UploadValidationResult {
  const allowedMimes: readonly string[] =
    bucket === "portfolio-public"
      ? ALLOWED_IMAGE_MIME_TYPES
      : ALLOWED_CERTIFICATE_MIME_TYPES;

  if (!allowedMimes.includes(file.type)) {
    return {
      valid: false,
      error: `Unsupported file type: ${file.type || "unknown"}`,
    };
  }

  const maxSize =
    bucket === "portfolio-public" ? MAX_IMAGE_SIZE_BYTES : MAX_CERTIFICATE_SIZE_BYTES;

  if (file.size <= 0 || file.size > maxSize) {
    return {
      valid: false,
      error: `File size must be between 1 byte and ${Math.round(maxSize / (1024 * 1024))} MB`,
    };
  }

  const extFromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  const expectedExt = MIME_TO_EXTENSION[file.type];
  const validJpgAlias =
    file.type === "image/jpeg" && (extFromName === "jpg" || extFromName === "jpeg");

  if (!expectedExt || (!validJpgAlias && extFromName !== expectedExt)) {
    return {
      valid: false,
      error: "File extension does not match its MIME type",
    };
  }

  return { valid: true, extension: expectedExt };
}

/**
 * Generates an unpredictable UUID-based storage path; never trusts user-supplied filenames.
 */
export function buildSafeStoragePath(folder: string, extension: string): string {
  const cleanFolder = folder.replace(/[^a-z0-9/_-]/gi, "").replace(/^\/+|\/+$/g, "");
  const uniqueName = `${crypto.randomUUID()}.${extension}`;
  return cleanFolder ? `${cleanFolder}/${uniqueName}` : uniqueName;
}
