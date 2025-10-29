
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { format, formatDistanceToNow, isToday, isYesterday, differenceInDays } from "date-fns";
import { nl } from "date-fns/locale";
import { AddressRes } from "@/zustand/types/addressT";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatEuro(amount: string | number | null | undefined): string {
  if (amount == null || amount === "") return "€ 0,00";
  const numeric = typeof amount === "string" ? parseFloat(amount) : amount;
  if (isNaN(numeric)) return "€ 0,00";

  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric);
}


export function formatCurrency(input: string): string {
  if (!input) return "0.00";
  const normalized = input.replace(/\./g, '').replace(',', '.');
  const parsed = parseFloat(normalized).toFixed(2);
  return parsed;
}

export function formatCurrencyToNumber(value: string | null | undefined): number {
  if (!value) return 0;
  const cleaned = value.replace(/\./g, '').replace(',', '.');
  return parseFloat(cleaned);
}

export function formatPercentage(value: string | number | null | undefined): string {
  if (value == null || value === "") return "0,00%";
  const numeric = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(numeric)) return "0,00%";
  return new Intl.NumberFormat("nl-NL", {
    style: "percent",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric / 100);
}

export function formatStringToDate(dateString: string): Date {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date string: ${dateString}`);
  }
  return date;
}

export function formatIsoToDate(date?: string, formatString?: string): string {
  if (!date) return "-";
  return format(new Date(date), formatString || "dd/MM/yyyy", { locale: nl });
}

export function formatDate(date: Date): string {
  return format(date, "dd/MM/yyyy", { locale: nl });
}

export function formatDateTime(date: Date): string {
  return format(date, "dd/MM/yyyy HH:mm", { locale: nl });
}

export function formatRelativeDate(date: Date): string {
  if (isToday(date)) {
    return `Vandaag ${format(date, "HH:mm")}`;
  }

  if (isYesterday(date)) {
    return `Gisteren ${format(date, "HH:mm")}`;
  }

  const daysAgo = differenceInDays(new Date(), date);

  if (daysAgo < 7) {
    return formatDistanceToNow(date, { addSuffix: true, locale: nl });
  }

  return format(date, "dd/MM/yyyy", { locale: nl });
}

export function formatTimeAgo(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true, locale: nl });
}


export const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
};

export const formatNormalizeCurrency = (value: unknown): number => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value !== "string") {
    return 0;
  }

  const trimmed = value.trim();
  if (!trimmed) return 0;

  // Remove spaces and non-breaking spaces
  let normalized = trimmed.replace(/\s+/g, "");

  if (normalized.includes(",")) {
    // nl-NL format: remove thousands (.) and convert comma to dot
    normalized = normalized.replace(/\./g, "");
    normalized = normalized.replace(",", ".");
  } else {
    const dotCount = (normalized.match(/\./g) ?? []).length;
    if (dotCount > 1) {
      normalized = normalized.replace(/\./g, "");
    }
  }

  // Strip out any remaining non numeric characters except minus and dot.
  normalized = normalized.replace(/[^0-9.-]/g, "");

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const formatCurrencyToString = (value: number): string => {
  if (isNaN(value)) return "0,00";
  return new Intl.NumberFormat("nl-NL", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value).replace(".", ",");
}

export const formatAddressToString = (address?: AddressRes): string => {
  if (!address) return "";

  const postalCode =
    typeof address.postal_code === "object"
      ? address.postal_code.value
      : address.postal_code;

  const houseNumberFull = `${address.house_number}${address.house_number_addition || ""}`;

  const parts = [
    `${address.street} ${houseNumberFull}`,
    `${postalCode} ${address.city}`,
    address.province
  ];

  return parts.filter(Boolean).join(", ").trim();
};

export const formatDateToPayload = (date: string | Date): string => {
  const d = typeof date === "string" ? new Date(date) : date;

  const pad = (n: number) => n.toString().padStart(2, '0');

  const year = d.getFullYear();
  const month = pad(d.getMonth() + 1);
  const day = pad(d.getDate());
  const hours = pad(d.getHours());
  const minutes = pad(d.getMinutes());
  const seconds = pad(d.getSeconds());

  return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
};


export const formatMeter = (value: number | string | null | undefined): string => {
  if (value == null || value === "") return "0,00 m²";
  const numeric = typeof value === "string" ? parseFloat(value) : value;
  if (isNaN(numeric)) return "0,00 m²";

  return new Intl.NumberFormat("nl-NL", {
    style: "decimal",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(numeric).replace(".", ",");
}


export const formatCapitalizeEachWord = (str: string): string => {
  return str.replace(/\b\w/g, char => char.toUpperCase());
}