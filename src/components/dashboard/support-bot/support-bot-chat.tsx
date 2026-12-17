"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui";
import { AssistantContent } from "./assistant-content";
import { BotAvatar } from "./bot-avatar";

interface SupportBotChatProps {
  onClose: () => void;
}

export const SupportBotChat = ({ onClose }: SupportBotChatProps) => (
  <div className="bg-background fixed right-3 bottom-24 left-3 z-50 flex h-130 flex-col overflow-hidden rounded-2xl border shadow-2xl sm:right-6 sm:left-auto sm:w-95">
    <header className="flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-2">
        <BotAvatar />
        <div>
          <p className="text-sm font-medium">AI Дмитро</p>
          <p className="text-muted-foreground text-xs">Онлайн</p>
        </div>
      </div>
      <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onClose}>
        <X className="h-4 w-4" aria-hidden="true" />
        <span className="sr-only">Закрити чат</span>
      </Button>
    </header>
    <AssistantContent onClose={onClose} />
  </div>
);
