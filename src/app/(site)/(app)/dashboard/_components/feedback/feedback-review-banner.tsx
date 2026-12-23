import { Clock } from "lucide-react";
import { useTranslations } from "next-intl";

import { FeedbackBannerClose } from "./feedback-banner-close";

const TITLE_ID = "feedback-review-title";

interface FeedbackReviewBannerProps {
  bonusMinutes: number;
  reviewDays: number;
  onClose: () => void;
}

export const FeedbackReviewBanner = ({
  bonusMinutes,
  reviewDays,
  onClose,
}: FeedbackReviewBannerProps) => {
  const t = useTranslations("feedback.review");

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="bg-card text-card-foreground relative flex flex-col gap-3.5 rounded-3xl py-4.5 pr-5.5 pl-4.5 lg:flex-row lg:items-center lg:gap-5"
    >
      <div className="bg-warning/10 text-warning grid size-19 shrink-0 place-items-center rounded-[22px]">
        <Clock className="size-7.5" aria-hidden="true" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 pr-7">
        <h2 id={TITLE_ID} className="font-heading text-[22px] leading-tight">
          {t("title")}
        </h2>
        <p className="text-muted-foreground text-sm">
          {t("description", { minutes: bonusMinutes, days: reviewDays })}
        </p>
      </div>
      <FeedbackBannerClose tone="surface" onClick={onClose} />
    </section>
  );
};
