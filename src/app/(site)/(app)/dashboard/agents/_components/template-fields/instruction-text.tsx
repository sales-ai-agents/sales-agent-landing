"use client";

import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Label, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";

const INSTRUCTIONS_ID = "instructions";

interface InstructionTextProps {
  value: string;
  maxLength: number;
  error?: string;
  isCollapsible: boolean;
  onChange: (value: string) => void;
}

export const InstructionText = ({
  value,
  maxLength,
  error,
  isCollapsible,
  onChange,
}: InstructionTextProps) => {
  const t = useTranslations("templateFields.fullText");
  const panelId = useId();
  const [isExpanded, setIsExpanded] = useState(false);
  const isOpen = isExpanded || !isCollapsible || Boolean(error);

  return (
    <div className="space-y-2">
      {isCollapsible ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="-ml-3"
          onClick={() => setIsExpanded((previous) => !previous)}
        >
          <ChevronDown
            className={cn("transition-transform", isOpen && "rotate-180")}
            aria-hidden="true"
          />
          {t("label")}
        </Button>
      ) : (
        <Label htmlFor={INSTRUCTIONS_ID}>{t("label")}</Label>
      )}
      <div id={panelId} hidden={!isOpen} className="space-y-2">
        <Textarea
          id={INSTRUCTIONS_ID}
          rows={8}
          maxLength={maxLength}
          value={value}
          aria-label={t("label")}
          aria-invalid={Boolean(error)}
          onChange={(event) => onChange(event.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <p className="text-destructive text-sm" role="alert">
            {error}
          </p>
          <span className="text-muted-foreground shrink-0 text-xs">
            {value.length}/{maxLength}
          </span>
        </div>
      </div>
    </div>
  );
};
