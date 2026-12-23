import { Fragment } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import type { AssistantPending } from "@dashboard/types";

interface AssistantPendingCardProps {
  pending: AssistantPending;
  isDisabled: boolean;
  onDecision: (approve: boolean) => void;
}

export const AssistantPendingCard = ({
  pending,
  isDisabled,
  onDecision,
}: AssistantPendingCardProps) => {
  const tActions = useTranslations("common.actions");

  return (
    <div role="group" aria-label={pending.title} className="bg-card ml-10 rounded-xl border p-3">
      <p className="text-sm font-medium">{pending.title}</p>
      {pending.details.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          {pending.details.map((detail) => (
            <Fragment key={detail.key}>
              <dt className="text-muted-foreground">{detail.label}</dt>
              <dd className="min-w-0 wrap-break-word">{detail.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}
      <div className="mt-3 flex gap-2">
        <Button type="button" size="sm" disabled={isDisabled} onClick={() => onDecision(true)}>
          {tActions("confirm")}
        </Button>
        <Button
          type="button"
          size="sm"
          variant="outline"
          disabled={isDisabled}
          onClick={() => onDecision(false)}
        >
          {tActions("cancel")}
        </Button>
      </div>
    </div>
  );
};
