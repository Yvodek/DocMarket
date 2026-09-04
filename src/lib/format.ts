import { brand } from "@/lib/config/brand";

export function formatPrice(amount: number | string, currency: string = brand.currency) {
  const value = typeof amount === "string" ? Number(amount) : amount;

  if (currency === "KES") {
    return `${brand.currencySymbol} ${value.toLocaleString(brand.locale, {
      maximumFractionDigits: 0,
    })}`;
  }

  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Format an integer-cents amount as currency (e.g. 2900 -> "$29.00"). */
export function formatCents(cents: number, currency: string = brand.currency) {
  return new Intl.NumberFormat(brand.locale, {
    style: "currency",
    currency,
  }).format(cents / 100);
}

export function formatFileSize(bytes: number | bigint | null | undefined) {
  if (bytes === null || bytes === undefined) return null;
  const n = typeof bytes === "bigint" ? Number(bytes) : bytes;
  if (n < 1024) return `${n} B`;
  const units = ["KB", "MB", "GB"];
  let value = n / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex++;
  }
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[unitIndex]}`;
}
