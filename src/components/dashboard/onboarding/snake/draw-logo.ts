import { LOGO_BAR_WIDTH, LOGO_BARS, LOGO_TILE } from "../logo-geometry";
import { SNAKE_COLORS } from "./palette";

export interface StageLogo {
  x: number;
  y: number;
  /** Screen pixels per logo unit. */
  scale: number;
  size: number;
  arcLength: number;
}

/**
 * Only the tile and the voice bars: the arc and the dot of the mark are the snake itself.
 * `fade` goes from 0 to 1 while the tail leaves the tile.
 */
export function drawLogoTile(
  ctx: CanvasRenderingContext2D,
  logo: StageLogo,
  fade: number,
  now: number
): void {
  const shrink = logo.scale * (1 - fade * 0.18);
  ctx.save();
  ctx.globalAlpha = 1 - fade;
  ctx.translate(logo.x + logo.size / 2, logo.y + logo.size / 2);
  ctx.scale(shrink, shrink);
  ctx.translate(-LOGO_TILE.width / 2, -LOGO_TILE.height / 2);
  ctx.shadowColor = SNAKE_COLORS.tileShadow;
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 10;
  ctx.fillStyle = SNAKE_COLORS.brand;
  ctx.beginPath();
  ctx.roundRect(0, 0, LOGO_TILE.width, LOGO_TILE.height, LOGO_TILE.radius);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = SNAKE_COLORS.outline;
  ctx.lineCap = "round";
  ctx.lineWidth = LOGO_BAR_WIDTH;
  const seconds = now / 1000;
  LOGO_BARS.forEach(([x, top, bottom], i) => {
    const middle = (top + bottom) / 2;
    const half = ((bottom - top) / 2) * (1 + 0.22 * Math.sin(seconds * 15 + i * 1.6));
    ctx.beginPath();
    ctx.moveTo(x, middle - half);
    ctx.lineTo(x, middle + half);
    ctx.stroke();
  });
  ctx.restore();
}
