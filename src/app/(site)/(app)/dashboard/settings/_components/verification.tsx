"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { TriangleAlert } from "lucide-react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { z } from "zod";

import {
  Alert,
  AlertDescription,
  AlertTitle,
  Badge,
  Button,
  Input,
  Label,
  Skeleton,
} from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useErrorMessages, useFormatters, type ErrorMessages } from "@/lib/hooks";
import type { Translator } from "@/lib/i18n/types";
import { SettingsSection } from "./settings-section";
import { useSubmitVerification, useVerification } from "@dashboard/hooks";
import type { Verification, VerificationLevel } from "@dashboard/types";

const LEGAL_NAME_MIN_LENGTH = 3;
const LEGAL_NAME_MAX_LENGTH = 200;
const LEGAL_CODE_PATTERN = /^(\d{8}|\d{10})$/;
const INVALID_LEGAL_CODE_ERROR = "invalid_legal_code";

const buildVerificationFormSchema = (
  t: Translator<"settings.verification.form">,
  tValidation: Translator<"validation">,
  errorMessages: ErrorMessages
) =>
  z.object({
    legal_name: z
      .string()
      .trim()
      .min(LEGAL_NAME_MIN_LENGTH, t("legalNameMinLength", { min: LEGAL_NAME_MIN_LENGTH }))
      .max(LEGAL_NAME_MAX_LENGTH, tValidation("maxLength", { max: LEGAL_NAME_MAX_LENGTH })),
    legal_code: z
      .string()
      .trim()
      .regex(LEGAL_CODE_PATTERN, errorMessages.fromCode(INVALID_LEGAL_CODE_ERROR, "verification")),
  });

type VerificationFormData = z.infer<ReturnType<typeof buildVerificationFormSchema>>;

type LevelVariant = "success" | "warning" | "secondary";

const LEVEL_VARIANTS: Record<VerificationLevel, LevelVariant> = {
  unverified: "secondary",
  pending: "warning",
  verified: "success",
  trusted: "success",
};

const NAME_FIELD_ID = "verification-legal-name";
const CODE_FIELD_ID = "verification-legal-code";

const VerificationForm = () => {
  const t = useTranslations("settings.verification.form");
  const tValidation = useTranslations("validation");
  const tStatus = useTranslations("common.status");
  const errorMessages = useErrorMessages();
  const showApiError = useApiErrorToast();
  const submitVerification = useSubmitVerification();

  const schema = useMemo(
    () => buildVerificationFormSchema(t, tValidation, errorMessages),
    [t, tValidation, errorMessages]
  );

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<VerificationFormData>({
    resolver: zodResolver(schema),
    defaultValues: { legal_name: "", legal_code: "" },
  });

  const handleSubmitError = (error: Error): void => {
    if (error instanceof ApiError && error.code === INVALID_LEGAL_CODE_ERROR) {
      setError("legal_code", {
        message: errorMessages.fromCode(error.code, "verification"),
      });
      return;
    }

    showApiError(error, "verification");
  };

  const onSubmit = (data: VerificationFormData): void => {
    submitVerification.mutate(data, {
      onSuccess: () => toast.success(t("submitted")),
      onError: handleSubmitError,
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor={NAME_FIELD_ID}>{t("legalNameLabel")}</Label>
          <Input
            id={NAME_FIELD_ID}
            autoComplete="organization"
            maxLength={LEGAL_NAME_MAX_LENGTH}
            aria-invalid={Boolean(errors.legal_name)}
            {...register("legal_name")}
          />
          {errors.legal_name && (
            <p role="alert" className="text-destructive text-xs">
              {errors.legal_name.message}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor={CODE_FIELD_ID}>{t("legalCodeLabel")}</Label>
          <Input
            id={CODE_FIELD_ID}
            inputMode="numeric"
            autoComplete="off"
            maxLength={10}
            aria-invalid={Boolean(errors.legal_code)}
            {...register("legal_code")}
          />
          {errors.legal_code && (
            <p role="alert" className="text-destructive text-xs">
              {errors.legal_code.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={submitVerification.isPending}>
          {submitVerification.isPending ? tStatus("sending") : t("submit")}
        </Button>
      </div>
    </form>
  );
};

const VerificationDetails = ({ verification }: { verification: Verification }) => {
  const t = useTranslations("settings.verification.details");
  const format = useFormatters();

  return (
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      <div>
        <dt className="caption text-muted-foreground">{t("legalEntity")}</dt>
        <dd className="font-medium">{verification.legal_name}</dd>
      </div>
      <div>
        <dt className="caption text-muted-foreground">{t("code")}</dt>
        <dd className="font-medium">{verification.legal_code}</dd>
      </div>
      {verification.daily_outbound_limit > 0 && (
        <div>
          <dt className="caption text-muted-foreground">{t("dailyOutboundLimit")}</dt>
          <dd className="font-medium">
            {t("dailyOutboundLimitValue", {
              limit: format.number(verification.daily_outbound_limit),
            })}
          </dd>
        </div>
      )}
    </dl>
  );
};

export const VerificationSection = () => {
  const t = useTranslations("settings.verification");
  const { data: verification, isLoading } = useVerification();

  if (isLoading) return <Skeleton className="h-40 w-full rounded-3xl" />;
  if (!verification) return null;

  const { level } = verification;
  const canSubmit = level === "unverified";

  return (
    <SettingsSection
      id="verification"
      title={t("title")}
      description={t(`levels.${level}.description`)}
      action={<Badge variant={LEVEL_VARIANTS[level]}>{t(`levels.${level}.label`)}</Badge>}
    >
      {canSubmit && verification.note && (
        <Alert variant="warning">
          <TriangleAlert aria-hidden="true" />
          <AlertTitle>{t("rejectedTitle")}</AlertTitle>
          <AlertDescription>{verification.note}</AlertDescription>
        </Alert>
      )}
      {canSubmit ? <VerificationForm /> : <VerificationDetails verification={verification} />}
    </SettingsSection>
  );
};
