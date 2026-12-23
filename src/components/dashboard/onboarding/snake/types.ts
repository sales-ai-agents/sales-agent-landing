import type { Rect } from "./geometry";

/**
 * - `stage`  big, lies on top of the card (first step)
 * - `wrap`   curls round the target
 * - `guard`  lies on the «Next» button, hisses and runs when it is pressed
 * - `sleep`  sleeps on the «Next» button, wakes up when it is pressed
 * - `drop`   leaves the screen and comes back from above
 * - `home`   lies by the help button (last step)
 * - `peek`   peeks over the card when the step has no target on screen
 */
export type SnakeSceneKind = "stage" | "wrap" | "guard" | "sleep" | "drop" | "home" | "peek";

export type SnakeMood = "talk" | "listen" | "think" | "idle";

export interface SnakeScene {
  kind: SnakeSceneKind;
  say: string;
  /** Said one after another instead of the tip. */
  chatter?: readonly string[];
  /** Teaser for the next step, said a few seconds after arrival. */
  tip: string;
  headset?: boolean;
  gulp?: boolean;
}

export interface SnakeReactions {
  hiss: string;
  hide: string;
  escape: string;
  back: string;
  pet: string;
  wake: string;
  startled: string;
}

export interface SnakeShowOptions {
  /** The highlighted element, or the card itself when the step has no target. */
  target: Rect;
  scene: SnakeScene;
  mood: SnakeMood;
  stepIndex: number;
  hasTarget: boolean;
}

export interface SnakeEngineOptions {
  /** Where the card is going, not where it is: the card glides between steps. Same for «Next». */
  getCardRect: () => Rect;
  getNextRect: () => Rect;
  getHome: () => SVGSVGElement | null;
  onNudge: () => void;
  onJolt: () => void;
  /** The snake was tapped while lying on the «Next» button. */
  onPressNext: () => void;
  reactions: SnakeReactions;
  label: string;
  fontFamily: string;
  zIndex: number;
  sound: boolean;
}

export interface SnakeEngine {
  show: (options: SnakeShowOptions) => void;
  setBelowCard: (below: boolean) => void;
  /**
   * «Next» was pressed. When the snake lies on the button it hisses, jumps off and calls
   * `onDone` a moment later; returns `false` when it did not react.
   */
  shoo: (onDone: () => void) => boolean;
  end: (onDone: () => void) => void;
  destroy: () => void;
}
