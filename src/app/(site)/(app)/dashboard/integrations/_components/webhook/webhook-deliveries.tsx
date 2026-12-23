"use client";

import { RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui";
import { useAccountTimeZone, useFormatters } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useWebhookDeliveries } from "@dashboard/hooks";
import { DELIVERY_STATUS_VARIANTS } from "../../_lib/webhook-labels";

interface WebhookDeliveriesProps {
  webhookId: number;
}

const DELIVERIES_LIMIT = 20;
const EMPTY_VALUE = "—";

export const WebhookDeliveries = ({ webhookId }: WebhookDeliveriesProps) => {
  const t = useTranslations("integrations.webhook.deliveries");
  const tActions = useTranslations("common.actions");
  const tFields = useTranslations("common.fields");
  const format = useFormatters();
  const timeZone = useAccountTimeZone();
  const {
    data: deliveries = [],
    isLoading,
    isFetching,
    error,
    refetch,
  } = useWebhookDeliveries({ webhookId, limit: DELIVERIES_LIMIT });

  if (isLoading) {
    return <p className="text-muted-foreground py-4 text-sm">{t("loading")}</p>;
  }

  if (error) {
    return (
      <div className="flex flex-wrap items-center gap-3 py-2">
        <p className="text-destructive text-sm">{t("loadError")}</p>
        <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
          {tActions("retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <p className="text-muted-foreground text-xs">{t("recent", { count: DELIVERIES_LIMIT })}</p>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          <RefreshCw className={cn(isFetching && "animate-spin")} aria-hidden="true" />
          {t("refresh")}
        </Button>
      </div>

      {deliveries.length === 0 ? (
        <p className="text-muted-foreground border-border rounded-lg border border-dashed p-4 text-center text-sm">
          {t("empty")}
        </p>
      ) : (
        <div className="border-border overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="px-3">{t("columns.time")}</TableHead>
                <TableHead className="px-3">{t("columns.event")}</TableHead>
                <TableHead className="px-3">{tFields("status")}</TableHead>
                <TableHead className="px-3">{t("columns.attempts")}</TableHead>
                <TableHead className="px-3">{t("columns.response")}</TableHead>
                <TableHead className="px-3">{t("columns.error")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {deliveries.map((delivery) => (
                <TableRow key={delivery.id}>
                  <TableCell className="px-3 py-2 text-xs whitespace-nowrap">
                    {format.dateTime(delivery.created_at, timeZone)}
                  </TableCell>
                  <TableCell className="px-3 py-2 font-mono text-xs">{delivery.event}</TableCell>
                  <TableCell className="px-3 py-2">
                    <Badge variant={DELIVERY_STATUS_VARIANTS[delivery.status]}>
                      {t(`status.${delivery.status}`)}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-3 py-2 text-xs">{delivery.attempts}</TableCell>
                  <TableCell className="px-3 py-2 text-xs">
                    {delivery.response_code ?? EMPTY_VALUE}
                  </TableCell>
                  <TableCell className="text-muted-foreground max-w-48 truncate px-3 py-2 text-xs">
                    <span title={delivery.error ?? undefined}>{delivery.error ?? EMPTY_VALUE}</span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
};
