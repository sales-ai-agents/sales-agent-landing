"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@/components/ui";
import { useCreateContactTag } from "@dashboard/hooks";
import { useApiErrorToast } from "@/lib/hooks";

const TAG_MAX_LENGTH = 40;

interface CreateTagDialogProps {
  existingTags: string[];
  onCreated: (tag: string) => void;
  onClose: () => void;
}

export const CreateTagDialog = ({ existingTags, onCreated, onClose }: CreateTagDialogProps) => {
  const t = useTranslations("contacts");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const showApiError = useApiErrorToast();
  const [name, setName] = useState("");
  const createTag = useCreateContactTag();

  const tag = name.trim();
  const isDuplicate = existingTags.some((existing) => existing.toLowerCase() === tag.toLowerCase());
  const hasComma = tag.includes(",");
  const isInvalid = isDuplicate || hasComma;

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!tag || isInvalid) return;

    createTag.mutate(
      { name: tag },
      {
        onSuccess: (data) => {
          toast.success(
            data.created
              ? t("toasts.tagCreated", { tag: data.tag })
              : t("toasts.tagExists", { tag: data.tag })
          );
          onCreated(data.tag);
          onClose();
        },
        onError: (err) => showApiError(err, "contact"),
      }
    );
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("actions.createTag")}</DialogTitle>
          <DialogDescription>{t("createTagDialog.description")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tag-name">{t("createTagDialog.nameLabel")}</Label>
            <Input
              id="tag-name"
              value={name}
              maxLength={TAG_MAX_LENGTH}
              placeholder={t("createTagDialog.namePlaceholder")}
              onChange={(event) => setName(event.target.value)}
              aria-invalid={isInvalid}
              autoFocus
              disabled={createTag.isPending}
            />
            {isDuplicate && (
              <p className="text-destructive text-sm">{t("createTagDialog.duplicate")}</p>
            )}
            {hasComma && (
              <p className="text-destructive text-sm">{t("createTagDialog.noCommas")}</p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={createTag.isPending}
            >
              {tActions("cancel")}
            </Button>
            <Button type="submit" disabled={!tag || isInvalid || createTag.isPending}>
              {createTag.isPending ? tStatus("creating") : tActions("create")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
