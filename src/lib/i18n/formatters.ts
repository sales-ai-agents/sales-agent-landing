import { formatDistanceToNow, type Locale as DateFnsLocale } from "date-fns";
import { enGB, uk } from "date-fns/locale";

import { parseServerDate } from "@/lib/utils";
import { LOCALE_META, type AppLocale } from "./config";

const EMPTY_VALUE = "—";
const MINUTES_PER_HOUR = 60;
const MINUTES_PER_DAY = 24 * MINUTES_PER_HOUR;
const USD_FRACTION_DIGITS = 2;

type DurationUnit = "day" | "hour" | "minute";

export const DATE_FNS_LOCALES: Readonly<Record<AppLocale, DateFnsLocale>> = { uk, en: enGB };

const validTimeZones = new Set<string>();

const resolveTimeZone = (timeZone: string | null | undefined): string | undefined => {
  if (!timeZone) return undefined;
  if (validTimeZones.has(timeZone)) return timeZone;

  try {
    new Intl.DateTimeFormat(undefined, { timeZone });
    validTimeZones.add(timeZone);
    return timeZone;
  } catch {
    return undefined;
  }
};

const formatUnit = (intl: string, unit: DurationUnit, value: number): string =>
  new Intl.NumberFormat(intl, { style: "unit", unit, unitDisplay: "short" }).format(value);

const formatNumber = (intl: string, value: number): string => value.toLocaleString(intl);

const formatUsd = (intl: string, amount: number): string =>
  `$${amount.toLocaleString(intl, {
    minimumFractionDigits: USD_FRACTION_DIGITS,
    maximumFractionDigits: USD_FRACTION_DIGITS,
  })}`;

const formatTimeSaved = (intl: string, minutes: number): string => {
  const hours = Math.floor(minutes / MINUTES_PER_HOUR);
  const remainder = Math.round(minutes % MINUTES_PER_HOUR);
  const minutesPart = formatUnit(intl, "minute", remainder);
  return hours > 0 ? `${formatUnit(intl, "hour", hours)} ${minutesPart}` : minutesPart;
};

const formatSlaMinutes = (intl: string, minutes: number): string => {
  const total = Math.abs(Math.round(minutes));
  if (total < MINUTES_PER_HOUR) return formatUnit(intl, "minute", total);

  const days = Math.floor(total / MINUTES_PER_DAY);
  const hours = Math.floor((total % MINUTES_PER_DAY) / MINUTES_PER_HOUR);
  const remainder = total % MINUTES_PER_HOUR;

  const parts: string[] = [];
  if (days > 0) parts.push(formatUnit(intl, "day", days));
  if (hours > 0) parts.push(formatUnit(intl, "hour", hours));
  if (remainder > 0 && days === 0) parts.push(formatUnit(intl, "minute", remainder));
  return parts.join(" ");
};

const formatDate = (
  intl: string,
  iso: string,
  options: Intl.DateTimeFormatOptions,
  timeZone?: string | null
): string => {
  const date = parseServerDate(iso);
  if (!date) return EMPTY_VALUE;
  return date.toLocaleString(intl, { ...options, timeZone: resolveTimeZone(timeZone) });
};

const formatRelativeTime = (locale: AppLocale, iso: string): string => {
  const date = parseServerDate(iso);
  if (!date) return EMPTY_VALUE;
  return formatDistanceToNow(date, { addSuffix: true, locale: DATE_FNS_LOCALES[locale] });
};

const DATE_SHORT: Intl.DateTimeFormatOptions = {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
};
const DATE_LONG: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };
const TIME: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit" };
const DATE_TIME: Intl.DateTimeFormatOptions = { ...DATE_SHORT, ...TIME, second: "2-digit" };
const MONTH_YEAR: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" };

export const createFormatters = (locale: AppLocale) => {
  const intl = LOCALE_META[locale].intl;

  return {
    number: (value: number): string => formatNumber(intl, value),
    usd: (amount: number): string => formatUsd(intl, amount),
    timeSaved: (minutes: number): string => formatTimeSaved(intl, minutes),
    minutes: (minutes: number): string => formatUnit(intl, "minute", Math.round(minutes)),
    slaMinutes: (minutes: number): string => formatSlaMinutes(intl, minutes),
    relativeTime: (iso: string): string => formatRelativeTime(locale, iso),
    dateShort: (iso: string, timeZone?: string | null): string =>
      formatDate(intl, iso, DATE_SHORT, timeZone),
    dateLong: (iso: string): string => formatDate(intl, iso, DATE_LONG),
    time: (iso: string, timeZone?: string | null): string => formatDate(intl, iso, TIME, timeZone),
    dateTime: (iso: string, timeZone?: string | null): string =>
      formatDate(intl, iso, DATE_TIME, timeZone),
    monthYear: (iso: string): string => formatDate(intl, iso, MONTH_YEAR),
  };
};

export type Formatters = ReturnType<typeof createFormatters>;
