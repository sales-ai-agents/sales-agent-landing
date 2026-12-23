"use client";

import { useMemo } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { useTranslations } from "next-intl";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui";
import type { CallDirection, CreateAgentFormData } from "@/lib/schemas";
import { useOutboundCallerId } from "@dashboard/hooks";
import type { AgentNumber } from "@dashboard/types";

import { NumberPicker } from "../../_components/number-picker";
import { StepNumberConnect } from "./step-number-connect";

interface StepNumberProps {
  form: UseFormReturn<CreateAgentFormData>;
  numbers: AgentNumber[];
}

const matchesDirection = (number: AgentNumber, callDirection: CallDirection): boolean => {
  if (number.direction === "both") return true;
  if (number.direction === callDirection) return true;
  return callDirection === "inbound" && number.source === "sip";
};

export const StepNumber = ({ form, numbers }: StepNumberProps) => {
  const t = useTranslations("agentForm.steps.number");
  const { data: callerId } = useOutboundCallerId();
  const callDirection = form.watch("callDirection");
  const selectedNumberId = form.watch("numberId");

  const availableNumbers = useMemo(
    () => numbers.filter((number) => matchesDirection(number, callDirection)),
    [numbers, callDirection]
  );

  const showRequiredHint = availableNumbers.length > 0 && !selectedNumberId;

  const handleConnected = (numberId: number): void => {
    form.setValue("numberId", numberId, { shouldValidate: true, shouldDirty: true });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t(`direction.${callDirection}.title`)}</h2>
        <p className="text-muted-foreground mt-1 text-sm">
          {t(`direction.${callDirection}.description`)}
        </p>
      </div>

      <Tabs defaultValue="my-numbers">
        <TabsList className="w-full">
          <TabsTrigger value="my-numbers" className="flex-1">
            {t("tabs.myNumbers")}
          </TabsTrigger>
          <TabsTrigger value="connect" className="flex-1">
            {t("tabs.connect")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-numbers" className="mt-4">
          {availableNumbers.length === 0 ? (
            <div className="border-border text-muted-foreground rounded-lg border border-dashed p-6 text-center text-sm">
              {t("empty")}
            </div>
          ) : (
            <Controller
              control={form.control}
              name="numberId"
              render={({ field }) => (
                <NumberPicker
                  numbers={availableNumbers}
                  value={field.value}
                  onChange={field.onChange}
                  showCallerId={callDirection === "outbound"}
                  primaryPhone={callerId?.phone}
                />
              )}
            />
          )}
          {showRequiredHint && (
            <p className="text-muted-foreground mt-3 text-sm">{t("requiredHint")}</p>
          )}
        </TabsContent>

        <TabsContent value="connect" className="mt-4">
          <StepNumberConnect onConnected={handleConnected} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
