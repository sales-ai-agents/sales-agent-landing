import { Checkbox } from "@/components/ui";
import { cn } from "@/lib/utils";
import { toggleSurveyOption } from "@dashboard/feedback-survey";

interface FeedbackSurveyOptionsStepProps<TCode extends string> {
  legend: string;
  codes: readonly TCode[];
  labels: Record<TCode, string>;
  value: readonly TCode[];
  onChange: (next: TCode[]) => void;
  exclusiveCode?: TCode;
}

export const FeedbackSurveyOptionsStep = <TCode extends string>({
  legend,
  codes,
  labels,
  value,
  onChange,
  exclusiveCode,
}: FeedbackSurveyOptionsStepProps<TCode>) => (
  <fieldset className="grid gap-2 sm:grid-cols-2">
    <legend className="sr-only">{legend}</legend>
    {codes.map((code, index) => {
      const isChecked = value.includes(code);
      const isLastOdd = codes.length % 2 === 1 && index === codes.length - 1;

      return (
        <label
          key={code}
          className={cn(
            "border-border flex cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] p-3.5 text-sm font-medium transition-colors",
            isChecked ? "border-primary bg-primary/10" : "hover:border-primary/50",
            isLastOdd && "sm:col-span-2"
          )}
        >
          <Checkbox
            checked={isChecked}
            onCheckedChange={() => onChange(toggleSurveyOption(value, code, exclusiveCode))}
            className="size-5 rounded-md"
          />
          {labels[code]}
        </label>
      );
    })}
  </fieldset>
);
