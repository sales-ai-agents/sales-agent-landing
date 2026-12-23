"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";

import {
  Button,
  Input,
  Label,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui";
import { buildContactSchema, type ContactFormData } from "@/lib/schemas";
import { TagPicker } from "./tag-picker";

interface AddContactDialogProps {
  tagOptions: string[];
  onSubmit: (data: ContactFormData, tags: string[]) => void;
  onClose: () => void;
}

export const AddContactDialog = ({ tagOptions, onSubmit, onClose }: AddContactDialogProps) => {
  const t = useTranslations("contacts");
  const tFields = useTranslations("common.fields");
  const tActions = useTranslations("common.actions");
  const tValidation = useTranslations("validation");
  const schema = useMemo(() => buildContactSchema(tValidation), [tValidation]);
  const [tags, setTags] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactFormData>({
    resolver: zodResolver(schema),
  });

  const handleFormSubmit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.stopPropagation();
    void handleSubmit((data) => onSubmit(data, tags))(event);
  };

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("actions.addContact")}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="contact-name">{tFields("name")}</Label>
            <Input
              id="contact-name"
              placeholder={t("addContactDialog.namePlaceholder")}
              {...register("name")}
            />
            {errors.name && <p className="text-destructive text-sm">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-phone">{tFields("phone")}</Label>
            <Input id="contact-phone" placeholder="+380 XX XXX XXXX" {...register("phone")} />
            {errors.phone && <p className="text-destructive text-sm">{errors.phone.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact-email">{t("addContactDialog.email")}</Label>
            <Input id="contact-email" placeholder="email@example.com" {...register("email")} />
            {errors.email && <p className="text-destructive text-sm">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label>{tFields("tags")}</Label>
            <TagPicker options={tagOptions} value={tags} onChange={setTags} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              {tActions("cancel")}
            </Button>
            <Button type="submit">{t("actions.addContact")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
