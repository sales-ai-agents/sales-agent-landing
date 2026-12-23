import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import {
  LOGO_ARC_PATH,
  LOGO_ARC_WIDTH,
  LOGO_BAR_WIDTH,
  LOGO_BARS,
  LOGO_DOT,
  LOGO_TILE,
  LOGO_VIEW_BOX,
} from "./logo-geometry";

const BAR_DELAY_SECONDS = 0.35;

interface LogoMarkProps extends ComponentProps<"svg"> {
  tile?: boolean;
  snakeHome?: boolean;
}

/** Size it with a `size-*` class: `Button` forces any other svg inside it to 16px. */
export const LogoMark = ({
  tile = true,
  snakeHome = false,
  className,
  ...props
}: LogoMarkProps) => (
  <svg
    viewBox={`0 0 ${LOGO_VIEW_BOX.width} ${LOGO_VIEW_BOX.height}`}
    aria-hidden="true"
    data-snake-home={snakeHome || undefined}
    className={cn("text-primary-foreground block h-auto shrink-0 overflow-visible", className)}
    {...props}
  >
    {tile && (
      <rect
        width={LOGO_TILE.width}
        height={LOGO_TILE.height}
        rx={LOGO_TILE.radius}
        className="fill-primary"
      />
    )}
    <path
      data-snake-part="arc"
      d={LOGO_ARC_PATH}
      stroke="currentColor"
      strokeWidth={LOGO_ARC_WIDTH}
      strokeLinecap="round"
      fill="none"
    />
    {LOGO_BARS.map(([x, top, bottom], index) => (
      <line
        key={x}
        x1={x}
        x2={x}
        y1={top}
        y2={bottom}
        stroke="currentColor"
        strokeWidth={LOGO_BAR_WIDTH}
        strokeLinecap="round"
        className="animate-logo-bar origin-center [transform-box:fill-box] motion-reduce:animate-none"
        style={{ animationDelay: `${index * -BAR_DELAY_SECONDS}s` }}
      />
    ))}
    <circle
      data-snake-part="dot"
      cx={LOGO_DOT.cx}
      cy={LOGO_DOT.cy}
      r={LOGO_DOT.r}
      fill="currentColor"
    />
  </svg>
);
