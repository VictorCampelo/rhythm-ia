import { HitEffectResult, VisualEffects } from "./types";

const PERFECT_TEXT_LIFE = 45;
const NORMAL_TEXT_LIFE = 30;
const PERFECT_SHOCKWAVE_LIFE = 25;
const NORMAL_SHOCKWAVE_LIFE = 20;
const FLASH_LIFE = 4;

export const showHitEffect = (
  result: HitEffectResult,
  visualEffectsRef: React.MutableRefObject<VisualEffects>,
  nextEffectId: React.MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  canvas: HTMLCanvasElement | null
) => {
  const { accuracy, color, x, y, isPerfect } = result;
  if (!canvas) return;

  const texts = visualEffectsRef.current.texts;
  const shockwaves = visualEffectsRef.current.shockwaves;

  texts.push({
    id: nextEffectId.current++,
    text: accuracy,
    x,
    y,
    life: isPerfect ? PERFECT_TEXT_LIFE : NORMAL_TEXT_LIFE,
    opacity: 1,
    color: isPerfect ? "#FFD700" : color,
    size: isPerfect ? 24 : 20,
  });

  if (!performanceMode) {
    const shockwaveSize = isPerfect ? (isMobile ? 110 : 160) : (isMobile ? 70 : 100);
    shockwaves.push({
      id: nextEffectId.current++,
      x,
      y,
      radius: 0,
      maxRadius: shockwaveSize,
      life: isPerfect ? PERFECT_SHOCKWAVE_LIFE : NORMAL_SHOCKWAVE_LIFE,
      color: isPerfect ? "#FFD700" : color,
    });

    if (isPerfect) {
      shockwaves.push({
        id: nextEffectId.current++,
        x,
        y,
        radius: 0,
        maxRadius: shockwaveSize * 0.5,
        life: 12,
        color: "#FFFFFF",
      });

      visualEffectsRef.current.flash = {
        life: FLASH_LIFE,
        maxLife: FLASH_LIFE,
        opacity: 0.15,
        color: "#FFD700",
      };
    }
  }
};

export const updateVisualEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffects: VisualEffects,
  isMobile: boolean
) => {
  const { texts, shockwaves, flash } = visualEffects;

  if (flash && flash.life > 0) {
    flash.life--;
    if (flash.life <= 0) {
      visualEffects.flash = null;
    } else {
      const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
      ctx.save();
      ctx.globalAlpha = flashOpacity * 0.4;
      ctx.fillStyle = flash.color;
      ctx.globalCompositeOperation = "screen";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }

  let textWriteIndex = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    text.y -= 1.2;
    text.opacity -= 0.02;
    text.life--;

    if (text.life > 0 && text.opacity > 0) {
      ctx.save();
      ctx.globalAlpha = text.opacity;
      const fontSize = isMobile ? 14 : 18;
      const scaledSize = Math.floor(fontSize * (text.size / 20));
      ctx.font = `bold ${scaledSize}px Arial, sans-serif`;
      ctx.fillStyle = text.color;
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 1.5;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText(text.text, text.x | 0, text.y | 0);
      ctx.fillText(text.text, text.x | 0, text.y | 0);
      ctx.restore();

      if (textWriteIndex !== i) texts[textWriteIndex] = text;
      textWriteIndex++;
    }
  }
  texts.length = textWriteIndex;

  let shockwaveWriteIndex = 0;
  for (let i = 0; i < shockwaves.length; i++) {
    const s = shockwaves[i];
    s.life--;
    s.radius += (s.maxRadius - s.radius) * 0.18;

    if (s.life > 0) {
      ctx.save();
      const shockOpacity = (s.life / 25) * 0.7;
      ctx.globalAlpha = shockOpacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(1, 3 * shockOpacity);
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 6;
      ctx.beginPath();
      ctx.arc(s.x | 0, s.y | 0, s.radius | 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (shockwaveWriteIndex !== i) shockwaves[shockwaveWriteIndex] = s;
      shockwaveWriteIndex++;
    }
  }
  shockwaves.length = shockwaveWriteIndex;

  visualEffects.particles.length = 0;
  visualEffects.ambientParticles.length = 0;
  visualEffects.travelingParticles.length = 0;
};
