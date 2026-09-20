import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/**
 * Format currency to Vietnamese Dong (e.g. 240.000 ₫)
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount) || amount === undefined || amount === null) {
    return "0 ₫";
  }
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  })
    .format(amount)
    .replace("VND", "₫");
}

/**
 * Format session start and end time into format: "18:00 - 20:00 (2.0h)"
 */
export function formatSessionTime(startTime: string, endTime: string): {
  timeRange: string;
  durationText: string;
  formattedDisplay: string;
} {
  try {
    const start = new Date(startTime);
    const end = new Date(endTime);

    const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);

    const startH = pad(start.getHours());
    const startM = pad(start.getMinutes());
    const endH = pad(end.getHours());
    const endM = pad(end.getMinutes());

    const diffHours = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
    const durationFormatted =
      Number.isInteger(diffHours) ? `${diffHours}.0h` : `${diffHours.toFixed(1)}h`;

    const timeRange = `${startH}:${startM} - ${endH}:${endM}`;
    const formattedDisplay = `${timeRange} (${durationFormatted})`;

    return {
      timeRange,
      durationText: durationFormatted,
      formattedDisplay,
    };
  } catch {
    return {
      timeRange: "--:-- - --:--",
      durationText: "0h",
      formattedDisplay: "--:-- - --:-- (0h)",
    };
  }
}

/**
 * Returns formatted Vietnamese day for header display
 */
export function getVietnameseHeaderDate(): string {
  const now = new Date();
  const days = [
    "Chủ Nhật",
    "Thứ Hai",
    "Thứ Ba",
    "Thứ Tư",
    "Thứ Năm",
    "Thứ Sáu",
    "Thứ Bảy",
  ];
  const dayName = days[now.getDay()];
  const pad = (n: number) => (n < 10 ? `0${n}` : `${n}`);
  const dateStr = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()}`;
  return `${dayName}, ${dateStr}`;
}
