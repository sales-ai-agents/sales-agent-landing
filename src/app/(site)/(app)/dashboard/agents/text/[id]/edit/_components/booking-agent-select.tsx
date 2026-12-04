"use client";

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
const NO_BOOKING_LABEL = "Не записувати, лише збирати контакти";

export const BookingAgentSelect = ({ value, onChange }: BookingAgentSelectProps) => {
  const { data: voiceAgents = [] } = useAgents();

  const renderLabel = (selected: string | null): string =>
    voiceAgents.find((agent) => String(agent.id) === selected)?.name ?? NO_BOOKING_LABEL;

  return (
    <div className="space-y-2">
      <Label htmlFor="text-agent-booking">Запис клієнтів</Label>
      <Select value={String(value)} onValueChange={(next) => onChange(Number(next))}>
        <SelectTrigger id="text-agent-booking" className="w-full">
          <SelectValue>{renderLabel}</SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={String(NO_BOOKING_ID)}>{NO_BOOKING_LABEL}</SelectItem>
          {voiceAgents.map((agent) => (
            <SelectItem key={agent.id} value={String(agent.id)}>
              {agent.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <p className="text-muted-foreground text-xs">
        Агент записуватиме клієнтів на вільний час у календарі обраного голосового агента
      </p>
    </div>
  );
};
