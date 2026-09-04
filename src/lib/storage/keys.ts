import { randomUUID } from "node:crypto";

// Turns a user-supplied filename into something safe to use as the last
// segment of a storage key: no path separators, no leading dots, ASCII.
export function safeFileName(name: string): string {
  const base = name.split(/[/\\]/).pop() ?? "file";
  const cleaned = base
    .normalize("NFKD")
    .replace(/[^\w.\- ]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/^\.+/, "")
    .slice(0, 120);
  return cleaned || "file";
}

// All storage keys are built here so the layout is defined in one place.
// `private/` = never served without an access check. `public/` = safe to
// cache/CDN (cover images, category art, banners).
export const StorageKeys = {
  documentMainFile(documentId: string, version: number, filename: string) {
    return `private/documents/${documentId}/v${version}/${safeFileName(filename)}`;
  },
  documentPreviewFile(documentId: string, filename: string) {
    return `private/documents/${documentId}/preview/${safeFileName(filename)}`;
  },
  media(filename: string, folder?: string) {
    const dir = folder ? `${folder.replace(/[^\w-]+/g, "")}/` : "";
    return `public/media/${dir}${randomUUID()}-${safeFileName(filename)}`;
  },
};
