"use client";

import { useTranslations } from "next-intl";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  Loader2,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { useContactsExportPreview } from "@dashboard/hooks";
import { apiUrl } from "@/lib/api-config";

import { ExportStatCard } from "./export/export-stat-card";
import { ExportPreviewTable } from "./export/export-preview-table";

interface ExportContactsDialogProps {
  search?: string;
  onClose: () => void;
}

export const ExportContactsDialog = ({ search, onClose }: ExportContactsDialogProps) => {
  const t = useTranslations("contactImport.exportDialog");
  const tActions = useTranslations("common.actions");
  const { data, isLoading, isError } = useContactsExportPreview(search, true);

  const handleExport = (): void => {
    window.open(apiUrl.contactsExport(search), "_blank", "noopener,noreferrer");
    onClose();
  };

  const exportable = data?.exportable ?? 0;

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>

        {isLoading && (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="text-muted-foreground h-6 w-6 animate-spin" aria-hidden="true" />
          </div>
        )}

        {isError && (
          <p className="text-destructive py-8 text-center text-sm">{t("previewFailed")}</p>
        )}

        {data && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <ExportStatCard
                icon={<FileText className="text-primary h-4 w-4" />}
                iconBg="bg-primary/10"
                title={t("stats.total")}
                value={data.total}
              />
              <ExportStatCard
                icon={<CheckCircle2 className="text-success h-4 w-4" />}
                iconBg="bg-success/15"
                title={t("stats.exportable")}
                value={data.exportable}
              />
              <ExportStatCard
                icon={<AlertTriangle className="text-warning h-4 w-4" />}
                iconBg="bg-warning/15"
                title={t("stats.duplicates")}
                value={data.duplicates}
              />
              <ExportStatCard
                icon={<XCircle className="text-destructive h-4 w-4" />}
                iconBg="bg-destructive"
                title={t("stats.invalid")}
                value={data.invalid}
              />
            </div>

            <div className="bg-primary/5 flex items-start gap-2 rounded-lg p-3">
              <Info className="text-primary mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p className="text-sm">
                {t("summary", { count: exportable })}
                {data.truncated && ` ${t("truncated")}`}
              </p>
            </div>

            <p className="text-sm font-medium">{t("sampleTitle")}</p>

            {data.sample.length > 0 ? (
              <ExportPreviewTable contacts={data.sample} />
            ) : (
              <p className="text-muted-foreground py-8 text-center text-sm">{t("sampleEmpty")}</p>
            )}
          </div>
        )}

        <div className="mt-2 flex flex-col items-center gap-4">
          <div className="flex w-full justify-end gap-2">
            <Button variant="outline" size="lg" onClick={onClose}>
              {tActions("cancel")}
            </Button>
            <Button onClick={handleExport} size="lg" disabled={isLoading || exportable === 0}>
              {t("submit", { count: exportable })}
            </Button>
          </div>
          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {t("securityNote")}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};
