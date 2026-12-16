import { cn } from "@/lib/utils";

interface FeedbackSurveyProgressProps {
  current: number;
  total: number;
}

export const FeedbackSurveyProgress = ({ current, total }: FeedbackSurveyProgressProps) => (
  <div aria-hidden="true" className="flex gap-1.5 pt-2 pr-11 pb-4.5">
    {Array.from({ length: total }, (_, index) => (
      <span
        key={index}
        className={cn(
          "h-1.25 min-w-px flex-1 rounded-full transition-colors",
          index <= current ? "bg-primary" : "bg-border"
        )}
      />
    ))}
  </div>
);
