import { Checkbox } from "@/components/ui";
import { cn } from "@/lib/utils";
import { toggleOption } from "@dashboard/feedback-survey";
import type { CustdevMultiStep } from "@dashboard/types";

interface FeedbackSurveyOptionsStepProps {
  step: CustdevMultiStep;
  value: string[];
  onChange: (codes: string[]) => void;
}

export const FeedbackSurveyOptionsStep = ({
  step,
  value,
  onChange,
}: FeedbackSurveyOptionsStepProps) => (
  <fieldset className="grid gap-2 sm:grid-cols-2">
    <legend className="sr-only">{step.title}</legend>
    {step.options.map((option, index) => {
      const isChecked = value.includes(option.code);
      const isLastOdd = step.options.length % 2 === 1 && index === step.options.length - 1;

      return (
        <label
          key={option.code}
          className={cn(
            "border-border flex cursor-pointer items-center gap-2.5 rounded-xl border-[1.5px] p-3.5 text-sm font-medium transition-colors",
            isChecked ? "border-primary bg-primary/10" : "hover:border-primary/50",
            isLastOdd && "sm:col-span-2"
          )}
        >
          <Checkbox
            checked={isChecked}
            onCheckedChange={() => onChange(toggleOption(value, option, step.options))}
            className="size-5 rounded-md"
          />
          {option.label}
        </label>
      );
    })}
  </fieldset>
);
