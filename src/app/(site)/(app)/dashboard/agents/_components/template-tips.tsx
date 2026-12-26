"use client";

import { useTranslations } from "next-intl";

interface TemplateTipsProps {
  tips: readonly string[];
}

export const TemplateTips = ({ tips }: TemplateTipsProps) => {
  const t = useTranslations("agents.instructionFields");
  if (tips.length === 0) return null;

  return (
    <div className="bg-primary/5 rounded-lg p-4">
      <p className="text-sm font-medium">{t("tipsTitle")}</p>
      <ul className="text-muted-foreground mt-1 list-inside list-disc space-y-0.5 text-xs">
        {tips.map((tip) => (
          <li key={tip}>{tip}</li>
        ))}
      </ul>
    </div>
  );
};
