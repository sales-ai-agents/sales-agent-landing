import { X } from "lucide-react";

import { Button } from "@/components/ui";
import { cn } from "@/lib/utils";

interface FeedbackBannerCloseProps {
  onClick: () => void;
  tone: "inverse" | "surface";
}

export const FeedbackBannerClose = ({ onClick, tone }: FeedbackBannerCloseProps) => (
  <Button
    type="button"
    variant="ghost"
    size="icon-xs"
    aria-label="Закрити"
    onClick={onClick}
    className={cn(
      "absolute top-2.5 right-2.5",
      tone === "inverse" &&
        "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25",
      tone === "surface" && "bg-muted text-foreground"
    )}
  >
    <X className="size-3.5" aria-hidden="true" />
  </Button>
);
