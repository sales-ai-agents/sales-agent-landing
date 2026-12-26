import { trackProps } from "@/components/landing/click-tracking";
import { StrokeIcon } from "@/components/landing/icons";
import type { CallBlock } from "@/content/blog/types";

type CallCardProps = Omit<CallBlock, "type">;

export function CallCard({ label, phone, display, text }: CallCardProps) {
  return (
    <div className="call-card">
      <span className="mono">{label}</span>
      <a
        className="call-card-number"
        href={`tel:${phone}`}
        {...trackProps("article_call_click", { location: "article_body" })}
      >
        <StrokeIcon name="phone" />
        {display}
      </a>
      <p>{text}</p>
    </div>
  );
}
