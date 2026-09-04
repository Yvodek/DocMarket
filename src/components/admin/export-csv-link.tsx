import { Download } from "lucide-react";

// A real file download, so it must be a plain <a> with `download`, not
// next/link. `href` points at an admin route that streams text/csv.
export function ExportCsvLink({
  href,
  label = "Export CSV",
}: {
  href: string;
  label?: string;
}) {
  return (
    <a
      href={href}
      download
      className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border-strong px-3 text-sm font-medium text-ink hover:bg-surface"
    >
      <Download className="h-4 w-4" /> {label}
    </a>
  );
}
