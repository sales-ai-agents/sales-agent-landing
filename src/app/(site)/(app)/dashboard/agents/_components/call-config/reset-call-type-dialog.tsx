"use client";

import { RotateCcw } from "lucide-react";
import { useTranslations } from "next-intl";

import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui";

interface ResetCallTypeDialogProps {
  callTypeTitle: string;
  onConfirm: () => void;
}

export const ResetCallTypeDialog = ({ callTypeTitle, onConfirm }: ResetCallTypeDialogProps) => {
  const t = useTranslations("callConfig.resetDialog");
  const tCommon = useTranslations("common.actions");

  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button type="button" variant="ghost" size="sm">
            <RotateCcw />
            {t("trigger")}
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title", { type: callTypeTitle })}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button type="button" variant="outline" />}>
            {tCommon("cancel")}
          </DialogClose>
          <DialogClose render={<Button type="button" variant="destructive" onClick={onConfirm} />}>
            {t("confirm")}
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
