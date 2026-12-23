import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { useApiErrorToast } from "@/lib/hooks";
import {
  useDeleteWebhook,
  useReissueWebhookSecret,
  useTestWebhook,
  useUpdateWebhook,
} from "@dashboard/hooks";
import type { TestWebhookResponse, Webhook } from "@dashboard/types";
import type { RevealedSecret } from "./webhook-secret-dialog";

export const useWebhookActions = (
  webhook: Webhook,
  onSecretRevealed: (revealed: RevealedSecret) => void
) => {
  const t = useTranslations("integrations.webhook.toasts");
  const showApiError = useApiErrorToast();
  const updateWebhook = useUpdateWebhook();
  const deleteWebhook = useDeleteWebhook();
  const testWebhook = useTestWebhook();
  const reissueSecret = useReissueWebhookSecret();

  const [testResult, setTestResult] = useState<TestWebhookResponse | null>(null);

  const onActionError = (error: Error): void => showApiError(error, "webhook");

  const toggleActive = (isActive: boolean): void => {
    updateWebhook.mutate(
      { id: webhook.id, is_active: isActive },
      {
        onSuccess: () => toast.success(isActive ? t("enabled") : t("disabled")),
        onError: onActionError,
      }
    );
  };

  const sendTest = (): void => {
    setTestResult(null);
    testWebhook.mutate(webhook.id, { onSuccess: setTestResult, onError: onActionError });
  };

  const reissue = (onDone: () => void): void => {
    reissueSecret.mutate(webhook.id, {
      onSuccess: ({ secret }) => {
        onSecretRevealed({ url: webhook.url, secret, isReissued: true });
        reissueSecret.reset();
        onDone();
      },
      onError: onActionError,
    });
  };

  const remove = (onDone: () => void): void => {
    deleteWebhook.mutate(webhook.id, {
      onSuccess: () => {
        toast.success(t("deleted"));
        onDone();
      },
      onError: onActionError,
    });
  };

  return {
    testResult,
    isToggling: updateWebhook.isPending,
    isTesting: testWebhook.isPending,
    isReissuing: reissueSecret.isPending,
    isDeleting: deleteWebhook.isPending,
    toggleActive,
    sendTest,
    reissue,
    remove,
  };
};
