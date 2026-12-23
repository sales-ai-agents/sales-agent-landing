"use client";

import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { Send } from "lucide-react";
import { useTranslations } from "next-intl";

import { Button, Textarea } from "@/components/ui";

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: (value: string) => void;
  isDisabled: boolean;
  maxLength?: number;
  hint?: string;
}

export const ChatComposer = ({
  value,
  onChange,
  onSubmit,
  isDisabled,
  maxLength,
  hint,
}: ChatComposerProps) => {
  const t = useTranslations("assistant.composer");
  const tActions = useTranslations("common.actions");
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const canSubmit = value.trim() !== "" && !isDisabled;

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  const handleSubmit = (event: FormEvent): void => {
    event.preventDefault();
    if (canSubmit) onSubmit(value);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    if (canSubmit) onSubmit(value);
  };

  return (
    <form onSubmit={handleSubmit} className="border-t p-3">
      <div className="flex items-end gap-2">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={t("placeholder")}
          aria-label={t("label")}
          className="max-h-24 min-h-10 flex-1 resize-none text-sm"
          rows={1}
          maxLength={maxLength}
          disabled={isDisabled}
        />
        <Button type="submit" size="icon" className="h-10 w-10 shrink-0" disabled={!canSubmit}>
          <Send className="h-4 w-4" aria-hidden="true" />
          <span className="sr-only">{tActions("send")}</span>
        </Button>
      </div>
      {hint && <p className="text-muted-foreground mt-2 text-xs">{hint}</p>}
    </form>
  );
};
