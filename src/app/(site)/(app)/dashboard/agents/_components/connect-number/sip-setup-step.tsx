"use client";

import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { Button } from "@/components/ui";

import { SIP_ACTIVATION_DELAY_SECONDS } from "./constants";
import { CopyField } from "./copy-field";
import { InfoNote } from "./info-note";
import { PhoneField } from "./phone-field";

interface SipSetupStepProps {
  sipUri: string;
  sipHost: string;
  username: string;
  password: string | null;
  hasTrunk: boolean;
  phone: string;
  onPhoneChange: (value: string) => void;
  onProvision: () => void;
  isProvisioning: boolean;
  canProvision: boolean;
  onVerify: () => void;
  isVerifying?: boolean;
  verifyHint?: string;
  onCancel?: () => void;
}

export const SipSetupStep = ({
  sipUri,
  sipHost,
  username,
  password,
  hasTrunk,
  phone,
  onPhoneChange,
  onProvision,
  isProvisioning,
  canProvision,
  onVerify,
  isVerifying = false,
  verifyHint,
  onCancel,
}: SipSetupStepProps) => {
  const tCommon = useTranslations("common");

  return (
    <div className="space-y-4">
      <PhoneSection
        phone={phone}
        onPhoneChange={onPhoneChange}
        hasTrunk={hasTrunk}
        canProvision={canProvision}
        isProvisioning={isProvisioning}
        onProvision={onProvision}
      />

      {hasTrunk && (
        <>
          <CredentialsSection
            sipUri={sipUri}
            sipHost={sipHost}
            username={username}
            password={password}
          />
          <VerifySection
            onVerify={onVerify}
            isVerifying={isVerifying}
            verifyHint={isVerifying ? verifyHint : undefined}
          />
        </>
      )}

      {onCancel && (
        <div className="flex justify-start">
          <Button type="button" variant="outline" onClick={onCancel}>
            {tCommon("actions.cancel")}
          </Button>
        </div>
      )}
    </div>
  );
};

interface PhoneSectionProps {
  phone: string;
  onPhoneChange: (value: string) => void;
  hasTrunk: boolean;
  canProvision: boolean;
  isProvisioning: boolean;
  onProvision: () => void;
}

const PhoneSection = ({
  phone,
  onPhoneChange,
  hasTrunk,
  canProvision,
  isProvisioning,
  onProvision,
}: PhoneSectionProps) => {
  const t = useTranslations("connectNumber.sip.phoneSection");
  const tCommon = useTranslations("common");

  return (
    <section className="border-border space-y-3 rounded-lg border p-4">
      <div className="space-y-1">
        <h3 className="font-medium">{t("title")}</h3>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </div>

      <PhoneField
        id="sip-verify-phone"
        label={tCommon("fields.phoneNumber")}
        value={phone}
        onChange={onPhoneChange}
        hint={t("hint")}
      />

      <Button
        type="button"
        variant={hasTrunk ? "outline" : "default"}
        className="w-full"
        onClick={onProvision}
        disabled={!canProvision || isProvisioning}
      >
        {isProvisioning && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {hasTrunk ? t("reissuePassword") : t("getCredentials")}
      </Button>
    </section>
  );
};

interface CredentialsSectionProps {
  sipUri: string;
  sipHost: string;
  username: string;
  password: string | null;
}

const CredentialsSection = ({ sipUri, sipHost, username, password }: CredentialsSectionProps) => {
  const t = useTranslations("connectNumber.sip.credentials");
  const tCommon = useTranslations("common");

  return (
    <section className="border-border space-y-3 rounded-lg border p-4">
      <div className="space-y-1">
        <h3 className="font-medium">{t("title")}</h3>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </div>

      <CopyField label={t("sipUri")} value={sipUri} />
      <CopyField label={t("server")} value={sipHost} />
      <CopyField label={t("username")} value={username} />
      <CopyField
        label={tCommon("fields.password")}
        value={password ?? ""}
        masked
        placeholder={t("passwordPlaceholder")}
      />

      {password ? (
        <InfoNote>
          {t.rich("savePasswordNote", {
            seconds: SIP_ACTIVATION_DELAY_SECONDS,
            b: (chunks) => <b>{chunks}</b>,
          })}
        </InfoNote>
      ) : (
        <InfoNote>{t("passwordNotStoredNote")}</InfoNote>
      )}
    </section>
  );
};

interface VerifySectionProps {
  onVerify: () => void;
  isVerifying: boolean;
  verifyHint?: string;
}

const VerifySection = ({ onVerify, isVerifying, verifyHint }: VerifySectionProps) => {
  const t = useTranslations("connectNumber.sip");
  const tCommon = useTranslations("common");

  return (
    <section className="border-border space-y-3 rounded-lg border p-4">
      <div className="space-y-1">
        <h3 className="font-medium">{t("verifySection.title")}</h3>
        <p className="text-muted-foreground text-sm">{t("verifySection.description")}</p>
      </div>
      <Button type="button" className="w-full" onClick={onVerify} disabled={isVerifying}>
        {isVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {isVerifying ? tCommon("status.checking") : t("verifySection.submit")}
      </Button>
      {verifyHint && <p className="text-muted-foreground text-center text-xs">{verifyHint}</p>}
      <InfoNote>{t("verifyHint")}</InfoNote>
    </section>
  );
};
