import { Bot } from "lucide-react";

import { cn } from "@/lib/utils";

interface BotAvatarProps {
  className?: string;
}

export const BotAvatar = ({ className }: BotAvatarProps) => (
  <div
    className={cn("bg-primary flex h-8 w-8 items-center justify-center rounded-full", className)}
  >
    <Bot className="text-primary-foreground h-4 w-4" aria-hidden="true" />
  </div>
);
