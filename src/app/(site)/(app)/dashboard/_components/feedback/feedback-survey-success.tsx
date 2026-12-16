import Image from "next/image";

import { Button, DialogDescription, DialogTitle } from "@/components/ui";
import { FEEDBACK_BONUS_MINUTES } from "@dashboard/feedback-survey";

const ASSISTANT_SIZE = 96;

interface FeedbackSurveySuccessProps {
  onClose: () => void;
}

export const FeedbackSurveySuccess = ({ onClose }: FeedbackSurveySuccessProps) => (
  <div className="flex flex-col items-center gap-2 px-5 pt-9 pb-8 text-center sm:px-7">
    <Image
      src="/image/feedback-assistant.svg"
      alt=""
      width={ASSISTANT_SIZE}
      height={ASSISTANT_SIZE}
    />
    <p className="font-heading text-sm font-semibold text-amber-700">
      <span aria-hidden="true">●</span> Відгук на перевірці
    </p>
    <DialogTitle className="text-2xl">Дякуємо за відгук!</DialogTitle>
    <DialogDescription className="max-w-md text-center">
      Ми уважно прочитаємо ваші відповіді й нарахуємо {FEEDBACK_BONUS_MINUTES} хвилин протягом 1
      робочого дня. Хвилини нараховуємо за змістовні відповіді. Щойно вони будуть на тарифі,
      напишемо вам на пошту
    </DialogDescription>
    <Button type="button" onClick={onClose} className="mt-2 h-10.5 px-5.5">
      Зрозуміло
    </Button>
  </div>
);
