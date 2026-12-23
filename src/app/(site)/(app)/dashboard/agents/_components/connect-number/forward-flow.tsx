"use client";

import { useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Button,
} from "@/components/ui";
import { useNumbers } from "@dashboard/hooks";
import type { AgentNumber } from "@dashboard/types";

import { OPERATOR_FORWARD_HINTS } from "./constants";
import { NumberSelect } from "./number-select";
import { CopyField } from "./copy-field";
import { PhonePulse, SuccessMark } from "./flow-visuals";
import { Stepper } from "./stepper";
import { useVerifyPolling } from "./use-verify-polling";

interface ForwardFlowProps {
  onDone: (numberId: number) => void;
  onCancel: () => void;
}

const isAssignedNumber = (number: AgentNumber): boolean => number.source === "assigned";

export const ForwardFlow = ({ onDone, onCancel }: ForwardFlowProps) => {
  const t = useTranslations("connectNumber");
  const tCommon = useTranslations("common");
  const [step, setStep] = useState(0);
  const [targetNumberId, setTargetNumberId] = useState("");

  const { data: numbers = [] } = useNumbers();
  const verify = useVerifyPolling();

  const steps = [t("steps.instructions"), t("steps.verify")];
  const availableNumbers = useMemo(() => numbers.filter(isAssignedNumber), [numbers]);
  const selectedNumber = availableNumbers.find((number) => String(number.id) === targetNumberId);

  const handleNext = (): void => {
    if (!selectedNumber) {
      toast.error(t("forward.selectNumberRequired"));
      return;
    }

    setStep(1);
    verify.start(selectedNumber.phone);
  };

  const handleRetry = (): void => {
    if (selectedNumber) verify.start(selectedNumber.phone);
  };

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-lg font-bold">{t("forward.title")}</h2>
      </header>

      <Stepper steps={steps} current={step} />

      {step === 0 && (
        <ForwardSetupStep
          numbers={availableNumbers}
          selectedNumberId={targetNumberId}
          selectedPhone={selectedNumber?.phone ?? ""}
          onNumberChange={setTargetNumberId}
          onNext={handleNext}
          onCancel={onCancel}
        />
      )}

      {step === 1 && !verify.isVerified && (
        <ForwardVerifyStep
          targetPhone={selectedNumber?.phone ?? ""}
          isPolling={verify.isPolling}
          onRetry={handleRetry}
          onCancel={onCancel}
        />
      )}

      {step === 1 && verify.isVerified && (
        <div className="space-y-4 text-center">
          <SuccessMark />
          <p className="font-medium">{t("forward.success.title")}</p>
          <p className="text-muted-foreground text-sm">{t("forward.success.description")}</p>
          <div className="flex justify-end">
            <Button type="button" onClick={() => selectedNumber && onDone(selectedNumber.id)}>
              {tCommon("actions.done")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

interface ForwardVerifyStepProps {
  targetPhone: string;
  isPolling: boolean;
  onRetry: () => void;
  onCancel: () => void;
}

const ForwardVerifyStep = ({
  targetPhone,
  isPolling,
  onRetry,
  onCancel,
}: ForwardVerifyStepProps) => {
  const t = useTranslations("connectNumber");
  const tCommon = useTranslations("common");

  return (
    <div className="space-y-5">
      <div className="flex flex-col items-center gap-3 text-center">
        <PhonePulse animated={isPolling} tone={isPolling ? "active" : "idle"} />
        {isPolling ? (
          <>
            <p className="font-medium">{t("forward.verifyStep.waitingTitle")}</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              {t("forward.verifyStep.waitingDescription")}
            </p>
          </>
        ) : (
          <>
            <p className="font-medium">{t("forward.verifyStep.missedTitle")}</p>
            <p className="text-muted-foreground max-w-sm text-sm">
              {t("forward.verifyStep.missedDescription")}
            </p>
          </>
        )}
      </div>

      {targetPhone && (
        <div className="border-border bg-muted/40 flex items-center justify-between rounded-lg border px-4 py-3">
          <span className="text-muted-foreground text-xs">
            {t("forward.verifyStep.targetNumber")}
          </span>
          <span className="text-sm font-medium">{targetPhone}</span>
        </div>
      )}

      {isPolling && (
        <div
          className="text-muted-foreground flex items-center justify-center gap-2 text-xs"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          <span>{t("forward.verifyStep.autoCheck")}</span>
        </div>
      )}

      <div className="flex justify-between gap-4">
        <Button type="button" variant="outline" className="w-1/3" onClick={onCancel}>
          {tCommon("actions.cancel")}
        </Button>
        <Button type="button" className="w-1/3" onClick={onRetry} disabled={isPolling}>
          {isPolling ? tCommon("status.checking") : t("verifyAgain")}
        </Button>
      </div>
    </div>
  );
};

interface ForwardSetupStepProps {
  numbers: AgentNumber[];
  selectedNumberId: string;
  selectedPhone: string;
  onNumberChange: (value: string) => void;
  onNext: () => void;
  onCancel: () => void;
}

const ForwardSetupStep = ({
  numbers,
  selectedNumberId,
  selectedPhone,
  onNumberChange,
  onNext,
  onCancel,
}: ForwardSetupStepProps) => {
  const t = useTranslations("connectNumber.forward.setupStep");
  const tCommon = useTranslations("common");

  if (numbers.length === 0) {
    return <EmptyNumbers onCancel={onCancel} />;
  }

  const canSubmit = Boolean(selectedNumberId);

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <NumberSelect
          id="forward-target-number"
          label={t("targetLabel")}
          numbers={numbers}
          value={selectedNumberId}
          onValueChange={onNumberChange}
        />
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </div>

      {selectedPhone && <CopyField label={t("copyLabel")} value={selectedPhone} />}

      <ol className="space-y-3">
        <ForwardStepItem index={1} title={t("copyStep.title")} note={t("copyStep.note")} />
        <li className="flex gap-3">
          <StepBullet index={2} />
          <div className="space-y-1">
            <p className="text-sm font-medium">{t("enableStep.title")}</p>
            <p className="text-muted-foreground text-sm">{t("enableStep.note")}</p>
            <Accordion>
              <AccordionItem value="operators">
                <AccordionTrigger className="text-primary font-body **:data-[slot=accordion-trigger-icon]:text-primary justify-start p-0 text-xs **:data-[slot=accordion-trigger-icon]:ml-1">
                  {t("operatorsTitle")}
                </AccordionTrigger>
                <AccordionContent>
                  <ul className="text-muted-foreground space-y-1 text-xs">
                    {OPERATOR_FORWARD_HINTS.map((operator) => (
                      <li key={operator}>{t(`operators.${operator}`)}</li>
                    ))}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </li>
        <ForwardStepItem index={3} title={t("returnStep")} />
      </ol>

      <div className="flex justify-between gap-4">
        <Button type="button" className="w-1/3" variant="outline" onClick={onCancel}>
          {tCommon("actions.cancel")}
        </Button>
        <Button type="button" className="w-1/3" onClick={onNext} disabled={!canSubmit}>
          {tCommon("actions.next")}
        </Button>
      </div>
    </div>
  );
};

const EmptyNumbers = ({ onCancel }: { onCancel: () => void }) => {
  const t = useTranslations("connectNumber.forward.empty");
  const tCommon = useTranslations("common");

  return (
    <div className="space-y-4">
      <div className="border-border bg-muted/40 space-y-1 rounded-lg border p-4">
        <p className="text-sm font-medium">{t("title")}</p>
        <p className="text-muted-foreground text-sm">{t("description")}</p>
      </div>
      <div className="flex justify-start">
        <Button type="button" variant="outline" onClick={onCancel}>
          {tCommon("actions.cancel")}
        </Button>
      </div>
    </div>
  );
};

const StepBullet = ({ index }: { index: number }) => (
  <span className="bg-primary/10 text-muted-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium">
    {index}
  </span>
);

const ForwardStepItem = ({
  index,
  title,
  note,
}: {
  index: number;
  title: string;
  note?: string;
}) => (
  <li className="flex gap-3">
    <StepBullet index={index} />
    <div>
      <p className="text-sm font-medium">{title}</p>
      {note && <p className="text-muted-foreground text-sm">{note}</p>}
    </div>
  </li>
);
