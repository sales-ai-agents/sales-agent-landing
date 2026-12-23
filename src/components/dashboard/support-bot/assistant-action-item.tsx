import Link from "next/link";
import { CheckCircle2, XCircle } from "lucide-react";
import { useTranslations } from "next-intl";

import { buttonVariants } from "@/components/ui";
import { getActionErrorMessage, getActionHref } from "@dashboard/assistant";
import type { AssistantAction } from "@dashboard/types";

interface AssistantActionItemProps {
  action: AssistantAction;
  onNavigate: () => void;
}

export const AssistantActionItem = ({ action, onNavigate }: AssistantActionItemProps) => {
  const t = useTranslations("assistant.actions");
  const tErrors = useTranslations("errors");
  const href = getActionHref(action);
  const StatusIcon = action.ok ? CheckCircle2 : XCircle;

  return (
    <li className="bg-card flex items-start gap-2 rounded-lg border px-3 py-2 text-xs">
      <StatusIcon
        className={action.ok ? "text-success mt-0.5 h-4 w-4" : "text-destructive mt-0.5 h-4 w-4"}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="font-medium">{action.title}</p>
        {!action.ok && (
          <p className="text-destructive">{getActionErrorMessage(action, tErrors, t("failed"))}</p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className={buttonVariants({ variant: "outline", size: "sm" })}
          onClick={onNavigate}
        >
          {t("open")}
        </Link>
      )}
    </li>
  );
};
