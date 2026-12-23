import { useTranslations } from "next-intl";
import { ResultBadge, type ResultTone } from "./result-badge";
import {
  DEFAULT_OUTCOME_VARIANT,
  formatOutcomeLabel,
  getOutcomeConfig,
  type CallOutcomeVariant,
} from "@dashboard/call-outcome";
import type { CallLog, CallResultType } from "@dashboard/types";

const RESULT_TONES: Record<CallResultType, ResultTone> = {
  booking: "ok",
  payment: "ok",
  request: "ok",
  callback: "fw",
  needs_attention: "fw",
  not_reached: "no",
  refusal: "err",
  do_not_call: "err",
};

const OUTCOME_TONES: Record<CallOutcomeVariant, ResultTone> = {
  success: "ok",
  warning: "fw",
  secondary: "no",
  destructive: "err",
};

interface CallResultCellProps {
  call: CallLog;
}

export const CallResultCell = ({ call }: CallResultCellProps) => {
  const t = useTranslations("callResults");
  const tOutcomes = useTranslations("callResults.outcomes");
  const { result } = call;

  if (!result) {
    if (call.ended_at === null) return <ResultBadge tone="no" label={t("inProgress")} />;
    const variant = getOutcomeConfig(call.outcome)?.variant ?? DEFAULT_OUTCOME_VARIANT;
    return (
      <ResultBadge
        tone={OUTCOME_TONES[variant]}
        label={formatOutcomeLabel(call.outcome, tOutcomes)}
      />
    );
  }

  const isUnseenAction = result.action_required && call.result_seen === false;

  return (
    <span className="flex max-w-full min-w-0 items-center gap-2">
      <ResultBadge tone={RESULT_TONES[result.type]} label={result.title} />
      {isUnseenAction && (
        <>
          <span aria-hidden="true" className="bg-primary size-2 rounded-full" />
          <span className="sr-only">{t("unseen")}</span>
        </>
      )}
    </span>
  );
};
