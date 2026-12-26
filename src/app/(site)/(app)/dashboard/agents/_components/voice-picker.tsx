"use client";

import { Label, RadioGroup, RadioGroupItem } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { Voice } from "@dashboard/types";
import { VoiceSampleButton } from "./voice-sample-button";

interface VoicePickerProps {
  label: string;
  voices: readonly Voice[];
  value: string;
  onChange: (voice: string) => void;
}

export const VoicePicker = ({ label, voices, value, onChange }: VoicePickerProps) => (
  <RadioGroup
    aria-label={label}
    value={value || null}
    onValueChange={(next) => onChange(next ?? "")}
    className="grid grid-cols-1 gap-3 sm:grid-cols-2"
  >
    {voices.map((voice) => (
      <Label
        key={voice.key}
        htmlFor={`voice-${voice.key}`}
        className={cn(
          "flex cursor-pointer items-center justify-between gap-4 rounded-xl border p-4 transition-colors",
          value === voice.key
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/50"
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <RadioGroupItem id={`voice-${voice.key}`} value={voice.key} className="sr-only" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{voice.name}</p>
            <p className="text-muted-foreground truncate text-xs">{voice.label}</p>
          </div>
        </div>
        <VoiceSampleButton voice={voice} />
      </Label>
    ))}
  </RadioGroup>
);
