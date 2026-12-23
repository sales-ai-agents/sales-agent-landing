import type { TourStep } from "./tour-steps";

export interface CardPosition {
  left: number;
  top: number;
}

export interface CardPlacement extends CardPosition {
  target: DOMRect | null;
  /** No room at all and the card covers the target: the snake must go under the card. */
  covers: boolean;
}

interface PlacementOptions {
  withSnake: boolean;
  /** The first card stands low: the space above it is the stage of the snake. */
  stage: boolean;
}

const SCREEN_MARGIN = 12;
const NARROW_VIEWPORT = 860;
const COMPACT_VIEWPORT = 980;
const SMALL_VIEWPORT = 640;
const SNAKE_GAP_NARROW = 32;
const SNAKE_GAP_WIDE = 62;
const PLAIN_GAP = 18;
const STAGE_MIN_TOP_SMALL = 186;
const STAGE_MIN_TOP = 200;
const COVER_INSET = 14;

export type TargetPresence = "shown" | "hidden" | "missing";

/** Only `missing` is worth waiting for; `hidden` (e.g. the sidebar on mobile) will not show up. */
export function targetPresence(selector: string): TargetPresence {
  const elements = [...document.querySelectorAll(selector)];
  if (!elements.length) return "missing";
  return elements.some((element) => element.checkVisibility()) ? "shown" : "hidden";
}

export const findTarget = (selector: string | undefined): Element | null =>
  selector
    ? ([...document.querySelectorAll(selector)].find((element) => element.checkVisibility()) ??
      null)
    : null;

const isPinned = (element: Element): boolean => {
  for (
    let node: Element | null = element;
    node && node !== document.body;
    node = node.parentElement
  ) {
    const { position } = getComputedStyle(node);
    if (position === "fixed" || position === "sticky") return true;
  }
  return false;
};

function resolveTarget(step: TourStep, cardHeight: number): Element | null {
  const element = findTarget(step.target);
  if (!element || !step.compactTarget) return element;
  const tooTall = element.getBoundingClientRect().height + cardHeight + 110 > window.innerHeight;
  if (window.innerWidth > COMPACT_VIEWPORT && !tooTall) return element;
  return findTarget(step.compactTarget) ?? element;
}

/** `instant` overrides the global smooth scrolling, so the target is measured where it ends up. */
function revealTarget(element: Element, cardWidth: number, cardHeight: number): void {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const rect = element.getBoundingClientRect();
  if (width < NARROW_VIEWPORT) {
    const offScreen = rect.top < 8 || rect.bottom + cardHeight + 30 > height;
    if (!isPinned(element) && offScreen)
      window.scrollBy({ top: rect.top - 14, behavior: "instant" });
    return;
  }
  const noRoomAround =
    rect.right + cardWidth + 44 >= width &&
    rect.bottom + cardHeight + 62 >= height &&
    rect.top - cardHeight - 62 < SCREEN_MARGIN;
  if (noRoomAround && rect.height + cardHeight + 100 <= height) {
    window.scrollBy({ top: rect.top - (cardHeight + 76), behavior: "instant" });
  } else if (rect.top < 70 || rect.bottom > height - 20) {
    element.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
  }
}

function positionNextTo(
  rect: DOMRect,
  cardWidth: number,
  cardHeight: number,
  gap: number
): CardPosition {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width < NARROW_VIEWPORT) {
    const left = (width - cardWidth) / 2;
    if (rect.bottom + cardHeight + gap + SCREEN_MARGIN < height)
      return { left, top: rect.bottom + gap };
    if (rect.top - cardHeight - gap > SCREEN_MARGIN)
      return { left, top: rect.top - cardHeight - gap };
    return { left, top: height - cardHeight - SCREEN_MARGIN };
  }
  if (rect.right + cardWidth + gap + 6 < width) {
    return { left: rect.right + gap, top: rect.top + rect.height / 2 - cardHeight / 2 };
  }
  const left = rect.left + rect.width / 2 - cardWidth / 2;
  if (rect.bottom + cardHeight + gap < height) return { left, top: rect.bottom + gap };
  return { left, top: rect.top - cardHeight - gap };
}

function centered(cardWidth: number, cardHeight: number, stage: boolean): CardPosition {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const top = (height - cardHeight) / 2;
  if (!stage) return { left: (width - cardWidth) / 2, top };
  const minTop = width < SMALL_VIEWPORT ? STAGE_MIN_TOP_SMALL : STAGE_MIN_TOP;
  return {
    left: (width - cardWidth) / 2,
    top: Math.min(height - cardHeight - SCREEN_MARGIN, Math.max(top, minTop)),
  };
}

const overlaps = (position: CardPosition, width: number, height: number, rect: DOMRect): boolean =>
  !(
    position.left + width < rect.left + COVER_INSET ||
    position.left > rect.right - COVER_INSET ||
    position.top + height < rect.top + COVER_INSET ||
    position.top > rect.bottom - COVER_INSET
  );

export function placeCard(
  card: HTMLElement,
  step: TourStep,
  options: PlacementOptions
): CardPlacement {
  const cardWidth = card.offsetWidth;
  const cardHeight = card.offsetHeight;
  const element = resolveTarget(step, cardHeight);
  let position = centered(cardWidth, cardHeight, options.stage && options.withSnake);
  let target: DOMRect | null = null;
  if (element) {
    revealTarget(element, cardWidth, cardHeight);
    target = element.getBoundingClientRect();
    const gap = options.withSnake
      ? window.innerWidth < NARROW_VIEWPORT
        ? SNAKE_GAP_NARROW
        : SNAKE_GAP_WIDE
      : PLAIN_GAP;
    position = positionNextTo(target, cardWidth, cardHeight, gap);
  }
  const left = Math.max(
    SCREEN_MARGIN,
    Math.min(position.left, window.innerWidth - cardWidth - SCREEN_MARGIN)
  );
  const top = Math.max(
    SCREEN_MARGIN,
    Math.min(position.top, window.innerHeight - cardHeight - SCREEN_MARGIN)
  );
  const covers = Boolean(target && overlaps({ left, top }, cardWidth, cardHeight, target));
  return { left, top, target, covers };
}
