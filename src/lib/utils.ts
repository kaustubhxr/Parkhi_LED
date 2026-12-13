import { COMPANY_INFO } from "@/lib/company";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function sanitizeText(value: string): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim();
}

export function buildWhatsAppUrl(message: string): string {
  const phone = COMPANY_INFO.whatsappNumber || "919800000000";
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
}

export function formatWattageDisplay(wattage: number, wattageLabel?: string, variants?: Array<{ wattage: number }>): string {
  if (wattageLabel && wattageLabel.trim().length > 0) {
    return wattageLabel.trim();
  }
  if (variants && variants.length > 1) {
    const watts = variants
      .map((v) => v.wattage)
      .filter((w) => Number.isFinite(w) && w > 0);
    if (watts.length > 1) {
      const min = Math.min(...watts);
      const max = Math.max(...watts);
      if (min !== max) {
        return `${min}W – ${max}W`;
      }
    }
  }
  return `${wattage}W`;
}

export function formatDate(dateString?: string | Date): string {
  if (!dateString) return "—";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(dateString?: string | Date): string {
  if (!dateString) return "—";
  const date = typeof dateString === "string" ? new Date(dateString) : dateString;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
