"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { type LucideIcon, LucideShoppingCart, PhoneForwarded, Server } from "lucide-react";

import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui";

import type { ConnectMethod } from "./constants";
import { SipFlow } from "./sip-flow";
import { ForwardFlow } from "./forward-flow";
import { BuyFlow } from "./buy-flow";

interface ConnectNumberDialogProps {
  agentId?: number;
  initialMethod?: ConnectMethod;
  onConnected?: (numberId: number) => void;
  trigger: React.ReactElement;
}

interface MethodCard {
  method: ConnectMethod;
  icon: LucideIcon;
}

const METHOD_CARDS: MethodCard[] = [
  { method: "sip", icon: Server },
  { method: "forward", icon: PhoneForwarded },
  { method: "buy", icon: LucideShoppingCart },
];

export const ConnectNumberDialog = ({
  agentId,
  initialMethod,
  onConnected,
  trigger,
}: ConnectNumberDialogProps) => {
  const t = useTranslations("connectNumber.dialog");
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<ConnectMethod | null>(initialMethod ?? null);

  const reset = (): void => setMethod(initialMethod ?? null);

  const handleOpenChange = (next: boolean): void => {
    setOpen(next);
    if (!next) reset();
  };

  const handleDone = (numberId: number): void => {
    onConnected?.(numberId);
    handleOpenChange(false);
  };

  const handleCancel = (): void => handleOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={trigger} />
      <DialogContent className="sm:max-w-xl">
        {method === null && (
          <div className="space-y-4">
            <DialogTitle>{t("title")}</DialogTitle>
            <div className="space-y-2">
              {METHOD_CARDS.map((card) => (
                <button
                  key={card.method}
                  type="button"
                  onClick={() => setMethod(card.method)}
                  className="border-border hover:border-primary/50 flex w-full items-center gap-3 rounded-lg border p-4 text-left transition-colors"
                >
                  <span className="bg-primary/10 flex h-10 w-10 items-center justify-center rounded-lg">
                    <card.icon className="text-primary h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-medium">{t(`methods.${card.method}.title`)}</p>
                    <p className="text-muted-foreground text-xs">
                      {t(`methods.${card.method}.description`)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {method === "sip" && (
          <SipFlow agentId={agentId} onDone={handleDone} onCancel={handleCancel} />
        )}
        {method === "forward" && <ForwardFlow onDone={handleDone} onCancel={handleCancel} />}
        {method === "buy" && (
          <BuyFlow agentId={agentId} onDone={handleDone} onCancel={handleCancel} />
        )}
      </DialogContent>
    </Dialog>
  );
};
