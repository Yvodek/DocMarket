// Upload validation (spec section 29 / new spec section 5). We do not
// trust the browser-supplied filename or MIME type: every upload is
// sniffed by magic bytes and the detected container family must match the
// declared extension before it is written to storage.

export const DOCUMENT_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "xls",
  "xlsx",
  "ppt",
  "pptx",
  "zip",
] as const;

export const IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp", "gif"] as const;

export type UploadKind = "document" | "image";

const mb = (n: number) => n * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = mb(
  Number(process.env.MAX_DOCUMENT_UPLOAD_MB) || 50
);
export const MAX_IMAGE_BYTES = mb(Number(process.env.MAX_IMAGE_UPLOAD_MB) || 8);

const EXT_MIME: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  zip: "application/zip",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

type Family = "pdf" | "ooxml_or_zip" | "ole" | "jpeg" | "png" | "gif" | "webp";

const EXT_FAMILY: Record<string, Family> = {
  pdf: "pdf",
  docx: "ooxml_or_zip",
  xlsx: "ooxml_or_zip",
  pptx: "ooxml_or_zip",
  zip: "ooxml_or_zip",
  doc: "ole",
  xls: "ole",
  ppt: "ole",
  jpg: "jpeg",
  jpeg: "jpeg",
  png: "png",
  gif: "gif",
  webp: "webp",
};

function startsWith(buf: Buffer, sig: number[], offset = 0): boolean {
  if (buf.length < offset + sig.length) return false;
  for (let i = 0; i < sig.length; i++) {
    if (buf[offset + i] !== sig[i]) return false;
  }
  return true;
}

function detectFamily(buf: Buffer): Family | null {
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46])) return "pdf"; // %PDF
  if (
    startsWith(buf, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWith(buf, [0x50, 0x4b, 0x05, 0x06]) ||
    startsWith(buf, [0x50, 0x4b, 0x07, 0x08])
  )
    return "ooxml_or_zip"; // PK..
  if (
    startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1])
  )
    return "ole"; // legacy Office compound file
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
    return "png";
  if (startsWith(buf, [0x47, 0x49, 0x46, 0x38])) return "gif";
  if (
    startsWith(buf, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)
  )
    return "webp";
  return null;
}

export type UploadValidationResult =
  | {
      ok: true;
      ext: string;
      /** Uppercase extension, e.g. "PDF" - stored as Document.fileType. */
      fileTypeLabel: string;
      mimeType: string;
    }
  | { ok: false; error: string };

export function validateUpload(
  kind: UploadKind,
  filename: string,
  bytes: Buffer
): UploadValidationResult {
  const ext = (filename.split(".").pop() ?? "").toLowerCase();
  const allowed =
    kind === "document"
      ? (DOCUMENT_EXTENSIONS as readonly string[])
      : (IMAGE_EXTENSIONS as readonly string[]);

  if (!ext || !allowed.includes(ext)) {
    return {
      ok: false,
      error:
        kind === "document"
          ? "That file type isn't supported. Please upload a PDF, Word, Excel, PowerPoint or ZIP file."
          : "That image type isn't supported. Please upload a JPG, PNG, WebP or GIF file.",
    };
  }

  const max = kind === "document" ? MAX_DOCUMENT_BYTES : MAX_IMAGE_BYTES;
  if (bytes.length === 0) {
    return { ok: false, error: "That file appears to be empty." };
  }
  if (bytes.length > max) {
    return {
      ok: false,
      error: `That file is too large. The limit is ${Math.round(
        max / 1024 / 1024
      )} MB.`,
    };
  }

  const detected = detectFamily(bytes);
  const expected = EXT_FAMILY[ext];
  if (!detected || detected !== expected) {
    return {
      ok: false,
      error:
        "The file contents don't match its extension. Please re-save the file and try again.",
    };
  }

  return {
    ok: true,
    ext,
    fileTypeLabel: ext.toUpperCase(),
    mimeType: EXT_MIME[ext] ?? "application/octet-stream",
  };
}
