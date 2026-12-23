import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import { Alert, AlertDescription, buttonVariants } from "@/components/ui";
import { useErrorMessages } from "@/lib/hooks";

export type CampaignBlockCode =
  | "verification_required"
  | "minutes_exhausted"
  | "plan_expired"
  | "calls_blocked"
  | "email_not_verified"
  | "daily_limit";

type BlockActionKey = "verifyLegalEntity" | "verifyEmail" | "billing";

interface BlockAction {
  href: string;
  labelKey: BlockActionKey;
}

const VERIFICATION_ACTION: BlockAction = {
  href: "/dashboard/settings#verification",
  labelKey: "verifyLegalEntity",
};

const EMAIL_ACTION: BlockAction = {
  href: "/dashboard/settings#s-me",
  labelKey: "verifyEmail",
};

const BILLING_ACTION: BlockAction = { href: "/dashboard/billing", labelKey: "billing" };

const BLOCK_ACTIONS: Record<CampaignBlockCode, BlockAction | null> = {
  verification_required: VERIFICATION_ACTION,
  email_not_verified: EMAIL_ACTION,
  minutes_exhausted: BILLING_ACTION,
  plan_expired: BILLING_ACTION,
  calls_blocked: null,
  daily_limit: null,
};

const BLOCK_CODES: ReadonlySet<string> = new Set(Object.keys(BLOCK_ACTIONS));

export const isCampaignBlockCode = (code: string): code is CampaignBlockCode =>
  BLOCK_CODES.has(code);

interface CampaignBlockedAlertProps {
  code: CampaignBlockCode;
}

export const CampaignBlockedAlert = ({ code }: CampaignBlockedAlertProps) => {
  const t = useTranslations("campaigns.blocked.actions");
  const errorMessages = useErrorMessages();
  const action = BLOCK_ACTIONS[code];

  return (
    <Alert variant="warning">
      <TriangleAlert aria-hidden="true" />
      <AlertDescription className="gap-2">
        <p>{errorMessages.fromCode(code, "campaign")}</p>
        {action && (
          <Link href={action.href} className={buttonVariants({ variant: "outline", size: "sm" })}>
            {t(action.labelKey)}
          </Link>
        )}
      </AlertDescription>
    </Alert>
  );
};
