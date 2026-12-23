"use client";

import { useMemo, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Clock } from "lucide-react";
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
  DialogTrigger,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Toggle,
  ToggleGroup,
} from "@/components/ui";
import { useApiErrorToast } from "@/lib/hooks";
import { WEEKDAYS, type Weekday } from "@/lib/schemas";
import { useUpdateNumber } from "@dashboard/hooks";
import type { AgentNumber } from "@dashboard/types";
import {
  HOUR_OPTIONS,
  buildNumberScheduleSchema,
  buildNumberScheduleValues,
  formatHour,
  toNumberScheduleParams,
  type NumberScheduleFormData,
} from "../_lib/number-schedule";

interface NumberScheduleDialogProps {
  number: AgentNumber;
}

interface NumberScheduleFormProps extends NumberScheduleDialogProps {
  onSaved: () => void;
  onCancel: () => void;
}

const HOUR_FROM_ID = "number-hour-from";
const HOUR_TO_ID = "number-hour-to";
const DAILY_CAP_ID = "number-daily-cap";

const HourSelect = ({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (value: number) => void;
}) => (
  <div className="space-y-1.5">
    <Label htmlFor={id} className="text-muted-foreground text-xs">
      {label}
    </Label>
    <Select value={String(value)} onValueChange={(next) => next !== null && onChange(Number(next))}>
      <SelectTrigger id={id} className="w-28">
        <SelectValue>
          {(selected: string | null) => formatHour(Number(selected ?? value))}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {HOUR_OPTIONS.map((hour) => (
          <SelectItem key={hour} value={String(hour)}>
            {formatHour(hour)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>
);

const NumberScheduleForm = ({ number, onSaved, onCancel }: NumberScheduleFormProps) => {
  const t = useTranslations("numbers");
  const tSchedule = useTranslations("numbers.schedule");
  const tActions = useTranslations("common.actions");
  const tStatus = useTranslations("common.status");
  const tWeekdays = useTranslations("common.weekdays.short");
  const showApiError = useApiErrorToast();
  const updateNumber = useUpdateNumber();
  const schema = useMemo(() => buildNumberScheduleSchema(t), [t]);

  const {
    control,
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<NumberScheduleFormData>({
    resolver: zodResolver(schema),
    defaultValues: buildNumberScheduleValues(number),
  });

  const hasCustomHours = watch("hasCustomHours");

  const onSubmit = (data: NumberScheduleFormData): void => {
    updateNumber.mutate(
      { id: number.id, ...toNumberScheduleParams(data) },
      {
        onSuccess: () => {
          toast.success(tSchedule("saved"));
          onSaved();
        },
        onError: (error) => showApiError(error, "number"),
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-5">
      <div className="space-y-3">
        <Controller
          control={control}
          name="hasCustomHours"
          render={({ field }) => (
            <label className="flex items-center gap-2 text-sm font-medium">
              <Switch checked={field.value} onCheckedChange={field.onChange} />
              {tSchedule("customHours")}
            </label>
          )}
        />
        {hasCustomHours ? (
          <div className="flex items-start gap-3">
            <Controller
              control={control}
              name="hourFrom"
              render={({ field }) => (
                <HourSelect
                  id={HOUR_FROM_ID}
                  label={tSchedule("hourFrom")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              control={control}
              name="hourTo"
              render={({ field }) => (
                <HourSelect
                  id={HOUR_TO_ID}
                  label={tSchedule("hourTo")}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        ) : (
          <p className="text-muted-foreground text-xs">{tSchedule("accountHours")}</p>
        )}
        {errors.hourTo && (
          <p role="alert" className="text-destructive text-xs">
            {errors.hourTo.message}
          </p>
        )}
      </div>

      <Controller
        control={control}
        name="workingDays"
        render={({ field }) => (
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">{tSchedule("workingDays")}</legend>
            <ToggleGroup
              multiple
              aria-label={tSchedule("workingDaysLabel")}
              value={field.value}
              onValueChange={(value) => field.onChange(value as Weekday[])}
            >
              {WEEKDAYS.map((day) => (
                <Toggle key={day} value={day} aria-label={tWeekdays(day)}>
                  {tWeekdays(day)}
                </Toggle>
              ))}
            </ToggleGroup>
            <p className="text-muted-foreground text-xs">{tSchedule("noDaysHint")}</p>
          </fieldset>
        )}
      />

      <div className="space-y-1.5">
        <Label htmlFor={DAILY_CAP_ID}>{tSchedule("dailyCap")}</Label>
        <Input
          id={DAILY_CAP_ID}
          type="number"
          inputMode="numeric"
          min={0}
          className="w-32"
          aria-invalid={Boolean(errors.dailyCap)}
          {...register("dailyCap", { valueAsNumber: true })}
        />
        {errors.dailyCap ? (
          <p role="alert" className="text-destructive text-xs">
            {errors.dailyCap.message}
          </p>
        ) : (
          <p className="text-muted-foreground text-xs">{tSchedule("dailyCapHint")}</p>
        )}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel}>
          {tActions("cancel")}
        </Button>
        <Button type="submit" disabled={updateNumber.isPending}>
          {updateNumber.isPending ? tStatus("saving") : tActions("save")}
        </Button>
      </DialogFooter>
    </form>
  );
};

export const NumberScheduleDialog = ({ number }: NumberScheduleDialogProps) => {
  const t = useTranslations("numbers.schedule");
  const [isOpen, setIsOpen] = useState(false);
  const title = t("title", { phone: number.phone });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={<Button type="button" variant="ghost" size="icon-sm" aria-label={title} />}
      >
        <Clock aria-hidden="true" />
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{t("description")}</DialogDescription>
        </DialogHeader>
        <NumberScheduleForm
          number={number}
          onSaved={() => setIsOpen(false)}
          onCancel={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
