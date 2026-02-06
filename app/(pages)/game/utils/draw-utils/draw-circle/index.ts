import { ClickablePoint } from '../../../../../lib/types/game-canvas-types';
import { cleanupCaches } from './cache';
import { drawApproach } from './primitives/draw-approach';
import { drawBody } from './primitives/draw-body';
import { drawBorder } from './primitives/draw-border';
import { drawHitFX } from './primitives/draw-hit-fx';
import { drawText } from './primitives/draw-text';
import {
  getResponsiveScale as calculateResponsiveScale,
  getCachedDpr,
} from './responsive-scale';
import { calculateDrawState } from './state-engine';
import { getActiveModifications } from './ui-modifications/registry';

// Re-exports for backward compatibility and shared usage
export { DESKTOP_BASE_RADIUS, MOBILE_BASE_RADIUS } from './constants';
export { getCachedDpr, getResponsiveScale } from './responsive-scale';
export { getBaseRadiusForPoint } from './state-engine';

/**
 * Main orchestrated drawing function for circular notes.
 * This function decomposes the complex drawing process into:
 * 1. Cache cleanup
 * 2. State calculation (Animation/Physics)
 * 3. Primitive rendering (Layered approach)
 * 4. UI Modifications (Plugin logic)
 */
export function drawCircle(
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
  isMobile: boolean,
  performanceMode: boolean,
  theme: any,
  shapeTheme?: any,
  isEditing?: boolean,
  isSpecialModeActive?: boolean
) {
  // 1. Infrastructure
  cleanupCaches();

  // 2. Responsive State
  const responsiveScale = calculateResponsiveScale(ctx.canvas.width, isMobile);

  // 3. State Calculation (Pure Logic)
  const drawParams = {
    currentTime,
    appearTime,
    hitWindow,
    nextGroupId,
    isMobile,
    performanceMode,
    theme,
    shapeTheme,
    isEditing,
    isSpecialModeActive,
  };

  const dpr = getCachedDpr();
  const state = calculateDrawState(
    point,
    drawParams,
    ctx.canvas.width / dpr,
    ctx.canvas.height / dpr,
    responsiveScale
  );

  if (!state) return;

  // 4. Layered Rendering Orchestration
  ctx.save();

  // A. Background/Approach elements
  drawApproach(ctx, state, { appearTime });

  // B. Core Shape elements
  drawBody(ctx, state);
  drawHitFX(ctx, state);
  drawBorder(ctx, state);

  // C. UI Modifications (Plugins like Taiko Face)
  const mods = getActiveModifications(state);
  for (const mod of mods) {
    mod.draw(ctx, state);
  }

  // D. Overlay elements (Text)
  drawText(ctx, state);

  ctx.restore();
}
