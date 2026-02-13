import { getCachedPath } from '../cache';
import { DrawState } from '../types';

// Enhance color saturation for more vibrant notes
const enhanceColor = (color: string): string => {
  // Simple saturation boost - make colors more vivid
  if (color.startsWith('#')) {
    // Convert hex to more saturated version
    const r = parseInt(color.slice(1, 3), 16);
    const g = parseInt(color.slice(3, 5), 16);
    const b = parseInt(color.slice(5, 7), 16);

    // Boost saturation by moving colors toward their primary component
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const diff = max - min;

    if (diff === 0) return color; // Grayscale

    const saturationBoost = 1.3; // 30% more saturation
    const newR = Math.min(
      255,
      Math.round(r + (r - (r + g + b) / 3) * (saturationBoost - 1))
    );
    const newG = Math.min(
      255,
      Math.round(g + (g - (r + g + b) / 3) * (saturationBoost - 1))
    );
    const newB = Math.min(
      255,
      Math.round(b + (b - (r + g + b) / 3) * (saturationBoost - 1))
    );

    return `rgb(${newR}, ${newG}, ${newB})`;
  }
  return color;
};

export function drawBody(
  ctx: CanvasRenderingContext2D,
  state: DrawState
): void {
  const { x, y, hitRadius, shapeType, adjustedColor, opacity } = state;

  ctx.save();
  ctx.translate(x, y);

  const path = getCachedPath(shapeType, hitRadius);
  const vibrantColor = enhanceColor(adjustedColor);

  // Main vibrant body
  ctx.globalAlpha = opacity;
  ctx.fillStyle = vibrantColor;
  ctx.fill(path);

  // Beautiful inner highlight for depth and sparkle
  ctx.globalAlpha = opacity * 0.4;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  const highlightRadius = hitRadius * 0.6;
  if (shapeType === 'circle') {
    ctx.arc(0, 0, highlightRadius, 0, Math.PI * 2);
  } else if (shapeType === 'hexagon') {
    ctx.fill(getCachedPath(shapeType, highlightRadius));
  } else {
    ctx.arc(0, 0, highlightRadius, 0, Math.PI * 2);
  }
  ctx.fill();

  // Subtle sparkle effect in the center
  ctx.globalAlpha = opacity * 0.2;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, hitRadius * 0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
