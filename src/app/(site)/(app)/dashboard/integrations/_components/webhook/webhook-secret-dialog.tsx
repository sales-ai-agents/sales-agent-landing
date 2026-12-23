"use client";

import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { CopyField } from "@/app/(site)/(app)/dashboard/agents/_components/connect-number/copy-field";

export interface RevealedSecret {
  url: string;
  secret: string;
  isReissued: boolean;
}

interface WebhookSecretDialogProps {
  revealed: RevealedSecret | null;
  onClose: () => void;
}

const SIGNATURE_HEADER = "X-Calls4U-Signature";

export const WebhookSecretDialog = ({ revealed, onClose }: WebhookSecretDialogProps) => {
  const t = useTranslations("integrations.webhook.secretDialog");

  return (
    <Dialog
      open={revealed !== null}
      disablePointerDismissal
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        {revealed && (
          <>
            <DialogHeader>
              <DialogTitle>
                {revealed.isReissued ? t("reissuedTitle") : t("createdTitle")}
              </DialogTitle>
              <DialogDescription className="break-all">{revealed.url}</DialogDescription>
            </DialogHeader>

            <Alert variant="warning">
              <TriangleAlert aria-hidden="true" />
              <AlertTitle>{t("saveNowTitle")}</AlertTitle>
              <AlertDescription>
                <p>{t("shownOnce")}</p>
                {revealed.isReissued && <p>{t("previousRevoked")}</p>}
              </AlertDescription>
            </Alert>

            <CopyField label={t("secretLabel")} value={revealed.secret} masked />

            <p className="text-muted-foreground text-xs">
              {t.rich("signatureHint", {
                header: SIGNATURE_HEADER,
                code: (chunks) => <code className="font-mono">{chunks}</code>,
              })}
            </p>

            <DialogFooter>
              <Button onClick={onClose}>{t("confirm")}</Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};
