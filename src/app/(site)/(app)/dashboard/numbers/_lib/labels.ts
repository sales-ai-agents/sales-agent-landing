import type { TranslationKey, Translator } from "@/lib/i18n/types";
import { formatHour } from "./number-schedule";
import type { AgentNumber } from "@dashboard/types";

type NumbersTranslator = Translator<"numbers">;

export const resolveNumberTypeLabel = (t: NumbersTranslator, { source }: AgentNumber): string => {
  const key = `table.numberType.${source}` as TranslationKey<"numbers">;
  return t.has(key) ? t(key) : "";
};

interface CallerIdBadge {
  label: string;
  className: string;
  hint?: string;
}

export const resolveCallerIdBadge = (t: NumbersTranslator, callerId: boolean): CallerIdBadge =>
  callerId
    ? { label: t("table.callerId.visible"), className: "bg-success/10 text-success" }
    : {
        label: t("table.callerId.inboundOnly"),
        className: "bg-muted text-muted-foreground",
        hint: t("table.callerId.inboundOnlyHint"),
      };

export const formatNumberHours = ({ hour_from: from, hour_to: to }: AgentNumber): string | null =>
  from > 0 || to > 0 ? `${formatHour(from)}–${formatHour(to)}` : null;

export const formatDailyCap = (t: NumbersTranslator, dailyCap: number): string | null =>
  dailyCap > 0 ? t("table.dailyCap", { count: dailyCap }) : null;
