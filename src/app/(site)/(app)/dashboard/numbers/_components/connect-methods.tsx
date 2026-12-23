"use client";

import { Check, PhoneForwarded, Server, ShoppingCart, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Badge, Button, Card } from "@/components/ui";
import type { TranslationKey } from "@/lib/i18n/types";
import { cn } from "@/lib/utils";
import { ConnectNumberDialog, type ConnectMethod } from "../../agents/_components/connect-number";

type MethodFeatureKey = TranslationKey<"numbers.connectMethods.methods">;

interface ConnectMethodsProps {
  onConnected: () => void;
}

interface MethodCard {
  method: ConnectMethod;
  icon: LucideIcon;
  features: readonly MethodFeatureKey[];
}

const METHOD_CARDS: readonly MethodCard[] = [
  {
    method: "sip",
    icon: Server,
    features: ["sip.features.compatibility", "sip.features.directions", "sip.features.requirement"],
  },
  {
    method: "forward",
    icon: PhoneForwarded,
    features: [
      "forward.features.inboundOnly",
      "forward.features.routing",
      "forward.features.anyCarrier",
    ],
  },
  {
    method: "buy",
    icon: ShoppingCart,
    features: ["buy.features.instant", "buy.features.directions", "buy.features.callerId"],
  },
];

const MethodTile = ({ card, onConnected }: { card: MethodCard; onConnected: () => void }) => {
  const t = useTranslations("numbers.connectMethods");
  const tMethods = useTranslations("numbers.connectMethods.methods");
  const Icon = card.icon;
  return (
    <Card className={cn("flex flex-col gap-4 p-6", card.method === "buy" && "ring-primary ring-2")}>
      <div className="flex items-start justify-between gap-2">
        <span className="bg-primary/10 text-primary grid size-11 place-items-center rounded-full">
          <Icon className="size-5" aria-hidden="true" />
        </span>
        {card.method === "buy" && <Badge variant="secondary">{t("recommended")}</Badge>}
      </div>
      <h3 className="font-heading text-xl">{tMethods(`${card.method}.title`)}</h3>
      <p className="text-muted-foreground text-sm">{tMethods(`${card.method}.description`)}</p>
      <ul className="flex flex-1 flex-col gap-2 text-sm">
        {card.features.map((feature) => (
          <li key={feature} className="flex items-start gap-2">
            <Check className="text-success mt-0.5 size-4 shrink-0" aria-hidden="true" />
            {tMethods(feature)}
          </li>
        ))}
      </ul>
      <ConnectNumberDialog
        initialMethod={card.method}
        onConnected={onConnected}
        trigger={<Button variant="outline">{tMethods(`${card.method}.cta`)}</Button>}
      />
    </Card>
  );
};

export const ConnectMethods = ({ onConnected }: ConnectMethodsProps) => {
  const t = useTranslations("numbers.connectMethods");

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col gap-1 px-1 pt-2">
        <h2 className="font-heading text-3xl">{t("title")}</h2>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {METHOD_CARDS.map((card) => (
          <MethodTile key={card.method} card={card} onConnected={onConnected} />
        ))}
      </div>
    </section>
  );
};
