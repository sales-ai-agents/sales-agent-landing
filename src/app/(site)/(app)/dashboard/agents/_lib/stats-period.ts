import type { FilterOption } from "@/components/dashboard";

export const DEFAULT_STATS_PERIOD_DAYS = 7;

export const STATS_PERIOD_OPTIONS: FilterOption[] = [
  { value: 7, label: "7 днів" },
  { value: 30, label: "30 днів" },
  { value: 90, label: "90 днів" },
];
