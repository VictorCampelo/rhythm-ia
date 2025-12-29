import { MutableRefObject } from 'react';
import { 
  VisualEffects, 
  FlyingScore, 
  HitEffectResult 
} from '../types';

// ============================================
// Flying Score Effect - Score numbers fly up
// ============================================

const FLYING_SCORE_LIFE = 60;
const FLYING_SCORE_SPEED = 2;

export const createFlyingScore = (
  x: number,
  y: number,
  score: number,
  isPerfect: boolean,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>
) => {
  const flyingScore: FlyingScore = {
    id: nextEffectId.current++,
    score,
    x,
    y,
    targetY: y - 100,
    life: FLYING_SCORE_LIFE,
    maxLife: FLYING_SCORE_LIFE,
    color: isPerfect ? '#FFD700' : '#FFFFFF',
    scale: isPerfect ? 1.5 : 1,
    isPerfect,
  };
  
  visualEffectsRef.current.flyingScores.push(flyingScore);
};

export const updateFlyingScores = (
  ctx: CanvasRenderingContext2D,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  isMobile: boolean
) => {
  const { flyingScores } = visualEffectsRef.current;
  
  let writeIndex = 0;
  for (let i = 0; i < flyingScores.length; i++) {
    const score = flyingScores[i];
    score.life--;
    score.y -= FLYING_SCORE_SPEED;
    
    if (score.life > 0) {
      const progress = 1 - score.life / score.maxLife;
      const opacity = 1 - progress;
      const scale = score.scale * (1 + progress * 0.3);
      
      ctx.save();
      ctx.globalAlpha = opacity;
      
      const fontSize = (isMobile ? 18 : 24) * scale;
      ctx.font = `bold ${fontSize}px system-ui, -apple-system, Arial`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      // Glow effect for perfect scores
      if (score.isPerfect) {
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 15;
      }
      
      // Score text with outline
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 3;
      ctx.strokeText(`+${score.score}`, score.x, score.y);
      ctx.fillStyle = score.color;
      ctx.fillText(`+${score.score}`, score.x, score.y);
      
      ctx.restore();
      
      if (writeIndex !== i) flyingScores[writeIndex] = score;
      writeIndex++;
    }
  }
  flyingScores.length = writeIndex;
};

// ============================================
// Main Effect Handler - Call this on hit
// ============================================

export const triggerHitEffects = (
  hitEffect: HitEffectResult,
  _combo: number,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  performanceMode: boolean
) => {
  if (performanceMode) return;
  
  const { x, y, isPerfect, score } = hitEffect;
  
  // Flying score (always) - Only numbers
  if (score && score > 0) {
    createFlyingScore(x, y, score, isPerfect, visualEffectsRef, nextEffectId);
  }
};

// ============================================
// Update all fun effects - call in game loop
// ============================================

export const updateFunEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  isMobile: boolean,
  performanceMode: boolean
) => {
  if (performanceMode) return;
  
  // Update flying scores (numbers only)
  updateFlyingScores(ctx, visualEffectsRef, isMobile);
};
