import { FULL_TURN, smoothstep, type Point } from "./geometry";
import { brandAlpha, SNAKE_COLORS } from "./palette";
import type { SnakeMood } from "./types";

export const PET_DURATION_MS = 2200;
const BLINK_PERIOD_SECONDS = 4.3;
const BLINK_SECONDS = 0.14;
const TONGUE_PERIOD_SECONDS = 3.1;
const RESTING_PUPILS: Point = { x: 0.8, y: 0 };

export interface HeadParams {
  now: number;
  /** Seconds since the snake parked, or -1 while it is moving. */
  parkedFor: number;
  position: Point;
  angle: number;
  scale: number;
  hissing: boolean;
  hissAge: number;
  sleeping: boolean;
  awake: boolean;
  petAt: number;
  mood: SnakeMood;
  headset: boolean;
  /** Where the pupils look, -1..1 on both axes. */
  pupils: Point | null;
  fontFamily: string;
}

const isLoved = (params: HeadParams): boolean =>
  Boolean(params.petAt) && params.now - params.petAt < PET_DURATION_MS;

function drawListening(ctx: CanvasRenderingContext2D, parkedFor: number): void {
  for (const offset of [0, 0.5]) {
    const cycle = (parkedFor * 0.7 + offset) % 1;
    ctx.strokeStyle = brandAlpha((1 - cycle) * 0.6);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20 + cycle * 26, 0, FULL_TURN);
    ctx.stroke();
  }
}

function tongueLength(params: HeadParams): number {
  if (params.hissing) return 0.6 + 0.4 * Math.abs(Math.sin(params.hissAge * 22));
  const phase = (params.now / 1000) % TONGUE_PERIOD_SECONDS;
  if (!params.sleeping && phase < 0.62) return Math.abs(Math.sin((phase / 0.31) * Math.PI));
  return 0;
}

function drawTongue(ctx: CanvasRenderingContext2D, now: number, flick: number): void {
  const length = 17 * flick;
  const wave = Math.sin(now / 38) * 2.4 * flick;
  ctx.strokeStyle = SNAKE_COLORS.tongue;
  ctx.lineWidth = 1.7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(16, 0);
  ctx.quadraticCurveTo(18 + length * 0.5, wave, 20 + length * 0.7, wave * 0.6);
  ctx.lineTo(20 + length, wave - 3.2 * flick);
  ctx.moveTo(20 + length * 0.7, wave * 0.6);
  ctx.lineTo(20 + length, wave + 3.2 * flick);
  ctx.stroke();
}

function drawOpenMouth(ctx: CanvasRenderingContext2D, open: number): void {
  ctx.fillStyle = SNAKE_COLORS.outline;
  ctx.beginPath();
  ctx.ellipse(13 + 5 * open, 0, 9.6, 9.2, 0, 0, FULL_TURN);
  ctx.fill();
  ctx.fillStyle = SNAKE_COLORS.mouth;
  ctx.beginPath();
  ctx.ellipse(13 + 5 * open, 0, 8, 7.4, 0, 0, FULL_TURN);
  ctx.fill();
  ctx.fillStyle = SNAKE_COLORS.outline;
  for (const y of [-4.2, 4.2]) {
    ctx.beginPath();
    ctx.moveTo(15, y - 1.7);
    ctx.lineTo(15 + 7.5 * open, y);
    ctx.lineTo(15, y + 1.7);
    ctx.fill();
  }
}

function traceSkull(ctx: CanvasRenderingContext2D, snout: number): void {
  ctx.beginPath();
  ctx.moveTo(-15, -5.6);
  ctx.bezierCurveTo(-10, -6, -9, -12.6, -1, -12.4);
  ctx.bezierCurveTo(7, -12.2, 13 + snout, -9, 17 + snout, -5.4);
  ctx.bezierCurveTo(20 + snout, -2.4, 20 + snout, 2.4, 17 + snout, 5.4);
  ctx.bezierCurveTo(13 + snout, 9, 7, 12.2, -1, 12.4);
  ctx.bezierCurveTo(-9, 12.6, -10, 6, -15, 5.6);
}

function drawSkull(ctx: CanvasRenderingContext2D, snout: number): void {
  traceSkull(ctx, snout);
  ctx.strokeStyle = SNAKE_COLORS.outline;
  ctx.lineWidth = 3.6;
  ctx.lineJoin = "round";
  ctx.stroke();
  const gradient = ctx.createLinearGradient(0, -12, 0, 12);
  gradient.addColorStop(0, SNAKE_COLORS.headLight);
  gradient.addColorStop(0.5, SNAKE_COLORS.brand);
  gradient.addColorStop(1, SNAKE_COLORS.headDark);
  ctx.fillStyle = gradient;
  traceSkull(ctx, snout);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = SNAKE_COLORS.nostril;
  for (const y of [-2.1, 2.1]) {
    ctx.beginPath();
    ctx.arc(16.2 + snout, y, 0.85, 0, FULL_TURN);
    ctx.fill();
  }
}

function drawHeadset(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = SNAKE_COLORS.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-4.5, -12);
  ctx.quadraticCurveTo(-7, 0, -4.5, 12);
  ctx.stroke();
  ctx.fillStyle = SNAKE_COLORS.ink;
  for (const y of [-13, 13]) {
    ctx.beginPath();
    ctx.ellipse(-3.5, y, 4.6, 3.2, 0, 0, FULL_TURN);
    ctx.fill();
  }
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-1, 14);
  ctx.quadraticCurveTo(11, 17, 17, 10);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(17.4, 9.4, 2, 0, FULL_TURN);
  ctx.fill();
}

