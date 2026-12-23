export const LOGO_VIEW_BOX = { width: 39, height: 40 } as const;

export const LOGO_TILE = { width: 38.67, height: 39.82, radius: 7.5 } as const;

export const LOGO_ARC_PATH =
  "M26.58 28.64C24.58 30.55 21.62 31.41 18.67 31.41C12.46 31.41 7.02 26.02 7.02 19.66C7.02 13.31 12.05 8.16 18.26 8.16C24.46 8.16 19.86 8.16 26.76 8.16";

export const LOGO_ARC_WIDTH = 3.75;

export const LOGO_DOT = { cx: 28.07, cy: 27.9, r: 3.59 } as const;

export const LOGO_BAR_WIDTH = 3.1;

/** `[x, top, bottom]` of each voice bar. */
export const LOGO_BARS = [
  [15.25, 17.38, 21.95],
  [20.15, 15.42, 23.91],
  [25.05, 17.38, 21.95],
] as const;

/** Rendered by `LogoMark`; the engine flies into the home mark and hides its parts meanwhile. */
export const SNAKE_HOME_SELECTOR = "[data-snake-home]";
export const SNAKE_PARTS_SELECTOR = "[data-snake-part]";
export const SNAKE_ARC_SELECTOR = '[data-snake-part="arc"]';
