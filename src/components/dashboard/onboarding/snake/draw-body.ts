import { gaussian, type Point } from "./geometry";
import { bodyShadow, mixRgb, rgbString, SNAKE_COLORS, type Rgb } from "./palette";

export interface BodyParams {
  points: Point[];
  widthAt: (index: number) => number;
  /** How much of the point is already (or still) the arc of the logo, 0..1. */
  markAt: (index: number) => number;
  maxWidth: number;
  /** Position of the light running from the head to the tail, 0..1, or -1 when there is none. */
  shimmer: number;
}

export interface BarsParams {
  points: Point[];
  widthAt: (index: number) => number;
  markAt: (index: number) => number;
  maxWidth: number;
  count: number;
  talking: boolean;
  now: number;
}

const POINT_SPACING = 3;
const SEGMENT_POINTS = 4;
const MAX_BARS = 12;

export interface BodyWidthParams {
  count: number;
  maxWidth: number;
  /** 0..1 while the snake is growing out of the corner. */
  grow: number;
  breath: number;
  swell: Float32Array;
  /** Position of a swallowed bite along the body, 0..1, or -1. */
  gulp: number;
  markAt: (index: number) => number;
  markWidth: number;
}

export function bodyWidth(params: BodyWidthParams, index: number): number {
  const { count, maxWidth, grow, breath, swell, gulp, markWidth } = params;
  const length = (count - 1) * POINT_SPACING;
  const fromTail = index * POINT_SPACING;
  const fromHead = (count - 1 - index) * POINT_SPACING;
  let width =
    maxWidth *
    (0.35 + 0.65 * grow) *
    Math.min(1, 0.12 + 0.88 * Math.pow(fromTail / (length * 0.52 + 1), 0.72)) *
    (1 - 0.3 * gaussian(fromHead - 20, 26));
  width *= 1 + breath * 0.045 * gaussian(fromHead - length * 0.45, length * 0.3) + swell[index];
  if (gulp >= 0) width *= 1 + 0.6 * gaussian(fromHead - gulp * length, 20);
  const mark = params.markAt(index);
  if (mark > 0) width += (markWidth - width) * mark;
  return width;
}

export function drawShadow(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  width: number,
  fade: number
): void {
  ctx.strokeStyle = bodyShadow(0.13 * (1 - fade));
  ctx.beginPath();
  points.forEach((p, i) => (i ? ctx.lineTo(p.x + 2, p.y + 6) : ctx.moveTo(p.x + 2, p.y + 6)));
  ctx.lineWidth = width * 0.85;
  ctx.stroke();
}

function segmentColor(position: number, shimmer: number, mark: number): Rgb {
  let color = mixRgb(SNAKE_COLORS.tail, SNAKE_COLORS.head, Math.pow(position, 0.6));
  if (shimmer >= 0) {
    const distance = Math.abs(position - (1 - shimmer));
    if (distance < 0.09) color = mixRgb(color, SNAKE_COLORS.white, (1 - distance / 0.09) * 0.55);
  }
  if (mark > 0) color = mixRgb(color, SNAKE_COLORS.white, mark);
  return color;
}

function strokeOutline(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  from: number,
  to: number
): void {
  ctx.beginPath();
  ctx.moveTo(points[from].x, points[from].y);
  for (let k = from + 1; k <= to; k++) ctx.lineTo(points[k].x, points[k].y);
  ctx.stroke();
}

function strokeBackLight(
  ctx: CanvasRenderingContext2D,
  points: Point[],
  from: number,
  to: number,
  width: number
): void {
  ctx.strokeStyle = SNAKE_COLORS.backLight;
  ctx.lineWidth = width * 0.3;
  ctx.beginPath();
  const shift = width * 0.17;
  for (let k = from; k <= to; k++) {
    const a = points[k - 1];
    const b = points[k];
    if (k === from) ctx.moveTo(a.x - shift * 0.6, a.y - shift);
    ctx.lineTo(b.x - shift * 0.6, b.y - shift);
  }
  ctx.stroke();
}

/** Short pieces with their own white edge: where the body crosses itself, the top stays clear. */
export function drawBody(ctx: CanvasRenderingContext2D, params: BodyParams): void {
  const { points, widthAt, markAt, shimmer } = params;
  const count = points.length;
  for (let i = 0; i < count - 1; i += SEGMENT_POINTS) {
    const j = Math.min(count - 1, i + SEGMENT_POINTS);
    const middle = (i + j) >> 1;
    const position = (i + j) / 2 / (count - 1);
    const width = widthAt(middle);
    const mark = markAt(middle);
    ctx.lineCap = i ? "butt" : "round";
    ctx.strokeStyle = SNAKE_COLORS.outline;
    ctx.lineWidth = width + 3.6 * (1 - mark);
    strokeOutline(ctx, points, i, j);
    const color = rgbString(segmentColor(position, shimmer, mark));
    ctx.lineCap = "round";
    const from = Math.max(1, i - 1);
    for (let k = from; k <= j; k++) {
      ctx.strokeStyle = color;
      ctx.lineWidth = widthAt(k);
      ctx.beginPath();
      ctx.moveTo(points[k - 1].x, points[k - 1].y);
      ctx.lineTo(points[k].x, points[k].y);
      ctx.stroke();
    }
    if (width > 5 && mark < 0.5) strokeBackLight(ctx, points, from, j, width);
  }
}

export function drawBackBars(ctx: CanvasRenderingContext2D, params: BarsParams): void {
  const { points, widthAt, markAt, maxWidth, talking, now } = params;
  const count = points.length;
  for (let j = 0; j < Math.min(MAX_BARS, params.count); j++) {
    const i =
      count - 1 - Math.round((maxWidth * 1.75 + j * (maxWidth * 0.62 + 2.4)) / POINT_SPACING);
    if (i < 6) break;
    if (markAt(i) > 0.4) continue;
    const a = points[i - 1];
    const b = points[i + 1];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const length = Math.hypot(tx, ty) || 1;
    let half = widthAt(i) * 0.29 * (j % 3 === 1 ? 1.15 : 0.8);
    if (talking) half *= 0.6 + Math.abs(Math.sin((now / 1000) * (6 + (j % 4) * 1.7) + j)) * 0.65;
    ctx.strokeStyle = SNAKE_COLORS.bars;
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(1.6, maxWidth * 0.16);
    ctx.beginPath();
    ctx.moveTo(points[i].x - (ty / length) * half, points[i].y + (tx / length) * half);
    ctx.lineTo(points[i].x + (ty / length) * half, points[i].y - (tx / length) * half);
    ctx.stroke();
  }
}
