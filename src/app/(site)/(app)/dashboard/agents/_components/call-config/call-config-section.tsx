"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { getCallTypeDefinition } from "@/lib/call-config/defaults";
import type { CallTypeId } from "@/lib/call-config/schema";
import {
  buildCallConfigValue,
  hasUnsavedCallConfigChanges,
  type CallConfigValue,
} from "@/lib/call-config/value";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui";
import { CallFieldsEditor } from "./call-fields-editor";
import { CallTypeSelect } from "./call-type-select";
import { ResetCallTypeDialog } from "./reset-call-type-dialog";

interface CallConfigSectionProps {
  value: CallConfigValue;
  onChange: (value: CallConfigValue) => void;
}

export const CallConfigSection = ({ value, onChange }: CallConfigSectionProps) => {
  const t = useTranslations("callConfig");
  const tCommon = useTranslations("common.actions");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingType, setPendingType] = useState<CallTypeId | null>(null);
  const { callType, callFields } = value;

  const applyType = (nextType: CallTypeId | null): void => {
    if (nextType === null) {
      onChange({ ...value, callType: null });
    } else {
      onChange(buildCallConfigValue(t, nextType));
    }
  };

  const handleSelect = (nextType: CallTypeId | null): void => {
    if (nextType === callType) return;

    if (nextType !== null && hasUnsavedCallConfigChanges(t, value)) {
      setPendingType(nextType);
      setConfirmOpen(true);
      return;
    }

    applyType(nextType);
  };

  const handleConfirm = (): void => {
    applyType(pendingType);
    setPendingType(null);
    setConfirmOpen(false);
  };

  const handleCancel = (): void => {
    setPendingType(null);
    setConfirmOpen(false);
  };

  const handleReset = (): void => {
    if (!callType) return;
    onChange(buildCallConfigValue(t, callType));
    toast.success(t("section.resetDone"));
  };

  const pendingTitle = pendingType ? getCallTypeDefinition(t, pendingType).title : "";

  return (
    <section className="space-y-4" aria-labelledby="call-config-title">
      <div>
        <h3 id="call-config-title" className="text-base font-semibold">
          {t("section.title")}
        </h3>
        <p className="text-muted-foreground mt-1 text-sm">{t("section.description")}</p>
      </div>

      <CallTypeSelect value={callType} onChange={handleSelect} />

      <CallFieldsEditor
        fields={callFields}
        onChange={(fields) => onChange({ ...value, callFields: fields })}
      />

      {callType && (
        <div className="flex justify-end">
          <ResetCallTypeDialog
            callTypeTitle={getCallTypeDefinition(t, callType).title}
            onConfirm={handleReset}
          />
        </div>
      )}

      <Dialog open={confirmOpen} onOpenChange={(open) => !open && handleCancel()}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("section.replaceDialog.title")}</DialogTitle>
            <DialogDescription>
              {t("section.replaceDialog.description", { type: pendingTitle })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={handleCancel}>
              {tCommon("cancel")}
            </Button>
            <Button variant="destructive" onClick={handleConfirm}>
              {t("section.replaceDialog.confirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
};
