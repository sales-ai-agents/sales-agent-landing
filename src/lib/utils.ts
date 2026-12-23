import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDuration(sec: number | null): string {
  if (!sec || sec <= 0) return "—";
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatUaPhoneDigits(digits: string): string {
  const cleaned = digits.replace(/\D/g, "").slice(0, 9);

  if (cleaned.length <= 2) return cleaned;
  if (cleaned.length <= 5) return `${cleaned.slice(0, 2)} ${cleaned.slice(2)}`;
  if (cleaned.length <= 7)
    return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5)}`;

  return `${cleaned.slice(0, 2)} ${cleaned.slice(2, 5)} ${cleaned.slice(5, 7)} ${cleaned.slice(7)}`;
}

export function formatUaPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 12) return phone;
  const cc = digits.slice(0, 3);
  const area = digits.slice(3, 5);
  const part1 = digits.slice(5, 8);
  const part2 = digits.slice(8, 10);
  const part3 = digits.slice(10, 12);
  return `+${cc} ${area} ${part1} ${part2} ${part3}`;
}

const UTC_OFFSET_PATTERN = /([zZ]|[+-]\d{2}:?\d{2})$/;

export function parseServerDate(value: string | null | undefined): Date | null {
  if (!value) return null;

  const normalized = value.includes("T") ? value : value.replace(" ", "T");
  const withZone = UTC_OFFSET_PATTERN.test(normalized) ? normalized : `${normalized}Z`;

  const date = new Date(withZone);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function maskPhone(phone: string): string {
  if (phone.length > 7) {
    return phone.slice(0, 4) + "...";
  }
  return phone;
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
}

export function getPageIndex(currentPage: number, pageCount: number, index: number): number {
  if (pageCount <= 5) return index;
  if (currentPage <= 2) return index;
  if (currentPage >= pageCount - 3) return pageCount - 5 + index;
  return currentPage - 2 + index;
}
