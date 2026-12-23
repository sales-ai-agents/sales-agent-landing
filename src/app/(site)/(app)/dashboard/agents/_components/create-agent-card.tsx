import Link from "next/link";
import { Plus } from "lucide-react";

interface CreateAgentCardProps {
  href: string;
  title: string;
  description: string;
  "data-tour"?: string;
}

export const CreateAgentCard = ({ href, title, description, ...props }: CreateAgentCardProps) => (
  <Link
    className="border-border bg-card/50 hover:border-primary/50 hover:bg-primary/5 flex min-h-64 flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed p-6 text-center transition-colors"
    href={href}
    {...props}
  >
    <span className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full">
      <Plus className="size-5" aria-hidden="true" />
    </span>
    <b className="font-heading text-xl">{title}</b>
    <span className="text-muted-foreground max-w-xs text-sm">{description}</span>
  </Link>
);
