import {
  LOGO_ARC_PATH,
  LOGO_ARC_WIDTH,
  LOGO_DOT,
  SNAKE_ARC_SELECTOR,
  SNAKE_PARTS_SELECTOR,
} from "../logo-geometry";
import { bodyWidth, drawBackBars, drawBody, drawShadow, type BodyWidthParams } from "./draw-body";
import { drawBubble } from "./draw-bubble";
import { drawHead } from "./draw-head";
import { drawLogoTile, type StageLogo } from "./draw-logo";
import {
  FULL_TURN,
  clamp,
  createTrack,
  gaussian,
  point,
  rectCenter,
  sampleTrack,
  smoothstep,
  toBox,
  wrapAngle,
  type Box,
  type Point,
  type Rect,
} from "./geometry";
import { createHiss } from "./hiss";
import {
  approach,
  climbOntoButton,
  coil,
  exitPath,
  guideOf,
  headingOf,
  isSmall,
  maxBodyWidth,
  neckLength,
  peekPath,
  peekReturnPath,
  stageBodyLength,
  stageOpening,
  stagePath,
  stepBodyLength,
  steer,
  type ApproachStyle,
  type Viewport,
} from "./paths";
import { poseHead } from "./pose";
import { createState, GREETED, liesOnButton, TIPPED, type Leg, type SnakeState } from "./state";
import type { SnakeEngine, SnakeEngineOptions, SnakeScene, SnakeShowOptions } from "./types";

const POINT_SPACING = 3;
const HIT_SIZE = 48;
const MAX_PIXEL_RATIO = 2;
const MAX_FRAME_SECONDS = 0.05;
const SHOO_DELAY_MS = 720;
const PLACEMENT_TOLERANCE = 4;
const STAGE_ARC_SAMPLES = 40;
const HOME_ARC_SAMPLES = 48;
const OFF_SCREEN = -1e4;
const DEFAULT_SWAY = 0.55;
const NUDGE_AFTER_CHATTER_MS = 3200;
const NUDGE_AFTER_TIP_MS = 2600;
const APPROACH_STYLES: readonly ApproachStyle[] = [
  "",
  "swing",
  "loop",
  "",
  "swing",
  "",
  "loop",
  "swing",
  "loop",
  "swing",
];
/** Ways into the home logo to try, relative to the end of its arc. */
const HOME_APPROACHES: readonly [number, number][] = [
  [30, -90],
  [70, -60],
  [90, -20],
  [60, -120],
  [110, -80],
  [120, -10],
  [0, -130],
];
const TOOK_KEYFRAMES: Keyframe[] = [
  { transform: "scale(1)", easing: "cubic-bezier(.3,1.6,.5,1)" },
  { transform: "scale(1.16)", offset: 0.35, easing: "cubic-bezier(.3,1.6,.5,1)" },
  { transform: "scale(1)" },
];
const TOOK_DURATION_MS = 400;

const isStage = (scene: SnakeScene): boolean => scene.kind === "stage";

function maxCurvature(path: Point[]): number {
  let max = 0;
  for (let i = 4; i < path.length - 4; i += 2) {
    const p = path[i - 4];
    const q = path[i];
    const t = path[i + 4];
    const span = (Math.hypot(q.x - p.x, q.y - p.y) + Math.hypot(t.x - q.x, t.y - q.y)) / 2 || 1;
    const bend = wrapAngle(Math.atan2(t.y - q.y, t.x - q.x) - Math.atan2(q.y - p.y, q.x - p.x));
    max = Math.max(max, Math.abs(bend) / span);
  }
  return max;
}

