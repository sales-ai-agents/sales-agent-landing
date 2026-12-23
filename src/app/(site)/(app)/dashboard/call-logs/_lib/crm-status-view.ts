import { useTranslations } from "next-intl";

import {
  useAccountTimeZone,
  useErrorMessages,
  useFormatters,
  type ErrorMessages,
} from "@/lib/hooks";
import type { Formatters } from "@/lib/i18n/formatters";
import type { Translator } from "@/lib/i18n/types";
import { parseCrmReference } from "@dashboard/crm-reference";
import type { CrmStatus } from "@dashboard/types";

export type CrmStatusTone = "success" | "pending" | "warning" | "error" | "neutral";

export interface CrmStatusView {
  tone: CrmStatusTone;
  title: string;
  description: string | null;
  retryLabel: string | null;
  needsReconnect: boolean;
}

interface CrmStatusContext {
  t: Translator<"callLogs.crmStatus">;
  tStatus: Translator<"common.status">;
  format: Formatters;
  errorMessages: ErrorMessages;
  timeZone: string | undefined;
}

const CREDENTIAL_ERROR_CODES: ReadonlySet<string> = new Set([
  "auth_failed",
  "no_access",
  "leads_disabled",
]);

const DEFAULT_PROVIDER_NAME = "CRM";
const DESCRIPTION_SEPARATOR = " · ";

const view = (
  tone: CrmStatusTone,
  title: string,
  description: string | null,
  retryLabel: string | null = null,
  needsReconnect = false
): CrmStatusView => ({ tone, title, description, retryLabel, needsReconnect });

const describeSynced = (
  crm: CrmStatus,
  providerName: string,
  { t, format, timeZone }: CrmStatusContext
): CrmStatusView => {
  const reference = parseCrmReference(crm.external_id);
  const syncedAt = crm.synced_at ? format.dateTime(crm.synced_at, timeZone) : null;
  const noLink = crm.external_url ? null : t("synced.noDirectLink", { provider: providerName });
  const description = [syncedAt, noLink].filter(Boolean).join(DESCRIPTION_SEPARATOR) || null;
  const title = reference
    ? t("synced.titleWithReference", {
        reference: t(`reference.${reference.kind}`, { id: reference.id }),
      })
    : t("synced.title");

  return view("success", title, description);
};

const describeFailed = (
  crm: CrmStatus,
  providerName: string,
  { t, errorMessages }: CrmStatusContext
): CrmStatusView => {
  const retryLabel = crm.can_retry ? t("retry") : null;

  if (crm.will_retry) {
    return view(
      "warning",
      t("retrying.title", { provider: providerName }),
      t("retrying.description", { attempt: crm.attempts }),
      crm.can_retry ? t("retryNow") : null
    );
  }

  if (crm.error && CREDENTIAL_ERROR_CODES.has(crm.error)) {
    return view(
      "error",
      t("accessExpired.title"),
      t("accessExpired.description", { provider: providerName, action: t("retry") }),
      retryLabel,
      true
    );
  }

  return view(
    "error",
    t("failed.title"),
    errorMessages.fromCode(crm.error ?? "", "crm"),
    retryLabel
  );
};

const describeCallInProgress = ({ t }: CrmStatusContext): CrmStatusView =>
  view("neutral", t("callInProgress.title"), t("callInProgress.description"), t("sendToCrm"));

const describeCrmStatus = (crm: CrmStatus, context: CrmStatusContext): CrmStatusView | null => {
  if (!crm.configured || crm.state === "not_configured") return null;

  const { t, tStatus } = context;
  const providerName = crm.provider_name ?? DEFAULT_PROVIDER_NAME;
  const sendLabel = crm.can_retry ? t("sendToCrm") : null;

  switch (crm.state) {
    case "synced":
      return describeSynced(crm, providerName, context);
    case "pending":
      return view("pending", tStatus("sending"), t("pending.description"));
    case "failed":
      return describeFailed(crm, providerName, context);
    case "skipped":
      return view("neutral", t("notSent.title"), t("notSent.skipped"), sendLabel);
    case "not_queued":
      return view("neutral", t("notSent.title"), t("notSent.notQueued"), sendLabel);
    default:
      return null;
  }
};

export const useCrmStatusView = (
  crm: CrmStatus,
  isCallInProgress: boolean
): CrmStatusView | null => {
  const t = useTranslations("callLogs.crmStatus");
  const tStatus = useTranslations("common.status");
  const format = useFormatters();
  const errorMessages = useErrorMessages();
  const timeZone = useAccountTimeZone();
  const context: CrmStatusContext = { t, tStatus, format, errorMessages, timeZone };

  return isCallInProgress ? describeCallInProgress(context) : describeCrmStatus(crm, context);
};
