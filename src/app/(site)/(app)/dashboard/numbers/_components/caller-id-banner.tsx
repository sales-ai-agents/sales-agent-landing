"use client";

import { PhoneForwarded } from "lucide-react";
import { useTranslations } from "next-intl";
import { Alert, AlertDescription, Button } from "@/components/ui";
import { formatUaPhone } from "@/lib/utils";

import { ConnectNumberDialog } from "../../agents/_components/connect-number";

interface CallerIdBannerProps {
  phone: string;
  isOwn: boolean;
  used: number;
  onConnected: () => void;
}

type BannerVariant = "own" | "inboundOnly" | "notCalling";

const resolveVariant = (isOwn: boolean, used: number): BannerVariant => {
  if (isOwn) return "own";
  return used > 0 ? "inboundOnly" : "notCalling";
};

export const CallerIdBanner = ({ phone, isOwn, used, onConnected }: CallerIdBannerProps) => {
  const t = useTranslations("numbers.callerIdBanner");

  if (!phone) return null;

  const variant = resolveVariant(isOwn, used);
  const text = t(`${variant}.text`, { phone: formatUaPhone(phone) });
  const cta = variant === "own" ? null : t(`${variant}.cta`);

  return (
    <Alert variant="info" className="flex items-center gap-3">
      <PhoneForwarded aria-hidden="true" />
      <AlertDescription className="flex-1">
        <p>{text}</p>
      </AlertDescription>
      {cta && (
        <ConnectNumberDialog
          initialMethod="buy"
          onConnected={onConnected}
          trigger={
            <Button variant="secondary" size="sm">
              {cta}
            </Button>
          }
        />
      )}
    </Alert>
  );
};
