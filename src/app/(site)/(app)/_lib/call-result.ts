import {
  Ban,
  CalendarDays,
  CircleX,
  FileText,
  Phone,
  PhoneMissed,
  TriangleAlert,
  Wallet,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

import type { CallResultType } from "@dashboard/types";

export type CallResultLabelKey =
  | "booking"
  | "payment"
  | "callback"
  | "request"
  | "refusal"
  | "doNotCall"
  | "needsAttention"
  | "notReached";

export interface CallResultVisual {
  labelKey: CallResultLabelKey;
  icon: LucideIcon;
  className: string;
}

export const CALL_RESULT_VISUALS: Record<CallResultType, CallResultVisual> = {
  booking: { labelKey: "booking", icon: CalendarDays, className: "bg-primary/10 text-primary" },
  payment: { labelKey: "payment", icon: Wallet, className: "bg-success/15 text-success" },
  callback: { labelKey: "callback", icon: Phone, className: "bg-warning/15 text-warning" },
  request: { labelKey: "request", icon: FileText, className: "bg-success/15 text-success" },
  refusal: { labelKey: "refusal", icon: CircleX, className: "bg-muted text-muted-foreground" },
  do_not_call: {
    labelKey: "doNotCall",
    icon: Ban,
    className: "bg-muted text-muted-foreground",
  },
  needs_attention: {
    labelKey: "needsAttention",
    icon: TriangleAlert,
    className: "bg-warning/15 text-warning",
  },
  not_reached: {
    labelKey: "notReached",
    icon: PhoneMissed,
    className: "bg-muted text-muted-foreground",
  },
};
