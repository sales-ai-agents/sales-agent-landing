"use client";

import { useTranslations } from "next-intl";

import {
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui";
import { useAgents } from "@dashboard/hooks";

interface BookingAgentSelectProps {
  value: number;
  onChange: (value: number) => void;
}

const NO_BOOKING_ID = 0;

export const BookingAgentSelect = ({ value, onChange }: BookingAgentSelectProps) => {
  const t = useTranslations("textAgents.edit.booking");
  const { data: voiceAgents = [] } = useAgents();
  const noBookingLabel = t("none");

  const renderLabel = (selected: string | null): string =>
    voiceAgents.find((agent) => String(agent.id) === selected)?.name ?? noBookingLabel;

  return (
    <div className="space-y-2">
      <Label htmlFor="text-agent-booking">{t("label")}</Label>
      <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
        <SelectTrigger id="text-agent-booking" className="w-full">
          <SelectValue>{renderLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={String(NO_BOOKING_ID)}>{noBookingLabel}</SelectItem>
          {voiceAgents.map((agent) => (
            <SelectItem key={agent.id} value={String(agent.id)}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-xs">{t("hint")}</p>
    </div>
  );
};
