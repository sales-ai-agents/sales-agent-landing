"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button, Card } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useCrmIntegration } from "@dashboard/hooks";
import type { AvailableIntegration, CrmIntegration, CrmProvider } from "@dashboard/types";
import { CRM_PROVIDERS, describeCrmMode } from "../../_lib/crm-providers";
import { IntegrationLogo } from "../integration-logo";
import { CrmConnectDialog } from "./crm-connect-dialog";
import { CrmDisconnectButton } from "./crm-disconnect-button";
import { CrmSettings } from "./crm-settings";

interface CrmCardProps {
  integration: AvailableIntegration;
  provider: CrmProvider;
}

type CrmCardState = "idle" | "connected" | "error";

type CrmErrorTitleKey = "noAccess" | "leadsDisabled" | "keyExpired" | "webhookExpired";

const ERROR_TITLE_KEYS: Partial<Record<string, CrmErrorTitleKey>> = {
  no_access: "noAccess",
  leads_disabled: "leadsDisabled",
};

const resolveState = (crm: CrmIntegration | undefined, provider: CrmProvider): CrmCardState => {
  if (!crm?.connected || crm.provider !== provider) return "idle";
  return crm.status === "error" ? "error" : "connected";
};

const resolveErrorTitleKey = (crm: CrmIntegration, provider: CrmProvider): CrmErrorTitleKey => {
  const fromCode = crm.error ? ERROR_TITLE_KEYS[crm.error] : undefined;
  if (fromCode) return fromCode;

  return CRM_PROVIDERS[provider].credential.isSecret ? "keyExpired" : "webhookExpired";
};

const resolveReplacedName = (crm: CrmIntegration | undefined, provider: CrmProvider) => {
  if (!crm?.connected || !crm.provider || crm.provider === provider) return null;
  return crm.provider_name ?? CRM_PROVIDERS[crm.provider].name;
};

const StatusLine = ({
  tone,
  children,
}: {
  tone: "success" | "error" | "idle";
  children: string;
}) => (
  <div className="mt-1 flex items-center gap-1.5">
    <span
      aria-hidden="true"
      className={cn(
        "h-1.5 w-1.5 rounded-full",
        tone === "success" && "bg-success",
        tone === "error" && "bg-destructive",
        tone === "idle" && "bg-primary"
      )}
    />
    <span
      className={cn(
        "text-xs",
        tone === "success" && "text-success",
        tone === "error" && "text-destructive font-medium",
        tone === "idle" && "text-primary"
      )}
    >
      {children}
    </span>
  </div>
);

export const CrmCard = ({ integration, provider }: CrmCardProps) => {
  const t = useTranslations("integrations.crm");
  const tShared = useTranslations("integrations.shared");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const { data: crm } = useCrmIntegration();
  const [isConnectOpen, setIsConnectOpen] = useState(false);

  const config = CRM_PROVIDERS[provider];
  const state = resolveState(crm, provider);
  const connectedCrm = state === "idle" ? undefined : crm;
  const modeHint = connectedCrm ? describeCrmMode(connectedCrm, t) : null;

  return (
    <Card
      role="region"
      aria-label={config.name}
      className={cn("p-6", state === "error" && "ring-destructive/40 ring-2")}
    >
      <div className="flex items-start gap-4">
        <IntegrationLogo id={provider} />
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium">{config.name}</h2>

          {state === "idle" && (
            <>
              <StatusLine tone="idle">
                {integration.ready ? t("card.available") : tStatus("notConnected")}
              </StatusLine>
              <p className="text-muted-foreground mt-1 text-xs">
                {t(`providers.${provider}.idleDescription`)}
              </p>
            </>
          )}

          {state === "connected" && connectedCrm && (
            <>
              <StatusLine tone="success">
                {t("card.connectedTo", { account: connectedCrm.account ?? config.name })}
              </StatusLine>
              {modeHint && <p className="text-muted-foreground mt-1 text-xs">{modeHint}</p>}
            </>
          )}

          {state === "error" && connectedCrm && (
            <>
              <StatusLine tone="error">
                {t(`card.errorTitles.${resolveErrorTitleKey(connectedCrm, provider)}`)}
              </StatusLine>
              <p className="text-muted-foreground mt-1 text-xs">{t("card.errorHint")}</p>
            </>
          )}
        </div>
      </div>

      {state === "connected" && connectedCrm && <CrmSettings crm={connectedCrm} />}

      {state === "error" && (
        <div className="mt-4 flex items-center justify-between gap-2">
          <CrmDisconnectButton providerName={config.name} />
          <Button type="button" size="sm" onClick={() => setIsConnectOpen(true)}>
            {tShared("reconnect")}
          </Button>
        </div>
      )}

      {state === "idle" && (
        <div className="mt-4 flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="text-primary border-primary/40"
            disabled={!integration.ready}
            onClick={() => setIsConnectOpen(true)}
          >
            {integration.ready ? tActions("connect") : tStatus("comingSoon")}
          </Button>
        </div>
      )}

      <CrmConnectDialog
        provider={provider}
        open={isConnectOpen}
        replacedCrmName={resolveReplacedName(crm, provider)}
        onOpenChange={setIsConnectOpen}
      />
    </Card>
  );
};
