import type { DemoScenarioId } from "@/components/landing/copy/client-types";
import type { Speaker } from "@/components/landing/data";
import type { Locale } from "@/lib/i18n/config";

export type DemoLineText = Readonly<Record<Locale, string>>;

export interface DemoLine {
  readonly speaker: Speaker;
  readonly at: number;
  readonly text: DemoLineText;
}

export interface DemoScenario {
  readonly id: DemoScenarioId;
  readonly audioSrc: string;
  readonly chat: readonly DemoLine[];
}
