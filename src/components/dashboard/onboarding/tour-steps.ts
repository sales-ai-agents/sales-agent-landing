import { useMemo } from "react";
import { useTranslations } from "next-intl";

import type { SnakeMood, SnakeScene, SnakeSceneKind } from "./snake/types";

/** Values of `data-tour`; sidebar items get their navigation key from `DASHBOARD_NAV_ITEMS`. */
type TourTarget =
  | "integrations"
  | "stats"
  | "agents"
  | "createAgent"
  | "newAgent"
  | "contacts"
  | "callLogs"
  | "numbers"
  | "help";

export const tourSelector = (target: TourTarget): string => `[data-tour="${target}"]`;

const OVERVIEW_ROUTE = "/dashboard";
const AGENTS_ROUTE = "/dashboard/agents";

export const TOUR_START_ROUTE = OVERVIEW_ROUTE;

type TourChip = "claudeChat" | "claudeCode" | "minutes" | "calls" | "goals";

export const WELCOME_POINTS = ["connect", "describe", "setup", "confirm"] as const;

const WELCOME_CHATTER = ["pet", "vanish", "next"] as const;

interface TourStepConfig {
  id: string;
  route: string;
  /** Selector of the highlighted element; without it the card stands in the middle. */
  target?: string;
  /** A smaller part of the target, used when the card does not fit next to all of it. */
  compactTarget?: string;
  chips?: readonly TourChip[];
  intro?: boolean;
  scene: SnakeSceneKind;
  mood?: SnakeMood;
  headset?: boolean;
  gulp?: boolean;
}

const TOUR_STEPS = [
  { id: "welcome", route: OVERVIEW_ROUTE, intro: true, scene: "stage", mood: "talk" },
  {
    id: "integrations",
    route: OVERVIEW_ROUTE,
    target: tourSelector("integrations"),
    chips: ["claudeChat", "claudeCode"],
    scene: "wrap",
  },
  {
    id: "stats",
    route: OVERVIEW_ROUTE,
    target: tourSelector("stats"),
    compactTarget: `${tourSelector("stats")} > :first-child`,
    chips: ["minutes", "calls", "goals"],
    scene: "wrap",
    mood: "think",
    gulp: true,
  },
  { id: "agents", route: OVERVIEW_ROUTE, target: tourSelector("agents"), scene: "guard" },
  {
    id: "createAgent",
    route: AGENTS_ROUTE,
    target: tourSelector("createAgent"),
    scene: "wrap",
    mood: "talk",
    headset: true,
  },
  {
    id: "newAgent",
    route: AGENTS_ROUTE,
    target: tourSelector("newAgent"),
    scene: "drop",
    headset: true,
  },
  {
    id: "contacts",
    route: AGENTS_ROUTE,
    target: tourSelector("contacts"),
    scene: "wrap",
    headset: true,
  },
  {
    id: "callLogs",
    route: AGENTS_ROUTE,
    target: tourSelector("callLogs"),
    scene: "wrap",
    mood: "listen",
    headset: true,
  },
  { id: "numbers", route: AGENTS_ROUTE, target: tourSelector("numbers"), scene: "sleep" },
  {
    id: "help",
    route: OVERVIEW_ROUTE,
    target: tourSelector("help"),
    scene: "home",
    mood: "talk",
    headset: true,
  },
] as const satisfies readonly TourStepConfig[];

export type TourStepId = (typeof TOUR_STEPS)[number]["id"];

export interface TourStep extends Omit<TourStepConfig, "id" | "chips"> {
  id: TourStepId;
  title: string;
  text: string;
  chips: string[];
  mood: SnakeMood;
  snake: SnakeScene;
}

export const TOUR_LAST_STEP_INDEX = TOUR_STEPS.length - 1;

export const useTourSteps = (): readonly TourStep[] => {
  const t = useTranslations("onboarding");

  return useMemo(
    () =>
      TOUR_STEPS.map((step): TourStep => {
        const chips: readonly TourChip[] = "chips" in step ? step.chips : [];
        return {
          ...step,
          title: t(`steps.${step.id}.title`),
          text: t(`steps.${step.id}.text`),
          chips: chips.map((chip) => t(`chips.${chip}`)),
          mood: "mood" in step ? step.mood : "idle",
          snake: {
            kind: step.scene,
            say: t(`snake.lines.${step.id}.say`),
            tip: step.id === "welcome" ? "" : t(`snake.lines.${step.id}.tip`),
            chatter:
              step.id === "welcome"
                ? WELCOME_CHATTER.map((line) => t(`snake.chatter.${line}`))
                : undefined,
            headset: "headset" in step && step.headset,
            gulp: "gulp" in step && step.gulp,
          },
        };
      }),
    [t]
  );
};
