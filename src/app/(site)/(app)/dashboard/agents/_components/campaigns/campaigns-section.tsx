"use client";

import { useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge, Button, Progress } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { useAccountTimeZone, useApiErrorToast, useFormatters } from "@/lib/hooks";
import { useCampaigns, useControlCampaign } from "@dashboard/hooks";
import type { Campaign, CampaignAction, CampaignStatus } from "@dashboard/types";
import {
  CampaignBlockedAlert,
  isCampaignBlockCode,
  type CampaignBlockCode,
} from "./campaign-blocked-alert";

type StatusVariant = "success" | "warning" | "secondary";

const STATUS_VARIANTS: Record<CampaignStatus, StatusVariant> = {
  running: "success",
  paused: "warning",
  stopped: "secondary",
  done: "secondary",
};

const CONTROLLABLE_STATUSES: ReadonlySet<string> = new Set<CampaignStatus>(["running", "paused"]);

const UNKNOWN_VARIANT: StatusVariant = "secondary";

const KNOWN_STATUSES: ReadonlySet<string> = new Set(Object.keys(STATUS_VARIANTS));

const isKnownStatus = (status: string): status is CampaignStatus => KNOWN_STATUSES.has(status);

const PERCENT = 100;

const calcProgress = ({ done, total }: Campaign): number =>
  total > 0 ? Math.min(PERCENT, (done / total) * PERCENT) : 0;

export const CampaignsSection = () => {
  const t = useTranslations("campaigns.section");
  const format = useFormatters();
  const showApiError = useApiErrorToast();
  const { data: campaigns = [] } = useCampaigns();
  const controlCampaign = useControlCampaign();
  const timeZone = useAccountTimeZone();

  const [stopTarget, setStopTarget] = useState<Campaign | null>(null);
  const [blockCode, setBlockCode] = useState<CampaignBlockCode | null>(null);

  if (campaigns.length === 0) return null;

  const pendingId = controlCampaign.isPending ? controlCampaign.variables?.campaign_id : null;

  const resolveStatusView = ({ status }: Campaign): { label: string; variant: StatusVariant } =>
    isKnownStatus(status)
      ? { label: t(`status.${status}`), variant: STATUS_VARIANTS[status] }
      : { label: t("status.unknown"), variant: UNKNOWN_VARIANT };

  const control = (campaign: Campaign, action: CampaignAction, onDone?: () => void): void => {
    setBlockCode(null);
    controlCampaign.mutate(
      { campaign_id: campaign.id, action },
      {
        onSuccess: onDone,
        onError: (error) => {
          if (error instanceof ApiError && isCampaignBlockCode(error.code)) {
            setBlockCode(error.code);
            return;
          }
          showApiError(error, "campaign");
        },
      }
    );
  };

  return (
    <section aria-labelledby="campaigns-title" className="space-y-3">
      <h2 id="campaigns-title" className="text-base font-semibold">
        {t("title")}
      </h2>

      {blockCode && <CampaignBlockedAlert code={blockCode} />}

      <ul className="space-y-3">
        {campaigns.map((campaign) => {
          const status = resolveStatusView(campaign);
          const isBusy = pendingId === campaign.id;

          return (
            <li
              key={campaign.id}
              className="border-border bg-background space-y-3 rounded-2xl border p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{campaign.name}</p>
                  <p className="text-muted-foreground text-xs">
                    {t("startedAt", { date: format.dateShort(campaign.created_at, timeZone) })}
                  </p>
                </div>
                <Badge variant={status.variant}>{status.label}</Badge>
              </div>

              <div className="flex items-center gap-3">
                <Progress value={calcProgress(campaign)} className="w-full" />
                <span className="shrink-0 text-xs">
                  {format.number(campaign.done)} / {format.number(campaign.total)}
                </span>
              </div>

              {CONTROLLABLE_STATUSES.has(campaign.status) && (
                <div className="flex flex-wrap gap-2">
                  {campaign.status === "running" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => control(campaign, "pause")}
                    >
                      <Pause aria-hidden="true" />
                      {t("actions.pause")}
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBusy}
                      onClick={() => control(campaign, "resume")}
                    >
                      <Play aria-hidden="true" />
                      {t("actions.resume")}
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="text-destructive"
                    disabled={isBusy}
                    onClick={() => setStopTarget(campaign)}
                  >
                    <Square aria-hidden="true" />
                    {t("actions.stop")}
                  </Button>
                </div>
              )}
            </li>
          );
        })}
      </ul>

      <ConfirmDialog
        open={stopTarget !== null}
        title={t("stopDialog.title")}
        description={t("stopDialog.description")}
        confirmLabel={t("stopDialog.confirm")}
        isDestructive
        isPending={controlCampaign.isPending}
        onConfirm={() => stopTarget && control(stopTarget, "stop", () => setStopTarget(null))}
        onOpenChange={(open) => !open && setStopTarget(null)}
      />
    </section>
  );
};
