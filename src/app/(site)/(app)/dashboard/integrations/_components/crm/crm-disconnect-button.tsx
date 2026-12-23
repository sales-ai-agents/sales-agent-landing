"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import { useDisconnectCrm } from "@dashboard/hooks";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";

interface CrmDisconnectButtonProps {
  providerName: string;
}

export const CrmDisconnectButton = ({ providerName }: CrmDisconnectButtonProps) => {
  const t = useTranslations("integrations.crm.disconnectDialog");
  const tShared = useTranslations("integrations.shared");
  const tActions = useTranslations("common.actions");
  const showApiError = useApiErrorToast();
  const disconnectCrm = useDisconnectCrm();
  const [isOpen, setIsOpen] = useState(false);

  const disconnect = (): void => {
    disconnectCrm.mutate(undefined, {
      onSuccess: () => {
        toast.success(tShared("disconnectedToast", { name: providerName }));
        setIsOpen(false);
      },
      onError: (error) => showApiError(error, "crm"),
    });
  };

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="text-destructive"
        onClick={() => setIsOpen(true)}
      >
        {tActions("disconnect")}
      </Button>
      <ConfirmDialog
        open={isOpen}
        title={t("title", { name: providerName })}
        description={t("description", { name: providerName })}
        confirmLabel={tActions("disconnect")}
        isDestructive
        isPending={disconnectCrm.isPending}
        onConfirm={disconnect}
        onOpenChange={setIsOpen}
      />
    </>
  );
};
