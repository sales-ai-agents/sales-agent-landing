import type { Translator } from "@/lib/i18n/types";
import type { CallOutcome } from "@dashboard/types";

export type CallOutcomeKey =
  | "meeting"
  | "refusal"
  | "neutral"
  | "noAnswer"
  | "noTime"
  | "notInterested"
  | "hungUp"
  | "callback"
  | "poorAudio"
  | "personNotReached"
  | "notConnected";

export type CallOutcomeVariant = "success" | "warning" | "secondary" | "destructive";

export interface OutcomeConfig {
  key: CallOutcomeKey;
  variant: CallOutcomeVariant;
}

const OUTCOME_MAP: Partial<Record<string, OutcomeConfig>> = {
  зустріч: { key: "meeting", variant: "success" },
  відмова: { key: "refusal", variant: "destructive" },
  нейтрально: { key: "neutral", variant: "secondary" },
  "не відповів": { key: "noAnswer", variant: "warning" },
  "немає часу": { key: "noTime", variant: "warning" },
  "не цікаво": { key: "notInterested", variant: "warning" },
  скинув: { key: "hungUp", variant: "warning" },
  передзвонити: { key: "callback", variant: "secondary" },
  "погано чути": { key: "poorAudio", variant: "warning" },
  "не дійшли до людини": { key: "personNotReached", variant: "warning" },
  "не з'єдналось": { key: "notConnected", variant: "secondary" },
};

export const DEFAULT_OUTCOME_VARIANT: CallOutcomeVariant = "secondary";

export const getOutcomeConfig = (outcome: CallOutcome | null): OutcomeConfig | undefined =>
  outcome ? OUTCOME_MAP[outcome] : undefined;

export const formatOutcomeLabel = (
  outcome: CallOutcome | null,
  t: Translator<"callResults.outcomes">
): string => {
  if (!outcome) return t("none");
  const config = getOutcomeConfig(outcome);
  return config ? t(config.key) : outcome;
};
