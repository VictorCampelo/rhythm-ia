import { ClickablePoint } from '../../../../../lib/types/game-canvas-types';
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

// Cache for expensive calculations that don't change often
let cachedResponsiveScale = 0;
let cachedCanvasWidth = 0;
let cachedIsMobile = false;
let cachedDpr = 1;

// Re-exports for backward compatibility and shared usage
export { cleanupCaches as cleanupDrawCaches } from './cache';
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
  // Responsive State (with caching)
  if (
    cachedCanvasWidth !== ctx.canvas.width ||
    cachedIsMobile !== isMobile ||
    cachedDpr !== getCachedDpr()
  ) {
    cachedCanvasWidth = ctx.canvas.width;
    cachedIsMobile = isMobile;
    cachedDpr = getCachedDpr();
    cachedResponsiveScale = calculateResponsiveScale(
      ctx.canvas.width,
      isMobile
    );
  }
  const responsiveScale = cachedResponsiveScale;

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

  const isVeryLowOpacity = state.opacity < 0.05; // Much more aggressive for skipping
  const hasHitAnimation = state.hitAnimationProgress >= 0; // Notes being hit should show effects

  ctx.save();

  if (!isVeryLowOpacity || hasHitAnimation) {
    drawApproach(ctx, state, { appearTime });
  }

  drawBody(ctx, state);
  drawBorder(ctx, state);

  if (!isVeryLowOpacity || hasHitAnimation) {
    drawHitFX(ctx, state);
    const mods = getActiveModifications(state);
    for (const mod of mods) {
      mod.draw(ctx, state);
    }
  }

  drawText(ctx, state);

  ctx.restore();
}
