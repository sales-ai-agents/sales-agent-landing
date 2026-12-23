import { useTranslations } from "next-intl";

import { Button } from "@/components/ui";

interface AssistantLoadErrorProps {
  onRetry: () => void;
}

export const AssistantLoadError = ({ onRetry }: AssistantLoadErrorProps) => {
  const t = useTranslations("assistant.loadError");

  return (
    <div role="alert" className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
      <p className="text-muted-foreground text-center text-sm">{t("message")}</p>
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        {t("retry")}
      </Button>
    </div>
  );
};
