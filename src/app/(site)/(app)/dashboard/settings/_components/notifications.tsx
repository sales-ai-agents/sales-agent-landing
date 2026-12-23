"use client";

import { useMemo } from "react";
import { Controller, useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Input, Label, Skeleton, Switch } from "@/components/ui";
import { ApiError } from "@/lib/api-client";
import { useApiErrorToast, useErrorMessages } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";
import { useNotifications, useUpdateNotifications } from "@dashboard/hooks";
import type { NotificationSetting } from "@dashboard/types";
import {
  NOTIFICATION_EMAIL_MAX_LENGTH,
  NOTIFICATION_TELEGRAM_MAX_LENGTH,
  VISIBLE_NOTIFICATION_KINDS,
  buildNotificationChanges,
  buildNotificationFormSchema,
  buildNotificationFormValues,
  type NotificationFormData,
  type VisibleNotificationKind,
} from "../_lib/notification-form";

const EMAIL_FIELD_ID = "notification-email";
const TELEGRAM_FIELD_ID = "notification-telegram";

type ContactField = "email" | "telegram";

const FIELD_BY_ERROR_CODE: Readonly<Record<string, ContactField>> = {
  invalid_email: "email",
  invalid_telegram: "telegram",
};

const isFieldError = (error: unknown): error is ApiError =>
  error instanceof ApiError && Object.hasOwn(FIELD_BY_ERROR_CODE, error.code);

interface KindRowProps {
  kind: VisibleNotificationKind;
  control: Control<NotificationFormData>;
}

const KindRow = ({ kind, control }: KindRowProps) => {
  const t = useTranslations("settings.notifications");
  const title = t(`kinds.${kind}.title`);

  return (
    <div className="grid grid-cols-[1fr_4.5rem_4.5rem] items-center gap-4 border-b py-4 last:border-b-0 sm:grid-cols-[1fr_6rem_6rem]">
      <div>
        <p className="text-sm font-semibold">{title}</p>
        <p className="text-muted-foreground mt-0.5 text-xs">{t(`kinds.${kind}.description`)}</p>
      </div>
      <div className="flex justify-center">
        <Controller
          control={control}
          name={`${kind}.email_enabled`}
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-label={t("channelSwitch.email", { kind: title })}
            />
          )}
        />
      </div>
      <div className="flex justify-center">
        <Controller
          control={control}
          name={`${kind}.telegram_enabled`}
          render={({ field }) => (
            <Switch
              checked={field.value}
              onCheckedChange={field.onChange}
              aria-label={t("channelSwitch.telegram", { kind: title })}
            />
          )}
        />
      </div>
    </div>
  );
};

interface NotificationsFormProps {
  settings: NotificationSetting[];
}

const NotificationsForm = ({ settings }: NotificationsFormProps) => {
  const t = useTranslations("settings.notifications");
  const tFormValidation = useTranslations("settings.notifications.validation");
  const tValidation = useTranslations("validation");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const errorMessages = useErrorMessages();
  const updateNotifications = useUpdateNotifications();

  const schema = useMemo(
    () => buildNotificationFormSchema(tFormValidation, tValidation),
    [tFormValidation, tValidation]
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<NotificationFormData>({
    resolver: zodResolver(schema),
    defaultValues: buildNotificationFormValues(settings),
  });

  const handleSaveError = (error: unknown): void => {
    if (!isFieldError(error)) {
      showApiError(error, "auth");
      return;
    }
    setError(FIELD_BY_ERROR_CODE[error.code], {
      message: errorMessages.fromCode(error.code, "auth"),
    });
  };

  const onSubmit = (data: NotificationFormData): void => {
    const changes = buildNotificationChanges(settings, data);
    if (changes.length === 0) {
      reset(data);
      return;
    }

    updateNotifications.mutate(
      { notifications: changes },
      {
        onSuccess: (response) => {
          toast.success(t("saved"));
          reset(buildNotificationFormValues(response.notifications));
        },
        onError: handleSaveError,
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <SettingsSection title={t("title")} description={t("description")}>
        <div>
          <div className="caption text-muted-foreground border-border grid grid-cols-[1fr_4.5rem_4.5rem] gap-4 border-b pb-2 sm:grid-cols-[1fr_6rem_6rem]">
            <span>{t("columns.event")}</span>
            <span className="text-center">{t("columns.email")}</span>
            <span className="text-center">{t("columns.telegram")}</span>
          </div>
          {VISIBLE_NOTIFICATION_KINDS.map((kind) => (
            <KindRow key={kind} kind={kind} control={control} />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor={EMAIL_FIELD_ID}>{t("email.label")}</Label>
            <Input
              id={EMAIL_FIELD_ID}
              type="email"
              autoComplete="off"
              maxLength={NOTIFICATION_EMAIL_MAX_LENGTH}
              placeholder={t("email.placeholder")}
              aria-invalid={Boolean(errors.email)}
              {...register("email")}
            />
            {errors.email && (
              <p role="alert" className="text-destructive text-xs">
                {errors.email.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor={TELEGRAM_FIELD_ID}>{t("telegram.label")}</Label>
            <Input
              id={TELEGRAM_FIELD_ID}
              inputMode="numeric"
              autoComplete="off"
              maxLength={NOTIFICATION_TELEGRAM_MAX_LENGTH}
              placeholder={t("telegram.placeholder")}
              aria-invalid={Boolean(errors.telegram)}
              {...register("telegram")}
            />
            {errors.telegram ? (
              <p role="alert" className="text-destructive text-xs">
                {errors.telegram.message}
              </p>
            ) : (
              <p className="text-muted-foreground text-xs">{t("telegram.hint")}</p>
            )}
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={!isDirty || updateNotifications.isPending}>
            {updateNotifications.isPending ? tStatus("saving") : tActions("save")}
          </Button>
        </div>
      </SettingsSection>
    </form>
  );
};

export const Notifications = () => {
  const { data: settings, isLoading } = useNotifications();

  if (isLoading) return <Skeleton className="h-96 w-full rounded-3xl" />;
  if (!settings?.length) return null;

  return <NotificationsForm settings={settings} />;
};
