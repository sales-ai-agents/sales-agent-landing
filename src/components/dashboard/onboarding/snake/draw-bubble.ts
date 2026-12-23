import { clamp, smoothstep, type Point, type Rect } from "./geometry";
import { isSmall, type Viewport } from "./paths";
import { SNAKE_COLORS } from "./palette";

export interface Speech {
  text: string;
  at: number;
  /** Seconds. */
  duration: number;
  offset: Point | null;
}

export interface BubbleParams {
  now: number;
  head: Point;
  speech: Speech;
  card: Rect;
  target: Rect;
  avoidTarget: boolean;
  zoom: number;
  viewport: Viewport;
  fontFamily: string;
}

const BUBBLE_HEIGHT = 34;
const BUBBLE_PADDING = 26;
const SCREEN_MARGIN = 8;
const HEAD_CLEARANCE = 24;

const candidateOffsets = (width: number): [number, number][] => [
  [0, -46],
  [0, 48],
  [width / 2 + 30, -8],
  [-width / 2 - 30, -8],
  [width / 2 + 8, -44],
  [-width / 2 - 8, -44],
  [width / 2 + 8, 46],
  [-width / 2 - 8, 46],
];

const overlap = (x: number, y: number, width: number, rect: Rect): number => {
  const ix = Math.min(x + width / 2, rect.left + rect.width) - Math.max(x - width / 2, rect.left);
  const iy =
    Math.min(y + BUBBLE_HEIGHT / 2, rect.top + rect.height) -
    Math.max(y - BUBBLE_HEIGHT / 2, rect.top);
  return ix > 0 && iy > 0 ? ix * iy : 0;
};

/** Least overlap with the card, target and head; near-ties go to the earlier, natural offset. */
function chooseOffset(params: BubbleParams, width: number): Point {
  const { head, viewport, zoom } = params;
  const halfWidth = width / 2;
  const halfHeight = BUBBLE_HEIGHT / 2;
  const scored = candidateOffsets(width).map(([baseX, baseY]) => {
    const dy = baseY * zoom;
    const dx = baseX + Math.sign(baseX) * (zoom - 1) * 24;
    const x = clamp(
      head.x + dx,
      SCREEN_MARGIN + halfWidth,
      viewport.width - SCREEN_MARGIN - halfWidth
    );
    const y = clamp(
      head.y + dy,
      SCREEN_MARGIN + halfHeight,
      viewport.height - SCREEN_MARGIN - halfHeight
    );
    const nearestX = clamp(head.x, x - halfWidth, x + halfWidth);
    const nearestY = clamp(head.y, y - halfHeight, y + halfHeight);
    const toHead = Math.hypot(nearestX - head.x, nearestY - head.y);
    const clearance = HEAD_CLEARANCE * zoom;
    const penalty =
      overlap(x, y, width, params.card) +
      (params.avoidTarget ? overlap(x, y, width, params.target) * 0.7 : 0) +
      (toHead < clearance ? (clearance - toHead) * 400 : 0);
    return { x: x - head.x, y: y - head.y, penalty };
  });
  const best = scored.reduce((a, b) => (b.penalty < a.penalty - 1 ? b : a));
  return { x: best.x, y: best.y };
}

function drawTail(
  ctx: CanvasRenderingContext2D,
  head: Point,
  x: number,
  y: number,
  width: number,
  offset: Point
): void {
  const halfWidth = width / 2;
  const halfHeight = BUBBLE_HEIGHT / 2;
  ctx.beginPath();
  if (Math.abs(offset.y) > halfHeight + 6) {
    const direction = Math.sign(head.y - y);
    const tipX = clamp(head.x, x - halfWidth + 16, x + halfWidth - 16);
    ctx.moveTo(tipX - 6, y + direction * (halfHeight - 1));
    ctx.lineTo(tipX + (head.x - tipX) * 0.2, y + direction * (halfHeight + 7));
    ctx.lineTo(tipX + 6, y + direction * (halfHeight - 1));
  } else {
    const side = Math.sign(head.x - x);
    ctx.moveTo(x + side * (halfWidth - 1), y - 5);
    ctx.lineTo(x + side * (halfWidth + 7), y);
    ctx.lineTo(x + side * (halfWidth - 1), y + 5);
  }
  ctx.fill();
}

/** Returns `false` once the line is over. */
export function drawBubble(ctx: CanvasRenderingContext2D, params: BubbleParams): boolean {
  const { speech, head, viewport, now } = params;
  const age = (now - speech.at) / 1000;
  if (age > speech.duration) return false;
  if (age < 0) return true;
  ctx.font = `600 ${isSmall(viewport) ? 13 : 14}px ${params.fontFamily}`;
  const width = ctx.measureText(speech.text).width + BUBBLE_PADDING;
  const halfWidth = width / 2;
  const halfHeight = BUBBLE_HEIGHT / 2;
  const alpha =
    smoothstep(0, 0.14, age) * (1 - smoothstep(speech.duration - 0.3, speech.duration, age));
  if (!speech.offset || age < 0.05) speech.offset = chooseOffset(params, width);
  const offset = speech.offset;
  const x = clamp(
    head.x + offset.x,
    SCREEN_MARGIN + halfWidth,
    viewport.width - SCREEN_MARGIN - halfWidth
  );
  const y =
    clamp(
      head.y + offset.y,
      SCREEN_MARGIN + halfHeight,
      viewport.height - SCREEN_MARGIN - halfHeight
    ) +
    (1 - smoothstep(0, 0.2, age)) * 8;
  ctx.globalAlpha = alpha;
  ctx.shadowColor = SNAKE_COLORS.bubbleShadow;
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = SNAKE_COLORS.outline;
  ctx.beginPath();
  ctx.roundRect(x - halfWidth, y - halfHeight, width, BUBBLE_HEIGHT, 17);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  drawTail(ctx, head, x, y, width, offset);
  ctx.fillStyle = SNAKE_COLORS.brand;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(speech.text, x, y + 1);
  ctx.globalAlpha = 1;
  return true;
}
