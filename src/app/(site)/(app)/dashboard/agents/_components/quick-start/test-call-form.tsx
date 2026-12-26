"use client";

import { useState } from "react";
import { Phone, PhoneCall } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";
import type { AgentTemplate } from "@dashboard/types";
import { useTestCall } from "@dashboard/hooks";
import { isValidUaPhone, normalizeUaPhone } from "@/lib/ua-phone";
import { PhoneField } from "../connect-number/phone-field";
import { buildTestCallParams } from "./agent-params";
import { CallNotice } from "./call-notice";
import type { QuickStartControl } from "./use-quick-start";

const PHONE_ID = "quick-start-phone";

interface TestCallFormProps {
  quickStart: QuickStartControl;
  template: AgentTemplate;
  onBeforeCall: () => boolean;
  onCalled: () => void;
}

export const TestCallForm = ({
  quickStart,
  template,
  onBeforeCall,
  onCalled,
}: TestCallFormProps) => {
  const t = useTranslations("quickStart.call");
  const tAgents = useTranslations("agents.testCall");
  const { voice, company, instructions, reportFields } = quickStart;
  const [phone, setPhone] = useState("");
  const [isPhoneInvalid, setIsPhoneInvalid] = useState(false);
  const testCall = useTestCall("quick_start");

  const handleCall = (): void => {
    if (!onBeforeCall()) return;
    if (!isValidUaPhone(phone)) {
      setIsPhoneInvalid(true);
      document.getElementById(PHONE_ID)?.focus();
      return;
    }
    const source = { template, voice, company, instructions, reportFields };
    testCall.mutate(buildTestCallParams(source, normalizeUaPhone(phone)), { onSuccess: onCalled });
  };

  const handlePhoneChange = (value: string): void => {
    setPhone(value);
    setIsPhoneInvalid(false);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <PhoneField
          id={PHONE_ID}
          classname="flex-1"
          label={t("phoneLabel")}
          value={phone}
          onChange={handlePhoneChange}
        />
        <Button
          type="button"
          size="lg"
          variant={testCall.isSuccess ? "outline" : "default"}
          className="sm:h-11"
          disabled={testCall.isPending}
          onClick={handleCall}
        >
          <Phone aria-hidden="true" />
          {testCall.isPending && t("calling")}
          {!testCall.isPending && t(testCall.isSuccess ? "submitAgain" : "submit")}
        </Button>
      </div>
      {isPhoneInvalid && (
        <p className="text-destructive text-sm" role="alert">
          {t("phoneInvalid")}
        </p>
      )}
      {testCall.isError && <CallNotice error={testCall.error} />}
      {testCall.isSuccess && (
        <p className="text-success flex items-center gap-2 text-sm font-medium" role="status">
          <PhoneCall className="size-4 shrink-0" aria-hidden="true" />
          {tAgents("started")}
        </p>
      )}
      <p className="text-muted-foreground text-xs">{t("hint")}</p>
    </div>
  );
};
