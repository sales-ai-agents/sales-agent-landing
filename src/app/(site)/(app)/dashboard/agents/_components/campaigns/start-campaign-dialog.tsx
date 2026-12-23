"use client";

import { useState } from "react";
import { Rocket } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast } from "@/lib/hooks";
import { useStartCampaign } from "@dashboard/hooks";
import type { Agent } from "@dashboard/types";
import {
  CampaignBlockedAlert,
  isCampaignBlockCode,
  type CampaignBlockCode,
} from "./campaign-blocked-alert";

interface StartCampaignDialogProps {
  agent: Agent | null;
  onClose: () => void;
}

const NAME_MAX_LENGTH = 120;
const NAME_FIELD_ID = "campaign-name";

export const StartCampaignDialog = ({ agent, onClose }: StartCampaignDialogProps) => {
  const t = useTranslations("campaigns");
  const tCommon = useTranslations("common.actions");
  const showApiError = useApiErrorToast();
  const startCampaign = useStartCampaign();
  const [name, setName] = useState("");
  const [blockCode, setBlockCode] = useState<CampaignBlockCode | null>(null);

  const close = (): void => {
    setName("");
    setBlockCode(null);
    onClose();
  };

  const handleError = (error: Error): void => {
    if (error instanceof ApiError && isCampaignBlockCode(error.code)) {
      setBlockCode(error.code);
      return;
    }

    showApiError(error, "campaign");
  };

  const handleStart = (): void => {
    if (!agent) return;
    setBlockCode(null);

    startCampaign.mutate(
      { agent_id: agent.id, ...(name.trim() && { name: name.trim() }) },
      {
        onSuccess: ({ targets }) => {
          toast.success(
            t("startDialog.started", { contacts: t("contactsCount", { count: targets }) })
          );
          close();
        },
        onError: handleError,
      }
    );
  };

  return (
    <Dialog
      open={agent !== null}
      disablePointerDismissal={startCampaign.isPending}
      onOpenChange={(open) => !open && !startCampaign.isPending && close()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("startDialog.title", { agent: agent?.name ?? "" })}</DialogTitle>
          <DialogDescription>
            {t("startDialog.description", {
              contacts: t("contactsCount", { count: agent?.contacts_count ?? 0 }),
            })}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-1.5">
          <Label htmlFor={NAME_FIELD_ID}>{t("startDialog.nameLabel")}</Label>
          <Input
            id={NAME_FIELD_ID}
            value={name}
            maxLength={NAME_MAX_LENGTH}
            placeholder={agent?.name}
            onChange={(event) => setName(event.target.value)}
          />
          <p className="text-muted-foreground text-xs">{t("startDialog.scheduleHint")}</p>
        </div>

        {blockCode && <CampaignBlockedAlert code={blockCode} />}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={close}
            disabled={startCampaign.isPending}
          >
            {tCommon("cancel")}
          </Button>
          <Button type="button" onClick={handleStart} disabled={startCampaign.isPending}>
            <Rocket aria-hidden="true" />
            {startCampaign.isPending ? t("startDialog.starting") : t("startDialog.start")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
