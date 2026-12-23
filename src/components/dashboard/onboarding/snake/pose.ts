import {
  angleBetween,
  clamp,
  neckCurve,
  point,
  rectCenter,
  smoothstep,
  straightenSpine,
  wrapAngle,
  type Box,
  type Point,
  type Rect,
} from "./geometry";
import { PET_DURATION_MS } from "./draw-head";
import { liesOnButton, type Gaze, type GazeFocus, type HeadPose, type SnakeState } from "./state";
import { maxBodyWidth, neckLength, type Viewport } from "./paths";

export interface PoseParams {
  state: SnakeState;
  viewport: Viewport;
  pointer: Point;
  card: Box;
  next: Rect;
  now: number;
  dt: number;
  points: Point[];
  parkedFor: number;
  hissing: boolean;
  hissAge: number;
}

const NOTICE_POINTER_DISTANCE = 300;
const POINTER_OFF_SCREEN = -1e3;

const isFree = (card: Box, x: number, y: number): boolean =>
  !(x > card.left - 12 && x < card.right + 12 && y > card.top - 12 && y < card.bottom + 12);

function restingPoint(params: PoseParams, base: Point, baseAngle: number, neck: number): Point {
  const { state, card, next } = params;
  const at = (angle: number, reach: number): Point =>
    point(base.x + Math.cos(angle) * neck * reach, base.y + Math.sin(angle) * neck * reach);
  if (liesOnButton(state.scene)) {
    const button = rectCenter(next);
    return at(
      baseAngle + clamp(wrapAngle(angleBetween(base, button) - baseAngle), -1, 1) * 0.8,
      0.86
    );
  }
  if (state.scene.kind === "peek") {
    const peek = at(baseAngle, 0.8);
    return point(peek.x - 10, peek.y);
  }
  const toward = clamp(wrapAngle(angleBetween(base, state.anchor) - baseAngle), -1.25, 1.25);
  for (const turn of [0.55, 0.3, 0, -0.3, -0.6]) {
    for (const reach of [0.88, 0.76]) {
      const candidate = at(baseAngle + toward * turn, reach);
      if (isFree(card, candidate.x, candidate.y)) return candidate;
    }
  }
  return at(baseAngle + toward * 0.3, 0.8);
}

function nextGaze(previous: Gaze | null, now: number, viewport: Viewport): Gaze {
  const roll = Math.random();
  let focus: GazeFocus = roll < 0.34 ? "card" : roll < 0.6 ? "next" : roll < 0.86 ? "you" : "far";
  if (focus === previous?.focus) focus = focus === "you" ? "card" : "you";
  if (!previous) focus = "you";
  return {
    focus,
    until: now + 900 + Math.random() * 1900,
    tilt: (Math.random() < 0.5 ? -1 : 1) * (0.18 + Math.random() * 0.25),
    offsetX: (Math.random() - 0.5) * 14,
    offsetY: (Math.random() - 0.5) * 10,
    farX: Math.random() * viewport.width,
    farY: Math.random() * viewport.height,
  };
}

function lookTarget(params: PoseParams, gaze: Gaze, noticed: boolean): Point | null {
  const { card, next, pointer, state } = params;
  if (state.poke) return point(state.poke.x, state.poke.y);
  if (noticed) return point(pointer.x, pointer.y);
  if (gaze.focus === "card")
    return point(card.left + card.width * 0.35, card.top + card.height * 0.35);
  if (gaze.focus === "next") return rectCenter(next);
  if (gaze.focus === "far") return point(gaze.farX, gaze.farY);
  return null;
}

/** Critically damped springs towards the goal position and angle. */
function moveHead(
  head: HeadPose,
  goal: Point,
  angle: number,
  stiffness: number,
  turn: number,
  dt: number
): void {
  head.vx += ((goal.x - head.x) * stiffness * stiffness - 2 * 0.92 * stiffness * head.vx) * dt;
  head.vy += ((goal.y - head.y) * stiffness * stiffness - 2 * 0.92 * stiffness * head.vy) * dt;
  head.x += head.vx * dt;
  head.y += head.vy * dt;
  head.angularVelocity +=
    (wrapAngle(angle - head.angle) * turn * turn - 2 * 0.95 * turn * head.angularVelocity) * dt;
  head.angle += head.angularVelocity * dt;
}

