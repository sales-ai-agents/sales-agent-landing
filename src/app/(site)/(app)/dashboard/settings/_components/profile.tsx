"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Badge, Button, Input, Label } from "@/components/ui";
import { useApiErrorToast, useUpdateProfile } from "@/lib/hooks";
import { EmailVerificationAlert } from "./email-verification-alert";
import { SettingsSection } from "./settings-section";

interface ProfileSectionProps {
  initialName: string;
  initialEmail: string;
  emailVerified?: boolean;
}

const EmailStatusBadge = ({ emailVerified }: { emailVerified?: boolean }) => {
  const t = useTranslations("settings.profile.emailStatus");

  if (emailVerified === undefined) return null;
  return (
    <Badge variant={emailVerified ? "success" : "warning"}>
      {emailVerified ? t("verified") : t("notVerified")}
    </Badge>
  );
};

export const Profile = ({ initialName, initialEmail, emailVerified }: ProfileSectionProps) => {
  const t = useTranslations("settings.profile");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const tFields = useTranslations("common.fields");
  const showApiError = useApiErrorToast();
  const [name, setName] = useState(initialName);
  const [email, setEmail] = useState(initialEmail);

  const updateProfile = useUpdateProfile();

  const hasChanges = name !== initialName || email !== initialEmail;

  const handleSave = () => {
    const params: Record<string, string> = {};

    if (name !== initialName) params.name = name;
    if (email !== initialEmail) params.email = email;

    updateProfile.mutate(params, {
      onSuccess: () => toast.success(t("updated")),
      onError: (err) => showApiError(err, "auth"),
    });
  };

  return (
    <SettingsSection
      title={t("title")}
      description={t("description")}
      action={<EmailStatusBadge emailVerified={emailVerified} />}
    >
      {emailVerified === false && <EmailVerificationAlert email={initialEmail} />}
      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-name">{t("fullNameLabel")}</Label>
        <Input id="profile-name" value={name} onChange={(e) => setName(e.target.value)} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="profile-email">{tFields("email")}</Label>
        <Input
          id="profile-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <Button
        className="self-start"
        onClick={handleSave}
        disabled={!hasChanges || updateProfile.isPending}
      >
        {updateProfile.isPending ? tStatus("saving") : tActions("saveChanges")}
      </Button>
    </SettingsSection>
  );
};
