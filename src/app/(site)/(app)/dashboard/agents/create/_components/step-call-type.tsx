"use client";

import { useState } from "react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { Upload, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button, Label, RadioGroup, RadioGroupItem } from "@/components/ui";
import { AddContactDialog, ImportContactsDialog } from "@/components/dashboard";
import { cn } from "@/lib/utils";
import {
  CALL_DIRECTIONS,
  type ContactFormData,
  type CreateAgentFormData,
  type CallDirection,
} from "@/lib/schemas";
import { useApiErrorToast } from "@/lib/hooks";
import { useContacts, useCreateContact } from "@dashboard/hooks";
import { DIRECTION_ICONS } from "../../_components/direction-icons";
import { ContactPicker } from "../../_components/contact-picker";

interface StepCallTypeProps {
  form: UseFormReturn<CreateAgentFormData>;
}

export const StepCallType = ({ form }: StepCallTypeProps) => {
  const t = useTranslations("agentForm");
  const tDirection = useTranslations("common.callDirection");
  const showApiError = useApiErrorToast();
  const { control, watch } = form;

  const [showAddContact, setShowAddContact] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const createContact = useCreateContact();
  const { data: contactsData } = useContacts();
  const tagOptions = (contactsData?.tags ?? []).map(({ tag }) => tag);

  const isOutbound = watch("callDirection") === "outbound";
  const hasContacts = watch("contactIds").length > 0;

  const handleCreateContact = (data: ContactFormData, tags: string[]): void => {
    createContact.mutate(tags.length > 0 ? { ...data, tags } : data, {
      onSuccess: () => {
        toast.success(t("steps.callType.contactAdded"));
        setShowAddContact(false);
      },
      onError: (error) => showApiError(error, "contact"),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold">{t("calls.direction")}</h2>
        <p className="text-muted-foreground mt-1 text-sm">{t("steps.callType.description")}</p>
      </div>

      <Controller
        control={control}
        name="callDirection"
        render={({ field }) => (
          <RadioGroup
            aria-label={t("calls.direction")}
            value={field.value}
            onValueChange={(value) => field.onChange(value as CallDirection)}
            className="grid grid-cols-1 gap-3 sm:grid-cols-2"
          >
            {CALL_DIRECTIONS.map((direction) => {
              const isSelected = field.value === direction;
              const Icon = DIRECTION_ICONS[direction];

              return (
                <Label
                  key={direction}
                  htmlFor={`direction-${direction}`}
                  className={cn(
                    "flex cursor-pointer flex-col items-start gap-3 rounded-xl border p-5 transition-colors",
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/50"
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <Icon className="h-6 w-6" />
                    <RadioGroupItem
                      id={`direction-${direction}`}
                      value={direction}
                      className="h-5 w-5"
                    />
                  </div>
                  <p className="text-sm font-semibold">{tDirection(`${direction}.title`)}</p>
                  <p className="text-muted-foreground text-xs">
                    {tDirection(`${direction}.description`)}
                  </p>
                </Label>
              );
            })}
          </RadioGroup>
        )}
      />

      {isOutbound && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold">{t("calls.contactList")}</h3>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowImport(true)}>
                <Upload className="mr-1.5 h-4 w-4" />
                {t("steps.callType.importContacts")}
              </Button>
              <Button type="button" size="sm" onClick={() => setShowAddContact(true)}>
                <Plus className="mr-1.5 h-4 w-4" />
                {t("steps.callType.addContact")}
              </Button>
            </div>
          </div>

          <Controller
            control={control}
            name="contactIds"
            render={({ field }) => (
              <ContactPicker selectedIds={field.value} onChange={field.onChange} />
            )}
          />
          {!hasContacts && (
            <p className="text-muted-foreground text-sm">{t("steps.callType.contactsOptional")}</p>
          )}
        </div>
      )}

      {showAddContact && (
        <AddContactDialog
          tagOptions={tagOptions}
          onSubmit={handleCreateContact}
          onClose={() => setShowAddContact(false)}
        />
      )}
      {showImport && <ImportContactsDialog onClose={() => setShowImport(false)} />}
    </div>
  );
};
