import { format } from "date-fns";

export function formatCurrency(amount: number, currency = "NGN"): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
}

export function formatDate(dateString: string, pattern = "MMM d, h:mm a"): string {
  return format(new Date(dateString), pattern);
}

/** At most 11 digits. A pasted +234 number becomes the local one. */
export function toLocalPhone(digits: string): string {
  const local = digits.startsWith("234") ? `0${digits.slice(3)}` : digits;
  return local.slice(0, 11);
}

/** The number as WhatsApp wants it: country code first, digits only. Local numbers are Nigerian. */
export function toInternational(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("0")) return `234${digits.slice(1)}`;
  return digits.length === 10 ? `234${digits}` : digits;
}
