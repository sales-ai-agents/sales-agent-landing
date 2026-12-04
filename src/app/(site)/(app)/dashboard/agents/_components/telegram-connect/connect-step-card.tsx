import type { ReactNode } from "react";
import { Check } from "lucide-react";

import { cn } from "@/lib/utils";

type ConnectStepState = "active" | "done" | "idle";

interface ConnectStepCardProps {
  index: number;
  title: string;
  state: ConnectStepState;
  children?: ReactNode;
}

export const ConnectStepCard = ({ index, title, state, children }: ConnectStepCardProps) => (
  <li
    aria-current={state === "active" ? "step" : undefined}
    className={cn(
      "flex gap-3 rounded-2xl border p-4 transition-colors",
      state === "active" && "border-primary bg-card ring-primary/10 ring-4",
      state === "done" && "border-border bg-card",
      state === "idle" && "bg-muted/50 border-transparent"
    )}
  >
    <span
      aria-hidden="true"
      className={cn(
        "grid size-7 shrink-0 place-items-center rounded-full text-xs font-medium",
        state === "idle" ? "bg-card text-muted-foreground" : "bg-primary text-primary-foreground"
      )}
    >
      {state === "done" ? <Check className="size-4" /> : index}
    </span>
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <b className={cn("text-sm", state === "idle" && "text-muted-foreground")}>{title}</b>
      <div className="text-muted-foreground flex flex-col gap-3 text-xs">{children}</div>
    </div>
  </li>
);
