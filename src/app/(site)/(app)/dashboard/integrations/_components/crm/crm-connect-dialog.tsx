"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { TriangleAlert } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { z } from "zod";

import {
  Alert,
  AlertDescription,
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import {
  CRM_CREDENTIAL_ERROR_CODES,
  resolveErrorCode,
  type ErrorsTranslator,
} from "@/lib/error-messages";
import { useApiErrorToast, useErrorMessages } from "@/lib/hooks";
import type { TranslationKey } from "@/lib/i18n/types";
import { useConnectCrm } from "@dashboard/hooks";
import { CRM_PROVIDERS, CRM_SETUP_STEPS } from "../../_lib/crm-providers";
import type { CrmProvider } from "@dashboard/types";
import { IntegrationLogo } from "../integration-logo";

interface CrmConnectDialogProps {
  provider: CrmProvider;
  open: boolean;
  replacedCrmName: string | null;
  onOpenChange: (open: boolean) => void;
}

const buildCredentialSchema = (tErrors: ErrorsTranslator) =>
  z.object({
    credential: z
      .string()
      .trim()
      .min(1, resolveErrorCode(tErrors, "credentials_required", "crm")),
  });

type CredentialFormData = z.infer<ReturnType<typeof buildCredentialSchema>>;

const CREDENTIAL_INPUT_ID = "crm-credential";
const CREDENTIAL_ERROR_ID = "crm-credential-error";
const CREDENTIAL_NOTE_ID = "crm-credential-note";

export const CrmConnectDialog = ({
  provider,
  open,
  replacedCrmName,
  onOpenChange,
}: CrmConnectDialogProps) => {
  const t = useTranslations("integrations.crm");
  const tShared = useTranslations("integrations.shared");
  const tActions = useTranslations("common.actions");
  const tErrors = useTranslations("errors");
  const errorMessages = useErrorMessages();
  const showApiError = useApiErrorToast();
  const config = CRM_PROVIDERS[provider];
  const { credential } = config;
  const connectCrm = useConnectCrm();

  const credentialSchema = useMemo(() => buildCredentialSchema(tErrors), [tErrors]);

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<CredentialFormData>({
    resolver: zodResolver(credentialSchema),
    defaultValues: { credential: "" },
  });

  const handleOpenChange = (nextOpen: boolean): void => {
    if (!nextOpen) reset();
    onOpenChange(nextOpen);
  };

  const handleConnectError = (error: Error): void => {
    if (error instanceof ApiError && CRM_CREDENTIAL_ERROR_CODES.has(error.code)) {
      setError("credential", { message: errorMessages.fromCode(error.code, "crm") });
      return;
    }

    showApiError(error, "crm");
  };

  const onSubmit = (data: CredentialFormData): void => {
    connectCrm.mutate(
      { provider, [credential.name]: data.credential },
      {
        onSuccess: () => {
          toast.success(tShared("connectedToast", { name: config.name }));
          handleOpenChange(false);
        },
        onError: handleConnectError,
      }
    );
  };

  const errorMessage = errors.credential?.message;
  const pendingLabel = credential.isSecret
    ? t("connectDialog.checkingKey")
    : t("connectDialog.checkingWebhook");
  const noteKey = `providers.${provider}.credential.note` as TranslationKey<"integrations.crm">;
  const note = t.has(noteKey) ? t(noteKey) : null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-4">
          <DialogHeader className="flex-row items-center gap-3 pr-8">
            <IntegrationLogo id={provider} size="sm" />
            <DialogTitle className="text-lg font-semibold">
              {t("connectDialog.title", { name: config.name })}
            </DialogTitle>
          </DialogHeader>

          {replacedCrmName && (
            <Alert variant="warning">
              <TriangleAlert aria-hidden="true" />
              <AlertDescription>
                <p>
                  {t.rich("connectDialog.replaceWarning", {
                    current: replacedCrmName,
                    next: config.name,
                    strong: (chunks) => <strong>{chunks}</strong>,
                  })}
                </p>
              </AlertDescription>
            </Alert>
          )}

          <ol className="list-inside list-decimal space-y-1.5 text-sm">
            {CRM_SETUP_STEPS.map((step) => (
              <li key={step}>{t(`providers.${provider}.steps.${step}`)}</li>
            ))}
          </ol>

          <div className="space-y-1.5">
            <Label htmlFor={CREDENTIAL_INPUT_ID}>
              {t(`providers.${provider}.credential.label`)}
            </Label>
            <Input
              id={CREDENTIAL_INPUT_ID}
              type={credential.isSecret ? "password" : "url"}
              autoComplete="off"
              spellCheck={false}
              placeholder={t(`providers.${provider}.credential.placeholder`)}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby={errorMessage ? CREDENTIAL_ERROR_ID : CREDENTIAL_NOTE_ID}
              {...register("credential")}
            />
            {errorMessage && (
              <p id={CREDENTIAL_ERROR_ID} role="alert" className="text-destructive text-xs">
                {errorMessage}
              </p>
            )}
            {!errorMessage && note && (
              <p id={CREDENTIAL_NOTE_ID} className="text-muted-foreground text-xs">
                {note}
              </p>
            )}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
              {tActions("cancel")}
            </Button>
            <Button type="submit" disabled={connectCrm.isPending}>
              {connectCrm.isPending ? pendingLabel : tActions("connect")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
