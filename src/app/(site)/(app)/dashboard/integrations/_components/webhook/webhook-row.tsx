"use client";

import { useState } from "react";
import { ChevronDown, KeyRound, Send, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";

import { Badge, Button, Switch } from "@/components/ui";
import { useAccountTimeZone, useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import type { Webhook } from "@dashboard/types";
import { useWebhookActions } from "./use-webhook-actions";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { WebhookDeliveries } from "./webhook-deliveries";
import type { RevealedSecret } from "./webhook-secret-dialog";
import { WebhookTestResult } from "./webhook-test-result";

interface WebhookRowProps {
  webhook: Webhook;
  onSecretRevealed: (revealed: RevealedSecret) => void;
}

type ConfirmAction = "reissue" | "delete";

export const WebhookRow = ({ webhook, onSecretRevealed }: WebhookRowProps) => {
  const t = useTranslations("integrations.webhook.row");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const format = useFormatters();
  const actions = useWebhookActions(webhook, onSecretRevealed);
  const timeZone = useAccountTimeZone();
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);
  const [isLogOpen, setIsLogOpen] = useState(false);

  const deliveriesId = `webhook-deliveries-${webhook.id}`;
  const lastDelivery = webhook.last_delivered_at
    ? format.dateTime(webhook.last_delivered_at, timeZone)
    : t("neverDelivered");

  const closeConfirm = (): void => setConfirmAction(null);

  return (
    <li className="border-border space-y-3 rounded-lg border p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="truncate text-sm font-medium" title={webhook.url}>
            {webhook.url}
          </p>
          <p className="text-muted-foreground text-xs">
            {t("meta", { createdAt: format.dateShort(webhook.created_at, timeZone), lastDelivery })}
          </p>
          {webhook.failed > 0 && (
            <Badge variant="warning">
              {t("failedCount", { count: format.number(webhook.failed) })}
            </Badge>
          )}
        </div>

        <label className="flex shrink-0 items-center gap-2 text-xs">
          <Switch
            size="sm"
            checked={webhook.is_active}
            disabled={actions.isToggling}
            onCheckedChange={actions.toggleActive}
          />
          {webhook.is_active ? tStatus("enabled") : tStatus("disabled")}
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={actions.isTesting}
          onClick={actions.sendTest}
        >
          <Send aria-hidden="true" />
          {actions.isTesting ? tStatus("sending") : t("sendTest")}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setConfirmAction("reissue")}
        >
          <KeyRound aria-hidden="true" />
          {t("reissueSecret")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={isLogOpen}
          aria-controls={deliveriesId}
          onClick={() => setIsLogOpen((current) => !current)}
        >
          {t("deliveryLog")}
          <ChevronDown
            className={cn("transition-transform", isLogOpen && "rotate-180")}
            aria-hidden="true"
          />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="text-destructive ml-auto"
          onClick={() => setConfirmAction("delete")}
        >
          <Trash2 aria-hidden="true" />
          {tActions("delete")}
        </Button>
      </div>

      {actions.testResult && <WebhookTestResult result={actions.testResult} />}

      {isLogOpen && (
        <div id={deliveriesId}>
          <WebhookDeliveries webhookId={webhook.id} />
        </div>
      )}

      <ConfirmDialog
        open={confirmAction === "reissue"}
        title={t("reissueDialog.title")}
        description={t("reissueDialog.description")}
        confirmLabel={t("reissueDialog.confirm")}
        isPending={actions.isReissuing}
        onConfirm={() => actions.reissue(closeConfirm)}
        onOpenChange={(open) => !open && closeConfirm()}
      />
      <ConfirmDialog
        open={confirmAction === "delete"}
        title={t("deleteDialog.title")}
        description={t("deleteDialog.description")}
        confirmLabel={tActions("delete")}
        isDestructive
        isPending={actions.isDeleting}
        onConfirm={() => actions.remove(closeConfirm)}
        onOpenChange={(open) => !open && closeConfirm()}
      />
    </li>
  );
};
