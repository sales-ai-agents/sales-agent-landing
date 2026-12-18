import Image from "next/image";

import { Button, DialogDescription, DialogTitle } from "@/components/ui";
import type { CustdevSurveyFinal } from "@dashboard/types";

const ASSISTANT_SIZE = 96;

interface FeedbackSurveySuccessProps {
  final: CustdevSurveyFinal;
  onClose: () => void;
}

export const FeedbackSurveySuccess = ({ final, onClose }: FeedbackSurveySuccessProps) => (
  <div className="flex flex-col items-center gap-2 px-5 pt-9 pb-8 text-center sm:px-7">
    <Image
      src="/image/feedback-assistant.svg"
      alt=""
      width={ASSISTANT_SIZE}
      height={ASSISTANT_SIZE}
    />
    <p className="font-heading text-sm font-semibold text-amber-700">
      <span aria-hidden="true">●</span> {final.badge}
    </p>
    <DialogTitle className="text-2xl">{final.title}</DialogTitle>
    <DialogDescription className="max-w-md text-center">{final.text}</DialogDescription>
    <Button type="button" onClick={onClose} className="mt-2 h-10.5 px-5.5">
      {final.button}
    </Button>
  </div>
);
