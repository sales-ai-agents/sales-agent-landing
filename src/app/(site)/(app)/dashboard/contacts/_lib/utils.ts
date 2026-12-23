import type { Translator } from "@/lib/i18n/types";
import { formatOutcomeLabel, getOutcomeConfig, type CallOutcomeKey } from "@dashboard/call-outcome";
import type { ConsentStatus } from "@dashboard/types";

interface ConsentDisplay {
  label: string;
  color: string;
  dot: string;
}

type LastCallResultKey = "goalReached" | "unreachable" | "refused" | "callback";

const LAST_CALL_RESULT_GROUPS: Partial<Record<CallOutcomeKey, LastCallResultKey>> = {
  meeting: "goalReached",
  noAnswer: "unreachable",
  noTime: "unreachable",
  hungUp: "unreachable",
  poorAudio: "unreachable",
  personNotReached: "unreachable",
  refusal: "refused",
  notInterested: "refused",
  callback: "callback",
};

export const formatConsentLabel = (
  consent: ConsentStatus,
  t: Translator<"contacts.consent">
): ConsentDisplay => {
  switch (consent) {
    case "granted":
      return { label: t("granted"), color: "text-success", dot: "bg-success" };
    case "pending":
      return { label: t("pending"), color: "text-warning", dot: "bg-warning" };
    default:
      return { label: "—", color: "text-muted-foreground", dot: "bg-muted" };
  }
};

export const formatLastCallResult = (
  result: string | null,
  t: Translator<"contacts.lastCallResult">,
  tOutcomes: Translator<"callResults.outcomes">
): string => {
  if (!result) return "";
  const outcomeKey = getOutcomeConfig(result)?.key;
  const group = outcomeKey ? LAST_CALL_RESULT_GROUPS[outcomeKey] : undefined;
  return group ? t(group) : formatOutcomeLabel(result, tOutcomes);
};
