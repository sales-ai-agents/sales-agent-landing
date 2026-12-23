"use client";

import { Check } from "lucide-react";
import { useTranslations } from "next-intl";

import { SipSetupStep } from "../../_components/connect-number/sip-setup-step";
import { useSipConnect } from "../../_components/connect-number/use-sip-connect";

interface StepNumberConnectProps {
  onConnected: (numberId: number) => void;
}

export const StepNumberConnect = ({ onConnected }: StepNumberConnectProps) => {
  const t = useTranslations("agentForm.steps.number.sip");
  const sip = useSipConnect({ onVerified: onConnected });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold">{t("title")}</h3>
          <p className="text-muted-foreground mt-1 text-sm">{t("description")}</p>
        </div>
        {sip.isVerified && (
          <span className="text-success flex items-center gap-1 text-xs font-medium">
            <Check className="h-3.5 w-3.5" />
            {t("connected")}
          </span>
        )}
      </div>

      <SipSetupStep
        sipUri={sip.sipUri}
        sipHost={sip.sipHost}
        username={sip.username}
        password={sip.password}
        hasTrunk={sip.hasTrunk}
        phone={sip.phone}
        onPhoneChange={sip.setPhone}
        onProvision={sip.provision}
        isProvisioning={sip.isProvisioning}
        canProvision={sip.isPhoneValid}
        onVerify={sip.startVerify}
        isVerifying={sip.isPolling}
        verifyHint={sip.verifyHint}
      />
    </div>
  );
};
