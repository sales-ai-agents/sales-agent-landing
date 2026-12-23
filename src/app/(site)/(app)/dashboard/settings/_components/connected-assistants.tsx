"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Separator, Skeleton } from "@/components/ui";
import { useConnections, useDisconnectConnection, useFormatters } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";

export const ConnectedAssistants = () => {
  const t = useTranslations("settings.connectedAssistants");
  const tActions = useTranslations("common.actions");
  const format = useFormatters();
  const { data, isLoading } = useConnections();
  const disconnect = useDisconnectConnection();

  const connections = data?.connections ?? [];

  const handleDisconnect = (id: string, name: string): void => {
    disconnect.mutate(id, {
      onSuccess: () => toast.success(t("disconnected", { name })),
      onError: () => toast.error(t("disconnectFailed")),
    });
  };

  return (
    <SettingsSection title={t("title")} description={t("description")}>
      {isLoading && (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      )}

      {!isLoading && connections.length === 0 && (
        <p className="text-muted-foreground text-sm">{t("empty")}</p>
      )}

      {!isLoading &&
        connections.map((connection, index) => (
          <div key={connection.id}>
            {index > 0 && <Separator />}
            <div className="flex items-center justify-between gap-4 py-1">
              <div className="flex flex-col gap-0.5">
                <p className="text-sm font-medium">{connection.name}</p>
                <p className="text-muted-foreground text-xs">
                  {t("activity", {
                    lastActive: format.dateLong(connection.last_active_at),
                    expires: format.dateLong(connection.expires_at),
                  })}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                className="shrink-0"
                onClick={() => handleDisconnect(connection.id, connection.name)}
                disabled={disconnect.isPending && disconnect.variables === connection.id}
                aria-busy={disconnect.isPending && disconnect.variables === connection.id}
              >
                {disconnect.isPending && disconnect.variables === connection.id && (
                  <Loader2 className="animate-spin" aria-hidden="true" />
                )}
                {tActions("disconnect")}
              </Button>
            </div>
          </div>
        ))}
    </SettingsSection>
  );
};
