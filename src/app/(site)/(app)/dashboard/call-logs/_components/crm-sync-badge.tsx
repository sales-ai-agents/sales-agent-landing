import { useTranslations } from "next-intl";
import { Badge, type BadgeProps } from "@/components/ui";
import type { CrmSyncState } from "@dashboard/types";

type CrmSyncLabelKey = "synced" | "failed" | "pending" | "notSent";

interface CrmView {
  labelKey: CrmSyncLabelKey;
  variant: BadgeProps["variant"];
  dot: boolean;
}

const CRM_VIEWS: Partial<Record<CrmSyncState, CrmView>> = {
  synced: { labelKey: "synced", variant: "success", dot: true },
  failed: { labelKey: "failed", variant: "destructive", dot: true },
  pending: { labelKey: "pending", variant: "warning", dot: false },
  skipped: { labelKey: "notSent", variant: "muted", dot: false },
  not_queued: { labelKey: "notSent", variant: "muted", dot: false },
};

export const CrmSyncBadge = ({ state }: { state: CrmSyncState | null | undefined }) => {
  const t = useTranslations("callLogs.crmSync");
  const view = state ? CRM_VIEWS[state] : undefined;
  if (!view) return <span className="text-muted-foreground">—</span>;
  return (
    <Badge variant={view.variant} dot={view.dot}>
      {t(view.labelKey)}
    </Badge>
  );
};
