"use client";

import { useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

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
import { useApiErrorToast } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useDeleteNumber } from "@dashboard/hooks";
import type { NumberSource } from "@dashboard/types";

interface DeleteNumberDialogProps {
  id: number;
  phone: string;
  source: NumberSource;
  className?: string;
}

export const DeleteNumberDialog = ({ id, phone, source, className }: DeleteNumberDialogProps) => {
  const t = useTranslations("numbers.deleteDialog");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const [isOpen, setIsOpen] = useState(false);
  const deleteNumber = useDeleteNumber();

  const confirmation = source === "assigned" ? t("assignedDescription") : t("connectedDescription");

  const handleDelete = (): void => {
    deleteNumber.mutate(id, {
      onSuccess: () => {
        toast.success(t("success"));
        setIsOpen(false);
      },
      onError: (error) => showApiError(error, "number"),
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className={cn("text-muted-foreground hover:text-destructive", className)}
            aria-label={t("trigger", { phone })}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("title", { phone })}</DialogTitle>
          <DialogDescription>{confirmation}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>{tActions("cancel")}</DialogClose>
          <Button variant="destructive" onClick={handleDelete} disabled={deleteNumber.isPending}>
            {deleteNumber.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {deleteNumber.isPending ? tStatus("deleting") : t("confirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
