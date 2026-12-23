import type { Speech } from "./draw-bubble";
import type { StageLogo } from "./draw-logo";
import type { Point, Rect, Track } from "./geometry";
import type { Guide } from "./paths";
import type { SnakeMood, SnakeScene } from "./types";

/** One trip of the head along a path; the body follows its exact track. */
export interface Leg {
  guide?: (head: Point) => Guide;
  way?: (head: Point, angle: number) => Point[];
  sway?: number;
  fast?: boolean;
  /** Seconds; derived from the length of the trip when not set. */
  duration?: number;
  jump?: { point: Point; angle: number };
  /** Seconds to wait off the screen before the leg starts. */
  wait?: number;
}

export interface HeadPose {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  angularVelocity: number;
  pupilX: number;
  pupilY: number;
}

export type GazeFocus = "card" | "next" | "you" | "far";

export interface Gaze {
  focus: GazeFocus;
  until: number;
  tilt: number;
  offsetX: number;
  offsetY: number;
  farX: number;
  farY: number;
}

export interface Recoil {
  at: number;
  distance: number;
  /** Seconds the head stays pulled back. */
  hold: number;
}

export interface Poke {
  at: number;
  /** Distance of the poked point from the head, along the body. */
  distance: number;
  side: number;
  x: number;
  y: number;
}

export interface Goal {
  scale: number;
  length: number;
}

export const GREETED = 1;
export const TIPPED = 2;

export interface SnakeState {
  restBody: Point[];
  emerging: boolean;
  zoom: number;
  zoomTarget: number;
  zoomAtEnd: number;
  logo: StageLogo | null;
  placementKey: number[] | null;
  stepIndex: number;
  mood: SnakeMood;
  scene: SnakeScene;
  target: Rect;
  anchor: Point;
  targetLength: number;
  startLength: number;
  length: number;
  track: Track;
  headStart: number;
  head: number;
  tail: number;
  legStartedAt: number;
  legDuration: number;
  parkedAt: number;
  waitUntil: number;
  endedAt: number;
  queue: Leg[];
  goal: Goal | null;
  onEnded: (() => void) | null;
  points: Point[] | null;
  headPose: HeadPose | null;
  spineAngle: number;
  gaze: Gaze | null;
  recoil: Recoil | null;
  poke: Poke | null;
  touchSide: number;
  touchStrength: number;
  touchDistance: number;
  speech: Speech | null;
  toldFlags: number;
  chatterIndex: number;
  afterLine: string;
  hissAt: number;
  awake: boolean;
  petAt: number;
  nudgeUntil: number;
}

const EMPTY_TRACK: Track = { points: [], distances: [0], length: 0 };
const EMPTY_RECT: Rect = { left: 0, top: 0, width: 0, height: 0 };

export function createState(
  restBody: Point[],
  emerging: boolean,
  logo: StageLogo | null
): SnakeState {
  return {
    restBody,
    emerging,
    zoom: 1,
    zoomTarget: 1,
    zoomAtEnd: 1,
    logo,
    placementKey: null,
    stepIndex: 0,
    mood: "idle",
    scene: { kind: "wrap", say: "", tip: "" },
    target: EMPTY_RECT,
    anchor: { x: 0, y: 0 },
    targetLength: 0,
    startLength: 0,
    length: 0,
    track: EMPTY_TRACK,
    headStart: 0,
    head: 0,
    tail: 0,
    legStartedAt: 0,
    legDuration: 1,
    parkedAt: 0,
    waitUntil: 0,
    endedAt: 0,
    queue: [],
    goal: null,
    onEnded: null,
    points: null,
    headPose: null,
    spineAngle: 0,
    gaze: null,
    recoil: null,
    poke: null,
    touchSide: 0,
    touchStrength: 0,
    touchDistance: 0,
    speech: null,
    toldFlags: 0,
    chatterIndex: 0,
    afterLine: "",
    hissAt: 0,
    awake: false,
    petAt: 0,
    nudgeUntil: 0,
  };
}

export const liesOnButton = (scene: SnakeScene): boolean =>
  scene.kind === "guard" || scene.kind === "sleep";
