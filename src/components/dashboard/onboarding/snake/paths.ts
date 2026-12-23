import {
  angleBetween,
  clamp,
  createTrack,
  point,
  pointAt,
  resample,
  roundedRectRing,
  smoothstep,
  wrapAngle,
  type Box,
  type Point,
  type Rect,
} from "./geometry";

export interface Viewport {
  width: number;
  height: number;
}

/** A line the head follows; the last `ringLength` pixels are the coil it ends in. */
export interface Guide {
  points: Point[];
  ringLength: number;
}

export type ApproachStyle = "" | "swing" | "loop";

const SMALL_VIEWPORT_WIDTH = 640;
const STEER_STEP = 4;
const STEER_MAX_STEPS = 1400;
const GUIDE_STEP = 6;

export const isSmall = (viewport: Viewport): boolean => viewport.width < SMALL_VIEWPORT_WIDTH;

export const maxBodyWidth = (viewport: Viewport, zoom: number): number =>
  (isSmall(viewport) ? 12 : 14.5) * zoom;

export const neckLength = (viewport: Viewport, zoom: number): number =>
  (isSmall(viewport) ? 66 : 84) * (1 + (zoom - 1) * 0.75);

export const stageBodyLength = (viewport: Viewport): number => {
  if (!isSmall(viewport)) return 640;
  return viewport.height < 710 ? 470 : 535;
};

export const stepBodyLength = (viewport: Viewport, stepIndex: number): number =>
  (isSmall(viewport) ? 215 : 300) + Math.min(stepIndex, 9) * (isSmall(viewport) ? 9 : 14);

export const guideOf = (points: Point[]): Guide => ({ points, ringLength: 0 });

/** The head chases a point a little ahead on the guide with a limited turn rate and a sway. */
export function steer(
  viewport: Viewport,
  start: Point,
  startAngle: number,
  guide: Guide,
  sway: number,
  turnScale: number
): Point[] {
  const small = isSmall(viewport);
  const track = createTrack(guide.points);
  const path: Point[] = [];
  const turnRadius = (small ? 21 : 25) * turnScale;
  const end = guide.points[guide.points.length - 1];
  const phase = Math.random() * 6;
  let { x, y } = start;
  let angle = startAngle;
  let along = 0;
  let travelled = 0;
  let closest = 1e9;
  for (let i = 0; i < STEER_MAX_STEPS; i++) {
    const lookAhead = track.length - along < guide.ringLength ? 17 : (small ? 30 : 38) * turnScale;
    let aim = pointAt(track, along);
    const isBehind = (): boolean => {
      const distance = Math.hypot(aim.x - x, aim.y - y);
      if (distance < lookAhead) return true;
      const offAngle = Math.abs(wrapAngle(Math.atan2(aim.y - y, aim.x - x) - angle));
      return distance < turnRadius * 2.1 && offAngle > 1.25;
    };
    while (along < track.length && isBehind()) {
      along += 4;
      aim = pointAt(track, along);
    }
    const toEnd = Math.hypot(end.x - x, end.y - y);
    if (along >= track.length) {
      const facingAway = Math.abs(wrapAngle(Math.atan2(end.y - y, end.x - x) - angle)) > 1.5;
      if (
        toEnd < 6 ||
        (toEnd > closest + 1 && closest < 30) ||
        (facingAway && toEnd < turnRadius * 2.2)
      ) {
        break;
      }
      closest = Math.min(closest, toEnd);
    }
    const remaining = track.length - along + toEnd;
    const crawl =
      Math.sin(travelled / (small ? 26 : 32) + phase) *
      sway *
      smoothstep(0, 60, travelled) *
      smoothstep(20, 160, remaining);
    const wanted = Math.atan2(aim.y - y, aim.x - x) + crawl;
    const maxTurn = STEER_STEP / turnRadius;
    angle += clamp(wrapAngle(wanted - angle), -maxTurn, maxTurn);
    x += Math.cos(angle) * STEER_STEP;
    y += Math.sin(angle) * STEER_STEP;
    travelled += STEER_STEP;
    path.push(point(x, y));
  }
  return path;
}

