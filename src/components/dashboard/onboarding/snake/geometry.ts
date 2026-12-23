export interface Point {
  x: number;
  y: number;
}

export interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Box extends Rect {
  right: number;
  bottom: number;
}

export interface Track {
  points: Point[];
  distances: number[];
  length: number;
}

export const FULL_TURN = Math.PI * 2;

export const point = (x: number, y: number): Point => ({ x, y });

export const wrapAngle = (angle: number): number => Math.atan2(Math.sin(angle), Math.cos(angle));

export const clamp = (value: number, min: number, max: number): number =>
  Math.max(min, Math.min(max, value));

export const smoothstep = (edge0: number, edge1: number, value: number): number => {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
};

export const gaussian = (value: number, width: number): number => Math.exp(-((value / width) ** 2));

export const toBox = (rect: Rect): Box => ({
  ...rect,
  right: rect.left + rect.width,
  bottom: rect.top + rect.height,
});

export const rectCenter = (rect: Rect): Point =>
  point(rect.left + rect.width / 2, rect.top + rect.height / 2);

export const angleBetween = (from: Point, to: Point): number =>
  Math.atan2(to.y - from.y, to.x - from.x);

export function createTrack(points: Point[]): Track {
  const distances = [0];
  for (let i = 1; i < points.length; i++) {
    const step = Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
    distances.push(distances[i - 1] + step);
  }
  return { points, distances, length: distances[distances.length - 1] };
}

export function pointAt(track: Track, distance: number): Point {
  const { points, distances } = track;
  const last = distances.length - 1;
  if (distance <= 0) return points[0];
  if (distance >= distances[last]) return points[last];
  let low = 0;
  let high = last;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (distances[middle] <= distance) low = middle;
    else high = middle;
  }
  const k = (distance - distances[low]) / (distances[high] - distances[low] || 1);
  const a = points[low];
  const b = points[high];
  return point(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k);
}

export function sampleTrack(track: Track, from: number, to: number, step = 3): Point[] {
  const samples: Point[] = [];
  for (let distance = to; distance > from; distance -= step) samples.push(pointAt(track, distance));
  samples.push(pointAt(track, from));
  return samples.reverse();
}

export const resample = (points: Point[], step: number): Point[] => {
  const track = createTrack(points);
  return sampleTrack(track, 0, track.length, step);
};

const RING_STEP = 4;

/** Clockwise from the top edge; `coil` relies on the direction. */
export function roundedRectRing(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): Point[] {
  const r = Math.min(radius, width / 2, height / 2);
  const ring: Point[] = [];
  const line = (x1: number, y1: number, x2: number, y2: number): void => {
    const count = Math.max(1, Math.round(Math.hypot(x2 - x1, y2 - y1) / RING_STEP));
    for (let i = 0; i < count; i++) {
      ring.push(point(x1 + ((x2 - x1) * i) / count, y1 + ((y2 - y1) * i) / count));
    }
  };
  const corner = (cx: number, cy: number, startAngle: number): void => {
    const count = Math.max(2, Math.round((r * Math.PI) / 2 / RING_STEP));
    for (let i = 0; i < count; i++) {
      const angle = startAngle + ((Math.PI / 2) * i) / count;
      ring.push(point(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r));
    }
  };
  line(x + r, y, x + width - r, y);
  corner(x + width - r, y + r, -Math.PI / 2);
  line(x + width, y + r, x + width, y + height - r);
  corner(x + width - r, y + height - r, 0);
  line(x + width - r, y + height, x + r, y + height);
  corner(x + r, y + height - r, Math.PI / 2);
  line(x, y + height - r, x, y + r);
  corner(x + r, y + r, Math.PI);
  return ring;
}

const cubic = (a: number, c1: number, c2: number, b: number, t: number): number => {
  const u = 1 - t;
  return u * u * u * a + 3 * u * u * t * c1 + 3 * u * t * t * c2 + t * t * t * b;
};

export const cubicPoint = (a: Point, c1: Point, c2: Point, b: Point, t: number): Point =>
  point(cubic(a.x, c1.x, c2.x, b.x, t), cubic(a.y, c1.y, c2.y, b.y, t));

const NECK_CURVE_SAMPLES = 24;

/** Its length is free: the slack slides back into the body, so the neck never folds. */
export function neckCurve(
  from: Point,
  fromAngle: number,
  to: Point,
  toAngle: number,
  count: number
): Point[] {
  const reach = Math.hypot(to.x - from.x, to.y - from.y) * 0.4;
  const c1 = point(from.x + Math.cos(fromAngle) * reach, from.y + Math.sin(fromAngle) * reach);
  const c2 = point(to.x - Math.cos(toAngle) * reach, to.y - Math.sin(toAngle) * reach);
  const curve: Point[] = [];
  for (let i = 0; i <= NECK_CURVE_SAMPLES; i++) {
    curve.push(cubicPoint(from, c1, c2, to, i / NECK_CURVE_SAMPLES));
  }
  const track = createTrack(curve);
  const parts: Point[] = [];
  for (let i = 0; i <= count; i++) parts.push(pointAt(track, (track.length * i) / count));
  return parts;
}

/**
 * From `from` on, each point may turn only a little from the previous one, whatever the pose asks
 * for, so the body can't fold. Segment lengths are kept. Returns the heading at the head.
 */
export function straightenSpine(points: Point[], from: number, radius: number): number {
  let i = Math.max(2, from);
  let heading = angleBetween(points[i - 2], points[i - 1]);
  let turn = 0;
  let previousOriginal = points[i - 1];
  for (; i < points.length; i++) {
    const original = points[i];
    const reference = i > from ? previousOriginal : points[i - 1];
    const step = Math.max(
      0.6,
      Math.hypot(original.x - reference.x, original.y - reference.y) || 0.6
    );
    const wanted = clamp(
      wrapAngle(angleBetween(points[i - 1], original) - heading),
      -step / radius,
      step / radius
    );
    turn += (wanted - turn) * 0.45;
    heading += turn;
    previousOriginal = original;
    points[i] = point(
      points[i - 1].x + Math.cos(heading) * step,
      points[i - 1].y + Math.sin(heading) * step
    );
  }
  return heading;
}
