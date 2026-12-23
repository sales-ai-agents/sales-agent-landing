import { Check, Clock } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui";
import { useFormatters } from "@/lib/hooks";
import type { SlaState } from "@dashboard/types";

interface SlaIndicatorProps {
  state: SlaState | null;
  minutesLeft: number | null;
}

const Empty = () => <span className="text-muted-foreground">—</span>;

export const SlaIndicator = ({ state, minutesLeft }: SlaIndicatorProps) => {
  const t = useTranslations("callLogs.sla");
  const format = useFormatters();
  if (!state) return <Empty />;
  const formatted = format.slaMinutes(minutesLeft ?? 0);
  switch (state) {
    case "breached":
      return (
        <Badge variant="destructive">
          <Clock aria-hidden="true" />
          {t("breached", { time: formatted })}
        </Badge>
      );
    case "ok":
      return (
        <Badge variant="warning">
          <Clock aria-hidden="true" />
          {t("remaining", { time: formatted })}
        </Badge>
      );
    case "handled":
      return (
        <Badge variant="success">
          <Check aria-hidden="true" />
          {t("handled")}
        </Badge>
      );
    default:
      return <Empty />;
  }
};