/** Mutates `points` (the neck and spine); returns `true` while asleep. */
export function poseHead(params: PoseParams): boolean {
  const { state, viewport, pointer, card, now, dt, points, parkedFor, hissing, hissAge } = params;
  const count = points.length;
  const neckPoints = Math.min(count - 3, Math.round(neckLength(viewport, state.zoom || 1) / 3));
  const baseIndex = count - 1 - neckPoints;
  const base = points[baseIndex];
  const baseAngle = angleBetween(points[baseIndex - 2], base);
  const neck = neckPoints * 3;
  const sleeping = state.scene.kind === "sleep" && !state.awake;
  if (!state.headPose) {
    const tip = points[count - 1];
    state.headPose = {
      x: tip.x,
      y: tip.y,
      vx: 0,
      vy: 0,
      angle: angleBetween(points[count - 3], tip),
      angularVelocity: 0,
      pupilX: 0,
      pupilY: 0,
    };
  }
  const head = state.headPose;
  const rest = restingPoint(params, base, baseAngle, neck);
  const restX = clamp(rest.x, 24, viewport.width - 24);
  const restY = clamp(rest.y, 24, viewport.height - 24);
  const noticed =
    pointer.x > POINTER_OFF_SCREEN &&
    Math.hypot(pointer.x - head.x, pointer.y - head.y) < NOTICE_POINTER_DISTANCE;
  if (!state.gaze || now > state.gaze.until) state.gaze = nextGaze(state.gaze, now, viewport);
  if (state.nudgeUntil && now < state.nudgeUntil) state.gaze.focus = "next";
  const gaze = state.gaze;
  const looksAt = lookTarget(params, gaze, noticed);
  let angle: number;
  let reach = 9;
  if (looksAt) {
    angle = angleBetween(head, looksAt);
  } else {
    angle = Math.atan2(restY - base.y, restX - base.x) + gaze.tilt;
    reach = 3;
  }
  if (state.scene.kind === "guard" && !noticed && !looksAt)
    angle = angleBetween(head, rectCenter(card));
  const axis = Math.atan2(restY - base.y, restX - base.x);
  angle = axis + clamp(wrapAngle(angle - axis), -1.05, 1.05);
  let goalX = restX + Math.cos(angle) * reach + gaze.offsetX;
  let goalY = restY + Math.sin(angle) * reach + gaze.offsetY + Math.sin(now / 900) * 1.1;
  if (sleeping) {
    goalX = restX;
    goalY = restY + Math.sin(now / 1100) * 1.2;
    angle = baseAngle + clamp(wrapAngle(axis - baseAngle), -0.6, 0.6);
  }
  if (hissing) {
    const pull = 1 - smoothstep(0.5, 1.1, hissAge);
    goalX = restX + (base.x - restX) * 0.14 * pull;
    goalY = restY + (base.y - restY) * 0.14 * pull;
    angle += Math.sin(hissAge * 55) * 0.09 * pull;
  }
  if (state.petAt && now - state.petAt < PET_DURATION_MS) {
    angle += Math.sin((now - state.petAt) / 170) * 0.22;
  }
  const fromBase = Math.hypot(goalX - base.x, goalY - base.y);
  const fit = clamp(fromBase, neck * 0.7, neck * 0.96) / (fromBase || 1);
  goalX = base.x + (goalX - base.x) * fit;
  goalY = base.y + (goalY - base.y) * fit;
  const stiffness = hissing ? 17 : noticed ? 8.5 : 6.2;
  const turn = hissing ? 20 : noticed ? 10 : 7.5;
  moveHead(head, point(goalX, goalY), angle, stiffness, turn, dt);
  let eyeX = 0;
  let eyeY = 0;
  if (looksAt) {
    const offAxis = wrapAngle(angleBetween(head, looksAt) - head.angle);
    eyeX = Math.cos(offAxis);
    eyeY = Math.sin(offAxis);
  }
  head.pupilX += (eyeX - head.pupilX) * Math.min(1, dt * 22);
  head.pupilY += (eyeY - head.pupilY) * Math.min(1, dt * 22);
  const curve = neckCurve(base, baseAngle, point(head.x, head.y), head.angle, neckPoints);
  const blend = smoothstep(0, 0.4, parkedFor);
  for (let j = 1; j <= neckPoints; j++) {
    const current = points[baseIndex + j];
    points[baseIndex + j] = point(
      current.x + (curve[j].x - current.x) * blend,
      current.y + (curve[j].y - current.y) * blend
    );
  }
  state.spineAngle = straightenSpine(
    points,
    baseIndex - 6,
    maxBodyWidth(viewport, state.zoom || 1) * 2.1
  );
  return sleeping;
}