/** A coil round a box that ends on the side closest to `toward`. */
export function coil(
  viewport: Viewport,
  rect: Rect,
  offset: number,
  from: Point,
  length: number,
  toward: Point
): Point[] {
  const margin = isSmall(viewport) ? 9 : 8;
  let x = rect.left - offset;
  let y = rect.top - offset;
  let width = rect.width + offset * 2;
  let height = rect.height + offset * 2;
  if (x < margin) {
    width -= margin - x;
    x = margin;
  }
  if (x + width > viewport.width - margin) width = viewport.width - margin - x;
  if (y < margin) {
    height -= margin - y;
    y = margin;
  }
  if (y + height > viewport.height - margin) height = viewport.height - margin - y;
  const ring = roundedRectRing(x, y, width, height, Math.min(height / 2, 42));
  const count = ring.length;
  const covered = Math.min(Math.round(count * 0.86), Math.round((length * 0.95) / 4));
  let endIndex = 0;
  let nearest = 1e12;
  ring.forEach((p, i) => {
    const distance = (p.x - toward.x) ** 2 + (p.y - toward.y) ** 2;
    if (distance < nearest) {
      nearest = distance;
      endIndex = i;
    }
  });
  const around = (direction: number): Point[] => {
    const points: Point[] = [];
    for (let i = covered; i >= 0; i--) {
      points.push(ring[(((endIndex - direction * i) % count) + count) % count]);
    }
    return points;
  };
  const clockwise = around(1);
  const counterClockwise = around(-1);
  const distanceFrom = (points: Point[]): number =>
    Math.hypot(points[0].x - from.x, points[0].y - from.y);
  return distanceFrom(clockwise) <= distanceFrom(counterClockwise) ? clockwise : counterClockwise;
}

export function approach(
  viewport: Viewport,
  from: Point,
  ring: Point[],
  style: ApproachStyle
): Guide {
  const { width, height } = viewport;
  const end = ring[0];
  const dx = end.x - from.x;
  const dy = end.y - from.y;
  const distance = Math.hypot(dx, dy) || 1;
  const nx = -dy / distance;
  const ny = dx / distance;
  const waypoints = [from];
  const cx = clamp(from.x + dx * 0.5, 60, width - 60);
  const cy = clamp(from.y + dy * 0.5, 60, height - 60);
  if (style === "swing") {
    for (const t of [0.25, 0.5, 0.75]) {
      const bulge = Math.sin(t * Math.PI);
      waypoints.push(
        point(
          clamp(from.x + dx * t + nx * bulge * distance * 0.28, 24, width - 24),
          clamp(from.y + dy * t + ny * bulge * distance * 0.28, 24, height - 24)
        )
      );
    }
  }
  if (style === "loop" && distance > 150) {
    const radius = isSmall(viewport) ? 30 : 44;
    for (let i = 0; i <= 14; i++) {
      const angle = Math.atan2(-ny, -nx) + (i / 14) * Math.PI * 2;
      waypoints.push(
        point(
          cx + nx * radius + Math.cos(angle) * radius,
          cy + ny * radius + Math.sin(angle) * radius
        )
      );
    }
  }
  const all = waypoints.concat([end]);
  const points: Point[] = [];
  for (let i = 1; i < all.length; i++) {
    const a = all[i - 1];
    const b = all[i];
    const parts = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / GUIDE_STEP));
    for (let k = 0; k < parts; k++) {
      points.push(point(a.x + ((b.x - a.x) * k) / parts, a.y + ((b.y - a.y) * k) / parts));
    }
  }
  return { points: points.concat(ring), ringLength: createTrack(ring).length };
}

export function exitPath(viewport: Viewport, from: Point, length: number): Point[] {
  const exits: [number, number, number][] = [
    [from.x, -1, 0],
    [viewport.width - from.x, 1, 0],
    [from.y, 0, -1],
    [viewport.height - from.y, 0, 1],
  ];
  const [distance, dx, dy] = exits.reduce((best, exit) => (exit[0] < best[0] ? exit : best));
  const total = distance + length + 50;
  const points: Point[] = [];
  for (let i = 0; i <= total; i += GUIDE_STEP) points.push(point(from.x + dx * i, from.y + dy * i));
  return points;
}

