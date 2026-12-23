"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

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
import { WEBHOOK_URL_ERROR_CODES } from "@/lib/error-messages";
import { useApiErrorToast, useErrorMessages } from "@/lib/hooks";
import { useCreateWebhook } from "@dashboard/hooks";
import type { CreateWebhookResponse } from "@dashboard/types";
import { buildWebhookFormSchema, type WebhookFormData } from "../../_lib/webhook-schema";

interface WebhookAddDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (webhook: CreateWebhookResponse) => void;
}

const URL_INPUT_ID = "webhook-url";
const URL_ERROR_ID = "webhook-url-error";
const URL_HINT_ID = "webhook-url-hint";

export const WebhookAddDialog = ({ open, onOpenChange, onCreated }: WebhookAddDialogProps) => {
  const t = useTranslations("integrations.webhook.addDialog");
  const tActions = useTranslations("common.actions");
  const tValidation = useTranslations("validation");
  const tErrors = useTranslations("errors");
  const errorMessages = useErrorMessages();
  const showApiError = useApiErrorToast();
  const createWebhook = useCreateWebhook();

  const webhookFormSchema = useMemo(
    () => buildWebhookFormSchema({ t, tValidation, tErrors }),
    [t, tValidation, tErrors]
  );

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<WebhookFormData>({
    resolver: zodResolver(webhookFormSchema),
    defaultValues: { url: "" },
  });

  const handleOpenChange = (nextOpen: boolean): void => {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  };

  const handleCreateError = (error: Error): void => {
    if (error instanceof ApiError && WEBHOOK_URL_ERROR_CODES.has(error.code)) {
      setError("url", { message: errorMessages.fromCode(error.code, "webhook") });
      return;
    }

    showApiError(error, "webhook");
  };

  const onSubmit = ({ url }: WebhookFormData): void => {
    createWebhook.mutate(
      { url },
      {
        onSuccess: (webhook) => {
          onCreated(webhook);
          createWebhook.reset();
          reset();
        },
        onError: handleCreateError,
      }
    );
  };

  const errorMessage = errors.url?.message;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <DialogHeader>
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{t("description")}</DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <Label htmlFor={URL_INPUT_ID}>{t("urlLabel")}</Label>
            <Input
              id={URL_INPUT_ID}
              type="url"
              inputMode="url"
              autoComplete="off"
              placeholder={t("urlPlaceholder")}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? URL_ERROR_ID : URL_HINT_ID}
              {...register("url")}
            />
            {errorMessage ? (
              <p id={URL_ERROR_ID} role="alert" className="text-destructive text-xs">
                {errorMessage}
              </p>
            ) : (
              <p id={URL_HINT_ID} className="text-muted-foreground text-xs">
                {t("urlHint")}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {tActions("cancel")}
            </Button>
            <Button type="submit" disabled={createWebhook.isPending}>
              {createWebhook.isPending ? t("checking") : tActions("connect")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
