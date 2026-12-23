"use client";

import { useState } from "react";
import { Bot } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge, Button, Card } from "@/components/ui";
import { CLAUDE_EXAMPLE_PROMPTS } from "../_lib/claude-connector";
import { ClaudeConnectorDialog } from "./claude-connector-dialog";

export const ClaudeConnectorCard = () => {
  const t = useTranslations("integrations.claude.card");
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card className="grid gap-6 p-8 lg:grid-cols-[3fr_2fr]">
      <div className="flex flex-col items-start gap-4">
        <div className="flex items-center gap-4">
          <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full">
            <Bot className="size-6" aria-hidden="true" />
          </span>
          <h3 className="font-heading text-2xl">Claude</h3>
        </div>
        <p className="text-muted-foreground">{t("description")}</p>
        <Button size="sm" onClick={() => setIsOpen(true)}>
          {t("connect")}
        </Button>
      </div>
      <div className="flex flex-col items-start gap-2" role="group" aria-label={t("examplesLabel")}>
        <span className="caption text-muted-foreground">{t("examplesTitle")}</span>
        {CLAUDE_EXAMPLE_PROMPTS.map((prompt) => (
          <Badge key={prompt} variant="muted" className="h-auto py-1.5 text-left whitespace-normal">
            {t(`examples.${prompt}`)}
          </Badge>
        ))}
      </div>
      <ClaudeConnectorDialog open={isOpen} onOpenChange={setIsOpen} />
    </Card>
  );
};