export function stagePath(viewport: Viewport, card: Box): Point[] {
  const small = isSmall(viewport);
  const x0 = Math.max(20, card.left - (small ? 0 : 34));
  const x1 = Math.min(viewport.width - 20, card.right + (small ? 0 : 34));
  const top = card.top;
  const up = Math.max(34, top - (small ? 98 : 112));
  const width = x1 - x0;
  const points = [point(x1, top + 96), point(x1, top + 40), point(x1 - 8, top - 8)];
  for (let i = 1; i <= 9; i++) {
    const t = i / 10;
    points.push(point(x1 - 8 - (width - 26) * t, top - 14 + Math.sin(t * Math.PI * 3) * 9));
  }
  const middle = (top - 14 + up) / 2;
  const half = (top - 14 - up) / 2;
  for (let i = 0; i <= 6; i++) {
    const angle = Math.PI / 2 + (Math.PI * i) / 6;
    points.push(
      point(x0 + 18 + half * 0.9 + Math.cos(angle) * half * 0.95, middle + Math.sin(angle) * half)
    );
  }
  points.push(point(x0 + width * 0.42, up + 4), point(x0 + width * 0.56, up + 10));
  return resample(points, GUIDE_STEP);
}

export function peekPath(viewport: Viewport, card: Box): Point[] {
  const small = isSmall(viewport);
  const x = card.left + card.width * (small ? 0.72 : 0.74);
  const room = Math.min(card.top - 8, small ? 58 : 74);
  return resample(
    [
      point(x, card.bottom - 30),
      point(x + 14, card.top + card.height * 0.6),
      point(x - 14, card.top + card.height * 0.3),
      point(x, card.top + 20),
      point(x, card.top - Math.max(14, room - 16)),
    ],
    GUIDE_STEP
  );
}

/** Straighter than `peekPath`; used when the snake comes back after running away. */
export function peekReturnPath(viewport: Viewport, card: Box): Point[] {
  const x = card.left + card.width * 0.72;
  const room = Math.min(card.top - 8, isSmall(viewport) ? 58 : 74);
  return resample(
    [
      point(x, card.bottom - 30),
      point(x, card.top + 20),
      point(x, card.top - Math.max(14, room - 16)),
    ],
    GUIDE_STEP
  );
}

/** Climbs from below the card, so the tail never lies on the text. */
export function climbOntoButton(
  viewport: Viewport,
  head: Point,
  card: Box,
  button: Rect,
  coilOffset: number,
  length: number
): Point[] {
  const y = Math.min(viewport.height - 16, card.bottom + 34);
  const fromRight = head.x > card.left + card.width * 0.5;
  const x0 = fromRight
    ? Math.min(viewport.width - 14, card.right + 40)
    : clamp(card.left + 20, 14, viewport.width);
  const start = point(button.left + button.width * 0.5, y);
  const ring = coil(
    viewport,
    button,
    coilOffset,
    start,
    length,
    point(button.left + button.width * 0.3, button.top - 20)
  );
  const lead = resample(
    [point(x0, y + 6), point((x0 + start.x) / 2, y), start, ring[0]],
    GUIDE_STEP
  );
  return lead.concat(ring);
}

export function stageOpening(viewport: Viewport, head: Point, card: Box): Guide {
  const stage = stagePath(viewport, card);
  const lead = resample(
    [
      head,
      point(head.x + (stage[0].x - head.x) * 0.45, Math.max(head.y + 26, card.top - 4)),
      stage[0],
    ],
    GUIDE_STEP
  );
  return { points: lead.concat(stage), ringLength: stage.length * GUIDE_STEP };
}

export const headingOf = (points: Point[], lookBack: number): number =>
  angleBetween(points[Math.max(0, points.length - lookBack)], points[points.length - 1]);
