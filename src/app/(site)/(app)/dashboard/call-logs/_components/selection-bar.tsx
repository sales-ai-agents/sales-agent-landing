import { Check, Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui";

interface SelectionBarProps {
  count: number;
  isPending: boolean;
  onClear: () => void;
  onMarkProcessed: () => void;
  onExport: () => void;
}

export const SelectionBar = ({
  count,
  isPending,
  onClear,
  onMarkProcessed,
  onExport,
}: SelectionBarProps) => {
  const t = useTranslations("callLogs.selectionBar");
  const tActions = useTranslations("common.actions");
  return (
    <div
      role="status"
      className="bg-primary/5 border-primary/10 flex flex-wrap items-center gap-3 border-b px-4 py-3 text-sm"
    >
      <b>{t("selected", { count })}</b>
      <Button type="button" variant="link" size="xs" onClick={onClear}>
        {tActions("clear")}
      </Button>
      <span className="grow" />
      <Button type="button" variant="outline" size="sm" onClick={onExport}>
        <Download aria-hidden="true" />
        {t("exportSelected")}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={onMarkProcessed}
        disabled={isPending}
      >
        <Check aria-hidden="true" />
        {t("markProcessed", { count })}
      </Button>
    </div>
  );
};
