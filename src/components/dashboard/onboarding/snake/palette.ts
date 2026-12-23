export type Rgb = readonly [number, number, number];

const hexToRgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

export const mixRgb = (from: Rgb, to: Rgb, amount: number): Rgb => [
  Math.round(from[0] + (to[0] - from[0]) * amount),
  Math.round(from[1] + (to[1] - from[1]) * amount),
  Math.round(from[2] + (to[2] - from[2]) * amount),
];

export const rgbString = (color: Rgb): string => `rgb(${color[0]},${color[1]},${color[2]})`;

/** Must match `--primary` and the logo. */
const BRAND = "#005bff";
const BRAND_RGB = hexToRgb(BRAND);

export const brandAlpha = (alpha: number): string =>
  `rgba(${BRAND_RGB[0]},${BRAND_RGB[1]},${BRAND_RGB[2]},${alpha})`;

export const SNAKE_COLORS = {
  brand: BRAND,
  head: BRAND_RGB,
  tail: hexToRgb("#86acff"),
  white: hexToRgb("#ffffff"),
  outline: "#fff",
  headLight: "#3a75ff",
  headDark: "#0d47db",
  ink: "#0b1b4d",
  nostril: "rgba(5,20,80,.55)",
  tongue: "#ff4664",
  mouth: "#d92b4b",
  heart: "#ff4664",
  backLight: "rgba(255,255,255,.2)",
  bars: "rgba(255,255,255,.95)",
  bubbleShadow: "rgba(11,27,77,.28)",
  tileShadow: brandAlpha(0.5),
} as const;

export const bodyShadow = (alpha: number): string => `rgba(8,20,70,${alpha})`;
