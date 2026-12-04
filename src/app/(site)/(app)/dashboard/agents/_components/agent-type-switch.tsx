import Link from "next/link";
import { MessageCircle, Mic, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { getAgentsHref, type AgentType } from "../_lib/agent-type";

interface AgentTypeSwitchProps {
  active: AgentType;
  voiceCount?: number;
  textCount?: number;
}

interface TypeOption {
  type: AgentType;
  title: string;
  description: string;
  icon: LucideIcon;
}

const TYPE_OPTIONS: TypeOption[] = [
  {
    type: "voice",
    title: "Голосові агенти",
    description: "Дзвонять і приймають дзвінки",
    icon: Mic,
  },
  {
    type: "text",
    title: "Текстові агенти",
    description: "Відповідають у Telegram",
    icon: MessageCircle,
  },
];

export const AgentTypeSwitch = ({ active, voiceCount, textCount }: AgentTypeSwitchProps) => {
  const counts: Record<AgentType, number | undefined> = { voice: voiceCount, text: textCount };

  return (
    <nav aria-label="Тип агентів" className="grid gap-4 md:grid-cols-2">
      {TYPE_OPTIONS.map(({ type, title, description, icon: Icon }) => {
        const isActive = type === active;
        return (
          <Link
            key={type}
            href={getAgentsHref(type)}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "bg-card flex items-center gap-3 rounded-2xl border p-4 transition-colors",
              isActive ? "border-primary ring-primary/20 ring-4" : "hover:border-primary/40"
            )}
          >
            <span className="bg-primary/10 text-primary grid size-11 shrink-0 place-items-center rounded-xl">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <b className="font-heading text-lg">{title}</b>
              <span className="text-muted-foreground truncate text-sm">{description}</span>
            </span>
            {counts[type] !== undefined && (
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full text-sm font-medium",
                  isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}
              >
                {counts[type]}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};