export function createSnakeEngine(options: SnakeEngineOptions): SnakeEngine {
  const { zIndex, reactions } = options;
  const listeners = new AbortController();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const canvas = document.createElement("canvas");
  const hitArea = document.createElement("button");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is not available");
  const ctx = context;
  const arc = document.createElementNS("http://www.w3.org/2000/svg", "path");
  arc.setAttribute("d", LOGO_ARC_PATH);
  const hiss = createHiss(options.sound);
  const viewport: Viewport = { width: 0, height: 0 };
  const pointer: Point = { x: OFF_SCREEN, y: OFF_SCREEN };
  let pixelRatio = 1;
  let state: SnakeState | null = null;
  let frameId = 0;
  let lastFrameAt = 0;
  let tap: Point | null = null;
  let taps = 0;
  let cancelShoo: (() => void) | null = null;
  let onShooDone: (() => void) | null = null;
  let lastCard: Box = toBox({ left: 0, top: 0, width: 0, height: 0 });
  let lastNext: Rect = { left: 0, top: 0, width: 0, height: 0 };

  const schedule = (callback: () => void, delay: number): (() => void) => {
    const id = setTimeout(() => {
      timers.delete(id);
      callback();
    }, delay);
    timers.add(id);
    return () => {
      clearTimeout(id);
      timers.delete(id);
    };
  };

  /** The card is unmounted while the snake flows home, so keep the last known places. */
  const cardBox = (): Box => {
    const rect = options.getCardRect();
    if (rect.width) lastCard = toBox(rect);
    return lastCard;
  };
  const nextRect = (): Rect => {
    const rect = options.getNextRect();
    if (rect.width) lastNext = rect;
    return lastNext;
  };
  const zoom = (): number => state?.zoom || 1;
  const maxWidth = (): number => maxBodyWidth(viewport, zoom());

  canvas.setAttribute("aria-hidden", "true");
  canvas.style.cssText = `position:fixed;left:0;top:0;z-index:${zIndex + 3};pointer-events:none;display:none`;
  hitArea.type = "button";
  hitArea.tabIndex = -1;
  hitArea.setAttribute("aria-label", options.label);
  hitArea.style.cssText =
    `position:fixed;left:0;top:0;z-index:${zIndex + 4};width:${HIT_SIZE}px;height:${HIT_SIZE}px;` +
    `margin:-${HIT_SIZE / 2}px 0 0 -${HIT_SIZE / 2}px;padding:0;border:0;border-radius:50%;` +
    "background:transparent;cursor:pointer;display:none;-webkit-tap-highlight-color:transparent";
  document.body.append(canvas, hitArea);

  const { signal } = listeners;
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    },
    { passive: true, signal }
  );
  window.addEventListener(
    "pointerdown",
    (event) => {
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      tap = point(event.clientX, event.clientY);
    },
    { passive: true, capture: true, signal }
  );
  for (const type of ["pointerup", "pointercancel"] as const) {
    window.addEventListener(
      type,
      (event) => {
        if (event.pointerType === "mouse") return;
        pointer.x = OFF_SCREEN;
        pointer.y = OFF_SCREEN;
      },
      { passive: true, capture: true, signal }
    );
  }
  hitArea.addEventListener(
    "click",
    (event) => {
      event.stopPropagation();
      scare();
    },
    { signal }
  );

  function fitCanvas(): void {
    pixelRatio = Math.min(MAX_PIXEL_RATIO, window.devicePixelRatio || 1);
    viewport.width = window.innerWidth;
    viewport.height = window.innerHeight;
    canvas.width = viewport.width * pixelRatio;
    canvas.height = viewport.height * pixelRatio;
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;
  }

  function startLoop(): void {
    canvas.style.display = "block";
    if (frameId) return;
    lastFrameAt = performance.now();
    frameId = requestAnimationFrame(frame);
  }

  function speak(text: string, duration: number): void {
    if (state && text) state.speech = { text, at: performance.now(), duration, offset: null };
  }

  function recoil(distance: number, hold: number): void {
    if (state) state.recoil = { at: performance.now(), distance, hold };
  }

  function runLeg(leg: Leg): void {
    const s = state;
    if (!s) return;
    const body = leg.jump
      ? [
          point(
            leg.jump.point.x - Math.cos(leg.jump.angle) * 8,
            leg.jump.point.y - Math.sin(leg.jump.angle) * 8
          ),
          leg.jump.point,
        ]
      : s.points && s.points.length > 2
        ? s.points
        : s.restBody;
    const head = body[body.length - 1];
    const angle = leg.jump ? leg.jump.angle : headingOf(body, 4);
    const turnScale = s.zoomTarget || 1;
    const guide = leg.guide?.(head) ?? guideOf([head]);
    const way = leg.way
      ? leg.way(head, angle)
      : steer(viewport, head, angle, guide, leg.sway ?? DEFAULT_SWAY, turnScale);
    s.track = createTrack(body.concat(way));
    s.headStart = createTrack(body).length;
    s.head = s.headStart;
    s.tail = 0;
    s.legStartedAt = performance.now();
    s.parkedAt = 0;
    s.points = null;
    s.headPose = null;
    s.recoil = null;
    s.gaze = null;
    const speed = leg.fast ? 1250 : isSmall(viewport) ? 620 : 820;
    s.legDuration = clamp(
      (s.track.length - s.headStart) / speed,
      leg.fast ? 0.45 : 0.8,
      leg.fast ? 1.3 : 2.3
    );
    s.startLength = s.headStart;
    s.length = s.headStart > s.targetLength ? s.headStart : s.targetLength;
    if (leg.duration) s.legDuration = leg.duration;
  }

  /** The big logo above the card at the start: its arc is the body, its dot is the head. */
  function stageLogo(card: Box): { logo: StageLogo; body: Point[] } {
    const size = clamp(card.top - 34, 84, isSmall(viewport) ? 128 : 150);
    const scale = size / 39.8;
    const x = card.left + card.width / 2 - size / 2;
    const y = Math.max(10, card.top / 2 - size / 2);
    const total = arc.getTotalLength();
    const body: Point[] = [];
    for (let i = STAGE_ARC_SAMPLES; i >= 0; i--) {
      const p = arc.getPointAtLength((total * i) / STAGE_ARC_SAMPLES);
      body.push(point(x + p.x * scale, y + p.y * scale));
    }
    return { logo: { x, y, scale, size, arcLength: createTrack(body).length }, body };
  }

  function prepareState(scene: SnakeScene, card: Box): SnakeState {
    if (state && !state.endedAt) return state;
    if (isStage(scene)) {
      const { logo, body } = stageLogo(card);
      return createState(body, false, logo);
    }
    const corner = [
      point(viewport.width - 40, viewport.height - 40),
      point(viewport.width - 50, viewport.height - 60),
    ];
    return createState(corner, true, null);
  }

  function resetStep(s: SnakeState): void {
    s.speech = null;
    s.toldFlags = 0;
    s.chatterIndex = 0;
    s.hissAt = 0;
    s.awake = false;
    s.petAt = 0;
    s.afterLine = "";
    s.nudgeUntil = 0;
    s.poke = null;
    taps = 0;
  }

  function show({ target, scene: stepScene, mood, stepIndex, hasTarget }: SnakeShowOptions): void {
    if (viewport.width !== window.innerWidth || viewport.height !== window.innerHeight) fitCanvas();
    const card = cardBox();
    const key = [
      target.left,
      target.top,
      target.width,
      target.height,
      card.left,
      card.top,
      stepIndex,
    ];
    const current = state;
    const unchanged =
      current &&
      !current.endedAt &&
      current.placementKey &&
      current.stepIndex === stepIndex &&
      current.placementKey.every((value, i) => Math.abs(value - key[i]) < PLACEMENT_TOLERANCE);
    if (unchanged) return;
    cancelShoo?.();
    cancelShoo = null;
    onShooDone = null;
    const scene: SnakeScene =
      hasTarget || !stepIndex ? stepScene : { kind: "peek", say: "", tip: stepScene.tip };
    const length = isStage(scene) ? stageBodyLength(viewport) : stepBodyLength(viewport, stepIndex);
    const sameStep = Boolean(current && !current.endedAt && current.stepIndex === stepIndex);
    const s = prepareState(scene, card);
    state = s;
    s.placementKey = key;
    s.stepIndex = stepIndex;
    s.mood = mood;
    s.scene = scene;
    s.targetLength = length;
    s.zoomTarget = isStage(scene) ? (isSmall(viewport) ? 1.75 : 1.9) : 1;
    s.target = target;
    s.endedAt = 0;
    s.queue = [];
    if (!sameStep) resetStep(s);
    const button = nextRect();
    const anchor =
      scene.kind === "home" ? point(target.left - 60, target.top - 4) : rectCenter(card);
    const width = maxWidth();
    s.anchor = anchor;
    if (isStage(scene) && !sameStep) {
      runLeg({ guide: (head) => stageOpening(viewport, head, card), sway: 0.18, duration: 1.2 });
      s.legStartedAt += 110;
      canvas.style.zIndex = String(zIndex + 3);
      startLoop();
      return;
    }
    const wrapTarget = (head: Point): Point[] =>
      coil(viewport, target, width * 0.5 + 16, head, length, anchor);
    if (scene.kind === "drop" && !sameStep) {
      s.queue = [
        {
          jump: {
            point: point(clamp(target.left + target.width * 0.3, 30, viewport.width - 30), -14),
            angle: Math.PI / 2,
          },
          guide: (head) => approach(viewport, head, wrapTarget(head), ""),
        },
      ];
      runLeg({ guide: (head) => guideOf(exitPath(viewport, head, length)), sway: 0.4, fast: true });
    } else {
      const style = sameStep ? "" : APPROACH_STYLES[stepIndex % APPROACH_STYLES.length];
      const ring = (head: Point): Point[] => {
        if (isStage(scene)) return stagePath(viewport, card);
        if (scene.kind === "peek") return peekPath(viewport, card);
        if (liesOnButton(scene)) {
          return climbOntoButton(viewport, head, card, button, width * 0.5 + 7, length);
        }
        return wrapTarget(head);
      };
      runLeg({ guide: (head) => approach(viewport, head, ring(head), style) });
    }
    canvas.style.zIndex = String(scene.kind === "peek" ? zIndex + 1 : zIndex + 3);
    startLoop();
  }

  function runAway(s: SnakeState, head: Point): void {
    const target = s.target;
    const length = s.length;
    const card = cardBox();
    const anchor = rectCenter(card);
    const scene = s.scene;
    const toRight = head.x < viewport.width / 2;
    const y = clamp(head.y + (head.y < viewport.height / 2 ? 140 : -140), 60, viewport.height - 60);
    const ring = (from: Point): Point[] => {
      if (isStage(scene)) return stagePath(viewport, card);
      if (scene.kind === "peek") return peekReturnPath(viewport, card);
      return coil(viewport, target, maxWidth() * 0.5 + 16, from, length, anchor);
    };
    s.queue = [
      {
        jump: {
          point: point(toRight ? viewport.width + 14 : -14, y),
          angle: toRight ? Math.PI : 0,
        },
        wait: 0.7,
        guide: (from) => approach(viewport, from, ring(from), ""),
      },
    ];
    s.afterLine = reactions.back;
    runLeg({ guide: (from) => guideOf(exitPath(viewport, from, length)), sway: 0.35, fast: true });
  }

  function scare(): void {
    const s = state;
    if (!s || !s.parkedAt || s.endedAt) return;
    if (liesOnButton(s.scene)) {
      options.onPressNext();
      return;
    }
    taps++;
    const reaction = (taps - 1) % 4;
    if (reaction === 0) {
      s.hissAt = performance.now();
      hiss.play();
      speak(reactions.hiss, 1.5);
      recoil(46, 0.5);
    } else if (reaction === 1) {
      s.hissAt = performance.now();
      hiss.play(0.12, 0.4);
      speak(reactions.hide, 1.6);
      recoil(neckLength(viewport, zoom()) + 20, 1.1);
    } else if (reaction === 2) {
      hiss.play();
      speak(reactions.escape, 1.2);
      s.hissAt = 0;
      const head = s.points?.at(-1);
      if (head) runAway(s, head);
    } else {
      s.petAt = performance.now();
      speak(reactions.pet, 2);
    }
  }

  function shoo(onDone: () => void): boolean {
    if (cancelShoo) {
      cancelShoo();
      cancelShoo = null;
      const done = onShooDone;
      onShooDone = null;
      done?.();
      return true;
    }
    const s = state;
    if (!s || s.endedAt || !s.parkedAt || !liesOnButton(s.scene)) return false;
    s.hissAt = performance.now();
    s.awake = true;
    hiss.play(0.24);
    speak(s.scene.kind === "sleep" ? reactions.wake : reactions.startled, 1);
    recoil(34, 0.6);
    options.onJolt();
    onShooDone = onDone;
    cancelShoo = schedule(() => {
      cancelShoo = null;
      const done = onShooDone;
      onShooDone = null;
      done?.();
    }, SHOO_DELAY_MS);
    return true;
  }

  const homeParts = (): SVGElement[] => {
    const home = options.getHome();
    return home ? [...home.querySelectorAll<SVGElement>(SNAKE_PARTS_SELECTOR)] : [];
  };

  function settleHome(): void {
    const onEnded = state?.onEnded;
    state = null;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    canvas.style.display = "none";
    hitArea.style.display = "none";
    homeParts().forEach((part) => {
      part.style.transition = "none";
      part.style.opacity = "";
    });
    options.getHome()?.animate(TOOK_KEYFRAMES, TOOK_DURATION_MS);
    onEnded?.();
  }

  /** Tries several ways in and takes the smoothest, so there is no hairpin in front of the logo. */
  function wayHome(home: Point[], from: Point, angle: number): Point[] {
    const entry = home[0];
    const curveIn = (start: Point, startAngle: number, tension: number): Point[] => {
      const reach = Math.hypot(entry.x - start.x, entry.y - start.y) * tension;
      const c1 = point(
        start.x + Math.cos(startAngle) * reach,
        start.y + Math.sin(startAngle) * reach
      );
      const c2 = point(entry.x + reach, entry.y);
      const curve: Point[] = [start];
      for (let i = 1; i <= 40; i++) {
        const t = i / 40;
        const u = 1 - t;
        curve.push(
          point(
            u * u * u * start.x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * entry.x,
            u * u * u * start.y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * entry.y
          )
        );
      }
      const track = createTrack(curve);
      return sampleTrack(track, 2, track.length, 4);
    };
    const candidates: Point[][] = [];
    for (const tension of [0.35, 0.6, 0.9, 1.3]) candidates.push(curveIn(from, angle, tension));
    for (const [dx, dy] of HOME_APPROACHES) {
      const waypoint = point(
        clamp(entry.x + dx, 30, viewport.width - 16),
        clamp(entry.y + dy, 20, viewport.height - 16)
      );
      const path = steer(viewport, from, angle, approach(viewport, from, [waypoint], ""), 0.12, 1);
      if (path.length < 5) continue;
      const end = path[path.length - 1];
      const endAngle = headingOf(path, 4);
      for (const tension of [0.4, 0.7])
        candidates.push(path.concat(curveIn(end, endAngle, tension)));
    }
    const offScreen = (path: Point[]): number =>
      path.reduce(
        (max, p) =>
          Math.max(max, -p.x + 6, p.x - viewport.width + 6, -p.y + 6, p.y - viewport.height + 6),
        0
      );
    const cost = (path: Point[]): number =>
      Math.max(0.03, maxCurvature(path)) * 40 +
      createTrack(path).length / 420 +
      offScreen(path) * 0.03;
    const best = candidates.reduce((a, b) => (cost(b) < cost(a) ? b : a));
    return best.concat(home.slice(1));
  }

  function end(onDone: () => void): void {
    cancelShoo?.();
    cancelShoo = null;
    onShooDone = null;
    const s = state;
    if (!s || s.endedAt) {
      onDone();
      return;
    }
    s.onEnded = onDone;
    const homeArc = options.getHome()?.querySelector<SVGGraphicsElement>(SNAKE_ARC_SELECTOR);
    const matrix = homeArc?.getScreenCTM();
    if (!matrix || !matrix.a || s.waitUntil || !s.points) {
      settleHome();
      return;
    }
    const total = arc.getTotalLength();
    const home: Point[] = [];
    for (let i = HOME_ARC_SAMPLES; i >= 0; i--) {
      const p = arc.getPointAtLength((total * i) / HOME_ARC_SAMPLES);
      home.push(point(matrix.a * p.x + matrix.e, matrix.d * p.y + matrix.f));
    }
    s.endedAt = performance.now();
    s.queue = [];
    s.speech = null;
    s.hissAt = 0;
    s.petAt = 0;
    s.logo = null;
    s.goal = null;
    s.zoomAtEnd = s.zoom || 1;
    hitArea.style.display = "none";
    canvas.style.zIndex = String(zIndex + 3);
    s.placementKey = null;
    homeParts().forEach((part) => {
      part.style.transition = "opacity .16s";
      part.style.opacity = "0";
    });
    const goal = { scale: matrix.a, length: createTrack(home).length };
    s.targetLength = goal.length;
    s.zoomTarget = 1;
    runLeg({ way: (from, angle) => wayHome(home, from, angle) });
    s.goal = goal;
    s.legDuration = clamp((s.track.length - s.headStart) / 1050, 0.55, 0.95);
  }

  /** 1 where the path is still (or already) the arc of the logo, 0 outside it. */
  function markAt(s: SnakeState, distance: number): number {
    if (s.logo) return 1 - smoothstep(s.logo.arcLength + 3, s.logo.arcLength + 64, distance);
    if (s.goal) {
      return smoothstep(
        s.track.length - s.goal.length - 46,
        s.track.length - s.goal.length + 2,
        distance
      );
    }
    return 0;
  }

  function advance(s: SnakeState, now: number, dt: number): void {
    const progress = clamp((now - s.legStartedAt) / 1000 / s.legDuration, 0, 1);
    const eased = s.goal
      ? progress * progress * (1.7 - 0.7 * progress)
      : (1 - Math.pow(1 - progress, 2.2)) * smoothstep(-0.02, 0.22, progress) +
        Math.sin(progress * Math.PI * 6) * 0.009 * (1 - progress) * smoothstep(0, 0.2, progress);
    s.head = Math.max(s.head, s.headStart + (s.track.length - s.headStart) * Math.min(1, eased));
    if (s.startLength > s.targetLength) {
      const shrink = s.goal
        ? progress * progress * (1.5 - 0.5 * progress)
        : smoothstep(0, 0.65, progress);
      s.length = s.startLength + (s.targetLength - s.startLength) * shrink;
    }
    s.tail = Math.max(s.tail, s.head - s.length);
    if (s.goal) {
      const homeZoom = (s.goal.scale * 4.4) / (isSmall(viewport) ? 12 : 14.5);
      s.zoom =
        s.zoomAtEnd +
        (Math.min(s.zoomAtEnd, homeZoom) - s.zoomAtEnd) * smoothstep(0, 0.82, progress);
    } else if (now > s.legStartedAt) {
      const rate = isStage(s.scene) ? 3.6 : 2.6;
      s.zoom = (s.zoom || 1) + ((s.zoomTarget || 1) - (s.zoom || 1)) * Math.min(1, dt * rate);
    }
    if (progress < 1 || s.parkedAt || s.waitUntil) return;
    if (s.endedAt) {
      settleHome();
    } else if (s.queue.length) {
      s.waitUntil = now + (s.queue[0].wait || 0.12) * 1000;
    } else {
      s.parkedAt = now;
      if (s.afterLine) {
        speak(s.afterLine, 2);
        s.afterLine = "";
      }
    }
  }

  function frame(now: number): void {
    frameId = 0;
    const s = state;
    if (!s) return;
    const dt = Math.min(MAX_FRAME_SECONDS, (now - lastFrameAt) / 1000);
    lastFrameAt = now;
    advance(s, now, dt);
    if (state !== s) return;
    if (s.waitUntil && now >= s.waitUntil) {
      s.waitUntil = 0;
      const queued = s.queue.shift();
      if (queued) runLeg(queued);
    }
    if (!s.waitUntil) {
      draw(s, now, dt);
    } else {
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.clearRect(0, 0, viewport.width, viewport.height);
      hitArea.style.display = "none";
    }
    frameId = requestAnimationFrame(frame);
  }

  function feelTouch(
    s: SnakeState,
    points: Point[],
    parkedFor: number,
    now: number,
    dt: number
  ): {
    points: Point[];
    swell: Float32Array;
  } {
    const count = points.length;
    const swell = new Float32Array(count);
    const radius = isSmall(viewport) ? 52 : 44;
    const nearest = (x: number, y: number): [number, number] => {
      let index = -1;
      let min = radius * radius;
      for (let i = 0; i < count; i++) {
        const distance = (points[i].x - x) ** 2 + (points[i].y - y) ** 2;
        if (distance < min) {
          min = distance;
          index = i;
        }
      }
      return [index, Math.sqrt(min)];
    };
    const sideOf = (index: number, x: number, y: number): number => {
      const a = points[Math.max(0, index - 1)];
      const b = points[Math.min(count - 1, index + 1)];
      return (points[index].x - x) * -(b.y - a.y) + (points[index].y - y) * (b.x - a.x) < 0
        ? -1
        : 1;
    };
    const [touched, touchDistance] = parkedFor >= 0 ? nearest(pointer.x, pointer.y) : [-1, 0];
    const closeness = touched < 0 ? 0 : 1 - touchDistance / radius;
    if (touched >= 0) {
      if (!s.touchSide || s.touchStrength < 0.05)
        s.touchSide = sideOf(touched, pointer.x, pointer.y);
      s.touchDistance = (count - 1 - touched) * POINT_SPACING;
    }
    if (tap) {
      const [poked] = nearest(tap.x, tap.y);
      if (poked >= 0) {
        s.poke = {
          at: now,
          distance: (count - 1 - poked) * POINT_SPACING,
          side: sideOf(poked, tap.x, tap.y),
          x: tap.x,
          y: tap.y,
        };
      }
      tap = null;
    }
    s.touchStrength += (closeness - s.touchStrength) * Math.min(1, dt * 9);
    if (s.poke && now - s.poke.at > 1100) s.poke = null;
    const poke = s.poke;
    if (s.touchStrength <= 0.01 && !poke) return { points, swell };
    const age = poke ? (now - poke.at) / 1000 : 0;
    const bent = points.map((_, i) => {
      const fromHead = (count - 1 - i) * POINT_SPACING;
      const falloff = gaussian(Math.abs(fromHead - s.touchDistance), 58);
      let offset = (s.touchSide || 1) * s.touchStrength * falloff * 10;
      swell[i] = s.touchStrength * falloff * 0.22;
      if (poke) {
        const fromPoke = Math.abs(fromHead - poke.distance);
        const wave = gaussian(fromPoke - age * 430, 60) * (1 - age / 1.1);
        const flinch = gaussian(fromPoke, 50) * Math.exp(-age * 5);
        offset += Math.sin((fromPoke - age * 430) * 0.055) * 5.5 * wave + poke.side * 7 * flinch;
        swell[i] += wave * 0.3 + flinch * 0.3;
      }
      return bendPoint(points, i, offset * Math.min(1, fromHead / 60) * Math.min(1, i / 8));
    });
    return { points: bent, swell };
  }

  function bendPoint(points: Point[], i: number, offset: number): Point {
    const a = points[Math.max(0, i - 1)];
    const b = points[Math.min(points.length - 1, i + 1)];
    const tx = b.x - a.x;
    const ty = b.y - a.y;
    const length = Math.hypot(tx, ty) || 1;
    return point(points[i].x - (ty / length) * offset, points[i].y + (tx / length) * offset);
  }

  function curlTail(points: Point[], now: number, hissing: boolean): void {
    const count = Math.min(points.length - 2, 22);
    const wag = Math.max(0, Math.sin(now / 1700)) * 4;
    const curled: Point[] = [];
    for (let i = 0; i < count; i++) {
      const falloff = (1 - i / count) ** 2;
      const rattle = hissing ? Math.sin(now / 16 + i * 0.38) * 4 : 0;
      curled.push(bendPoint(points, i, (Math.sin(now / 260 - i * 0.3) * wag + rattle) * falloff));
    }
    for (let i = 0; i < count; i++) points[i] = curled[i];
  }

  function draw(s: SnakeState, now: number, dt: number): void {
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.clearRect(0, 0, viewport.width, viewport.height);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalAlpha = 1;
    const parkedFor = s.parkedAt ? (now - s.parkedAt) / 1000 : -1;
    const width = maxWidth();
    const hissAge = s.hissAt ? (now - s.hissAt) / 1000 : -1;
    const hissing = hissAge >= 0 && hissAge < 1.1;
    let pulledBack = 0;
    if (s.recoil) {
      const age = (now - s.recoil.at) / 1000;
      pulledBack =
        s.recoil.distance *
        smoothstep(0, 0.13, age) *
        (1 - smoothstep(s.recoil.hold, s.recoil.hold + 1.1, age));
      if (age > s.recoil.hold + 1.2) s.recoil = null;
    }
    const headAt = s.head - (parkedFor >= 0 ? pulledBack : 0);
    const sampled = sampleTrack(s.track, s.tail, Math.max(s.tail + 12, headAt));
    const count = sampled.length;
    if (count < 4) return;
    if (parkedFor >= 0 || hissing) curlTail(sampled, now, hissing);
    const { points, swell } = feelTouch(s, sampled, parkedFor, now, dt);
    let angle: number;
    let sleeping = false;
    if (parkedFor >= 0 && count > 12) {
      sleeping = poseHead({
        state: s,
        viewport,
        pointer,
        card: cardBox(),
        next: nextRect(),
        now,
        dt,
        points,
        parkedFor,
        hissing,
        hissAge,
      });
      const headAngle = s.headPose?.angle ?? s.spineAngle;
      angle = s.spineAngle + clamp(wrapAngle(headAngle - s.spineAngle), -0.3, 0.3);
    } else {
      angle = headingOf(points, 5);
    }
    s.points = points;
    const headPoint = points[count - 1];
    const grow = s.emerging ? clamp((s.head - s.headStart) / 110, 0, 1) : 1;
    if (s.emerging && parkedFor >= 0) s.emerging = false;
    const breath = parkedFor >= 0 ? Math.sin(now / (sleeping ? 1100 : 850)) : 0;
    const gulp = s.scene.gulp && parkedFor > 0.9 && parkedFor < 3 ? (parkedFor - 0.9) / 2.1 : -1;
    if (s.logo) {
      const fade = smoothstep(s.logo.arcLength * 0.35, s.logo.arcLength * 1.25, s.tail);
      if (fade >= 1 || s.parkedAt) s.logo = null;
      else drawLogoTile(ctx, s.logo, fade, now);
    }
    const mark = s.logo ?? s.goal;
    const markScale = s.logo ? s.logo.scale : (s.goal?.scale ?? 0);
    const markOf = (i: number): number =>
      mark ? markAt(s, headAt - (count - 1 - i) * POINT_SPACING) : 0;
    const widthParams: BodyWidthParams = {
      count,
      maxWidth: width,
      grow,
      breath,
      swell,
      gulp,
      markAt: markOf,
      markWidth: mark ? markScale * LOGO_ARC_WIDTH : 0,
    };
    const widthAt = (i: number): number => bodyWidth(widthParams, i);
    drawShadow(ctx, points, width, mark ? markOf(count >> 1) : 0);
    const thinking = s.mood === "think";
    const shimmer =
      (parkedFor >= 0 && (thinking ? 1 : 0)) || (parkedFor >= 0 && parkedFor % 5 < 1.2)
        ? (thinking ? parkedFor * 0.8 : (parkedFor % 5) / 1.2) % 1
        : -1;
    drawBody(ctx, { points, widthAt, markAt: markOf, maxWidth: width, shimmer });
    drawBackBars(ctx, {
      points,
      widthAt,
      markAt: markOf,
      maxWidth: width,
      count: 3 + s.stepIndex,
      talking: (s.mood === "talk" || Boolean(s.speech)) && parkedFor >= 0,
      now,
    });
    const headMark = markOf(count - 1);
    if (headMark < 1) {
      ctx.globalAlpha = 1 - headMark;
      drawHead(ctx, {
        now,
        parkedFor,
        position: headPoint,
        angle,
        scale: (width / 12.4) * (0.4 + 0.6 * grow),
        hissing,
        hissAge,
        sleeping,
        awake: s.awake,
        petAt: s.petAt,
        mood: s.mood,
        headset: Boolean(s.scene.headset),
        pupils: s.headPose ? point(s.headPose.pupilX, s.headPose.pupilY) : null,
        fontFamily: options.fontFamily,
      });
      ctx.globalAlpha = 1;
    }
    if (headMark > 0) {
      ctx.globalAlpha = Math.min(1, headMark * 1.6);
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(headPoint.x, headPoint.y, markScale * LOGO_DOT.r, 0, FULL_TURN);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (s.speech) {
      const speaking = drawBubble(ctx, {
        now,
        head: headPoint,
        speech: s.speech,
        card: cardBox(),
        target: s.target,
        avoidTarget: s.scene.kind !== "peek",
        zoom: zoom(),
        viewport,
        fontFamily: options.fontFamily,
      });
      if (!speaking) s.speech = null;
    }
    beats(s, now, parkedFor);
    placeHitArea(s, headPoint, parkedFor);
  }

  /** Never over the «Next» button, so the head can't swallow its clicks. */
  function placeHitArea(s: SnakeState, head: Point, parkedFor: number): void {
    const button = nextRect();
    const nearButton =
      button.width &&
      head.x > button.left - 24 &&
      head.x < button.left + button.width + 24 &&
      head.y > button.top - 24 &&
      head.y < button.top + button.height + 24;
    const visible =
      parkedFor > 0.2 && !s.endedAt && !cancelShoo && (liesOnButton(s.scene) || !nearButton);
    hitArea.style.display = visible ? "block" : "none";
    if (visible) hitArea.style.transform = `translate(${head.x}px,${head.y}px) scale(${zoom()})`;
  }

  function nudge(s: SnakeState, until: number): void {
    s.nudgeUntil = until;
    options.onNudge();
  }

  /** After parking: the greeting, then the chatter lines or the tip, then a nudge of «Next». */
  function beats(s: SnakeState, now: number, parkedFor: number): void {
    if (parkedFor < 0 || s.endedAt) return;
    if (!(s.toldFlags & GREETED) && parkedFor > 0.45) {
      s.toldFlags |= GREETED;
      if (!s.speech) speak(s.scene.say, 2.5);
    }
    const { chatter } = s.scene;
    if (chatter) {
      const i = s.chatterIndex;
      if (i < chatter.length && !s.speech && !s.petAt && parkedFor > 3.4 + i * 4.2 && !taps) {
        s.chatterIndex = i + 1;
        speak(chatter[i], 3);
        if (i === chatter.length - 1) nudge(s, now + NUDGE_AFTER_CHATTER_MS);
      }
      return;
    }
    if (s.toldFlags & TIPPED || parkedFor <= 5.2) return;
    s.toldFlags |= TIPPED;
    s.nudgeUntil = now + NUDGE_AFTER_TIP_MS;
    if (s.scene.tip && !s.speech) speak(s.scene.tip, 2.8);
    if (!liesOnButton(s.scene)) options.onNudge();
  }

  function setBelowCard(below: boolean): void {
    if (!state || state.endedAt) return;
    const kind = state.scene.kind;
    const under = kind === "peek" || (below && !liesOnButton(state.scene));
    canvas.style.zIndex = String(under ? zIndex + 1 : zIndex + 3);
    hitArea.style.zIndex = String(under ? zIndex + 1 : zIndex + 4);
  }

  function destroy(): void {
    listeners.abort();
    timers.forEach(clearTimeout);
    timers.clear();
    cancelAnimationFrame(frameId);
    frameId = 0;
    homeParts().forEach((part) => {
      part.style.opacity = "";
    });
    state = null;
    canvas.remove();
    hitArea.remove();
    hiss.dispose();
  }

  return { show, setBelowCard, shoo, end, destroy };
}
