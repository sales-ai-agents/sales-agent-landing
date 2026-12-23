"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Input, Label } from "@/components/ui";
import { useApiErrorToast, useChangePassword } from "@/lib/hooks";
import { SettingsSection } from "./settings-section";

export const Password = () => {
  const t = useTranslations("settings.password");
  const showApiError = useApiErrorToast();
  const [newPassword, setNewPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const changePassword = useChangePassword();

  const canSubmit =
    currentPassword.length > 0 && newPassword.length >= 8 && newPassword === confirmPassword;

  const handleChange = () => {
    changePassword.mutate(
      { current_password: currentPassword, new_password: newPassword },
      {
        onSuccess: () => {
          toast.success(t("changed"));
          setCurrentPassword("");
          setNewPassword("");
          setConfirmPassword("");
        },
        onError: (err) => showApiError(err, "auth"),
      }
    );
  };

  return (
    <SettingsSection title={t("title")}>
      <div className="flex flex-col gap-2">
        <Label htmlFor="current-password">{t("currentLabel")}</Label>
        <Input
          id="current-password"
          type="password"
          placeholder="••••••••"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="new-password">{t("newLabel")}</Label>
        <Input
          id="new-password"
          type="password"
          placeholder="••••••••"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="confirm-password">{t("confirmLabel")}</Label>
        <Input
          id="confirm-password"
          type="password"
          placeholder="••••••••"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>
      <Button
        className="self-start"
        onClick={handleChange}
        disabled={!canSubmit || changePassword.isPending}
      >
        {changePassword.isPending ? t("submitting") : t("submit")}
      </Button>
    </SettingsSection>
  );
};
