export const SANTA_LINE_SLUG = "liniya-santa-klausa";

export const SANTA_LINE_PUBLISHED_AT = "2026-12-20";

export const SANTA_LINE_UPDATED_AT = "2026-12-26";

export const SANTA_LINE_PHONE = "+380734990218";

export const SANTA_LINE_LOCAL = "073 499 02 18";

export const SANTA_LINE_INTERNATIONAL = "+380 73 499 02 18";

const NO_BREAK_SPACE = "\u00a0";

const keepTogether = (value: string): string => value.split(" ").join(NO_BREAK_SPACE);

export const SANTA_LINE_LOCAL_NOWRAP = keepTogether(SANTA_LINE_LOCAL);

export const SANTA_LINE_INTERNATIONAL_NOWRAP = keepTogether(SANTA_LINE_INTERNATIONAL);

export const SANTA_LINE_KEYWORDS: readonly string[] = [
  SANTA_LINE_LOCAL,
  SANTA_LINE_INTERNATIONAL,
  "0734990218",
  SANTA_LINE_PHONE,
];