/** Arc start and end, in multiples of π. */
const EYELIDS = {
  smiling: { upper: [1.1, 1.9], lower: [0.1, 0.9] },
  shut: { upper: [0.15, 0.85], lower: [1.15, 1.85] },
} as const;

function drawClosedEye(ctx: CanvasRenderingContext2D, y: number, loved: boolean): void {
  const [start, end] = EYELIDS[loved ? "smiling" : "shut"][y < 0 ? "upper" : "lower"];
  ctx.strokeStyle = SNAKE_COLORS.outline;
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(4.6, y + (loved ? 1.2 : -1) * Math.sign(y), 3.4, start * Math.PI, end * Math.PI);
  ctx.stroke();
}

function drawEyes(ctx: CanvasRenderingContext2D, params: HeadParams, loved: boolean): void {
  const blink = (params.now / 1000) % BLINK_PERIOD_SECONDS;
  const shut =
    params.sleeping || loved
      ? 1
      : blink < BLINK_SECONDS
        ? Math.sin((blink / BLINK_SECONDS) * Math.PI)
        : 0;
  const pupils = params.parkedFor >= 0 && params.pupils ? params.pupils : RESTING_PUPILS;
  const wide = params.hissing || (params.awake && params.hissAge < 1.4) ? 1.18 : 1;
  for (const y of [-6.6, 6.6]) {
    if (shut > 0.8) {
      drawClosedEye(ctx, y, loved);
      continue;
    }
    ctx.fillStyle = SNAKE_COLORS.outline;
    ctx.beginPath();
    ctx.ellipse(4.6, y, 4.5 * wide, 4.5 * wide * (1 - shut), 0, 0, FULL_TURN);
    ctx.fill();
    if (shut >= 0.4) continue;
    ctx.fillStyle = SNAKE_COLORS.ink;
    ctx.beginPath();
    ctx.arc(4.6 + pupils.x * 1.9, y + pupils.y * 1.9, params.hissing ? 1.5 : 2.35, 0, FULL_TURN);
    ctx.fill();
    ctx.fillStyle = SNAKE_COLORS.outline;
    ctx.beginPath();
    ctx.arc(4.1 + pupils.x * 1.9, y + pupils.y * 1.9 - 0.8, 0.75, 0, FULL_TURN);
    ctx.fill();
  }
}

function drawSleepZs(ctx: CanvasRenderingContext2D, params: HeadParams): void {
  const { position, now } = params;
  for (let i = 0; i < 3; i++) {
    const cycle = (now / 2600 + i / 3) % 1;
    ctx.globalAlpha = Math.sin(cycle * Math.PI);
    ctx.fillStyle = SNAKE_COLORS.brand;
    ctx.strokeStyle = SNAKE_COLORS.outline;
    ctx.lineWidth = 4;
    ctx.font = `600 ${10 + cycle * 9}px ${params.fontFamily}`;
    const x = position.x + 14 + cycle * 16 + Math.sin(cycle * 7) * 4;
    const y = position.y - 20 - cycle * 36;
    ctx.strokeText("z", x, y);
    ctx.fillText("z", x, y);
    ctx.globalAlpha = 1;
  }
}

function drawHearts(ctx: CanvasRenderingContext2D, params: HeadParams): void {
  const { position, now, petAt } = params;
  for (let i = 0; i < 4; i++) {
    const cycle = ((now - petAt) / 1500 + i / 4) % 1;
    ctx.globalAlpha = Math.sin(cycle * Math.PI);
    ctx.fillStyle = SNAKE_COLORS.heart;
    ctx.font = `${11 + cycle * 8}px system-ui, sans-serif`;
    ctx.fillText(
      "♥",
      position.x + Math.sin(i * 2.1 + cycle * 4) * 20,
      position.y - 18 - cycle * 34
    );
    ctx.globalAlpha = 1;
  }
}

function drawHissLines(ctx: CanvasRenderingContext2D, params: HeadParams): void {
  const { position, angle, scale, hissAge } = params;
  for (let i = 0; i < 5; i++) {
    const cycle = (hissAge * 2.4 + i / 5) % 1;
    const direction = angle + (i - 2) * 0.24;
    const radius = 30 * scale + cycle * 22;
    ctx.globalAlpha = (1 - cycle) * (1 - smoothstep(0.6, 1, hissAge));
    ctx.strokeStyle = SNAKE_COLORS.brand;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(
      position.x + Math.cos(direction) * radius,
      position.y + Math.sin(direction) * radius
    );
    ctx.lineTo(
      position.x + Math.cos(direction) * (radius + 8),
      position.y + Math.sin(direction) * (radius + 8)
    );
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

export function drawHead(ctx: CanvasRenderingContext2D, params: HeadParams): void {
  const loved = isLoved(params);
  const open = params.hissing
    ? Math.sin((Math.min(1, params.hissAge / 0.12) * Math.PI) / 2) *
      (1 - smoothstep(0.7, 1.05, params.hissAge))
    : 0;
  ctx.save();
  ctx.translate(params.position.x, params.position.y);
  ctx.rotate(params.angle);
  ctx.scale(params.scale, params.scale);
  ctx.translate(5, 0);
  if (params.mood === "listen" && params.parkedFor >= 0) drawListening(ctx, params.parkedFor);
  const flick = tongueLength(params);
  if (flick > 0.05) drawTongue(ctx, params.now, flick);
  if (open > 0.02) drawOpenMouth(ctx, open);
  drawSkull(ctx, -4 * open);
  if (params.headset) drawHeadset(ctx);
  drawEyes(ctx, params, loved);
  ctx.restore();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (params.sleeping && params.parkedFor > 0.6) drawSleepZs(ctx, params);
  if (loved) drawHearts(ctx, params);
  if (params.hissing) drawHissLines(ctx, params);
}
