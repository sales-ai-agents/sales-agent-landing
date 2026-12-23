"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";

import { InfoNote } from "./info-note";
import { PhonePulse, SuccessMark } from "./flow-visuals";
import { SipSetupStep } from "./sip-setup-step";
import { Stepper } from "./stepper";
import { useSipConnect } from "./use-sip-connect";

interface SipFlowProps {
  agentId?: number;
  onDone: (numberId: number) => void;
  onCancel: () => void;
}

export const SipFlow = ({ agentId, onDone, onCancel }: SipFlowProps) => {
  const t = useTranslations("connectNumber");
  const tCommon = useTranslations("common");
  const [step, setStep] = useState(0);
  const sip = useSipConnect({
    agentId,
    onVerified: () => setStep(2),
  });

  const steps = [t("steps.setup"), t("steps.verify"), t("steps.done")];

  const handleVerify = (): void => {
    setStep(1);
    sip.startVerify();
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h2 className="text-lg font-bold">{t("sip.title")}</h2>
        <p className="text-muted-foreground text-sm">{t("sip.description")}</p>
      </header>

      <Stepper steps={steps} current={step} />

      {step === 0 && (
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
          onVerify={handleVerify}
          onCancel={onCancel}
        />
      )}

      {step === 1 && (
        <div className="space-y-4 text-center">
          <PhonePulse animated={sip.isPolling} />
          <p className="font-medium">
            {sip.isPolling ? t("sip.checkingConnection") : t("sip.noCallYet")}
          </p>
          <p className="text-muted-foreground text-sm">{sip.verifyHint}</p>
          <InfoNote>
            {t.rich("sip.callPrompt", {
              phone: sip.normalizedPhone,
              b: (chunks) => <b>{chunks}</b>,
            })}
          </InfoNote>
          <div className="flex justify-between">
            <Button type="button" variant="outline" onClick={onCancel}>
              {tCommon("actions.cancel")}
            </Button>
            <Button type="button" onClick={sip.startVerify} disabled={sip.isPolling}>
              {sip.isPolling ? tCommon("status.checking") : t("verifyAgain")}
            </Button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4 text-center">
          <SuccessMark />
          <p className="font-medium">{t("connectedTitle", { phone: sip.normalizedPhone })}</p>
          <p className="text-muted-foreground mx-auto max-w-sm text-sm">
            {t("sip.successDescription")}
          </p>
          <div className="flex justify-end">
            <Button type="button" onClick={() => sip.numberId && onDone(sip.numberId)}>
              {tCommon("actions.done")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
