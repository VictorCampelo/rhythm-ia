import { HitEffectResult, VisualEffects } from "./types";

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

  // Text feedback
  texts.push({
    id: nextEffectId.current++,
    text: accuracy,
    x,
    y,
    life: performanceMode ? 45 : 60,
    opacity: 1,
    color: isPerfect ? "#FFD700" : color,
    size: isPerfect ? 24 : 20,
  });

  // Enhanced shockwave for better feedback
  const shockwaveSize = isPerfect ? (isMobile ? 110 : 160) : (isMobile ? 80 : 120);
  shockwaves.push({
    id: nextEffectId.current++,
    x,
    y,
    radius: 0,
    maxRadius: shockwaveSize,
    life: isPerfect ? 35 : 30,
    color: isPerfect ? "#FFD700" : color,
  });

  // Perfect hit gets an additional inner shockwave
  if (isPerfect) {
    shockwaves.push({
      id: nextEffectId.current++,
      x,
      y,
      radius: 0,
      maxRadius: shockwaveSize * 0.5,
      life: 15,
      color: "#FFFFFF",
    });

    // Flash effect for perfect hits
    visualEffectsRef.current.flash = {
      life: 6,
      maxLife: 6,
      opacity: 0.2,
      color: "#FFD700",
    };
  }
};

export const updateVisualEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffects: VisualEffects,
  isMobile: boolean
) => {
  const { texts, shockwaves, flash } = visualEffects;

  // Flash effect
  if (flash) {
    flash.life--;
    if (flash.life <= 0) {
      visualEffects.flash = null;
    } else {
      const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
      ctx.save();
      ctx.globalAlpha = flashOpacity * 0.5;
      ctx.fillStyle = flash.color;
      ctx.globalCompositeOperation = "screen";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }

  // Text feedback
  let textWriteIndex = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    text.y -= 1.5;
    text.opacity -= 0.015;
    text.life--;
    if (text.life > 0) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, text.opacity);
      const fontSize = isMobile ? 16 : 20;
      const scaledSize = Math.floor(fontSize * (text.size / 20));
      ctx.font = `bold ${scaledSize}px Arial, sans-serif`;
      ctx.fillStyle = text.color;
      ctx.strokeStyle = "#000000";
      ctx.lineWidth = 2;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillText(text.text, text.x, text.y);
      ctx.restore();
      if (textWriteIndex !== i) texts[textWriteIndex] = text;
      textWriteIndex++;
    }
  }
  texts.length = textWriteIndex;

  // Optimized shockwaves
  let shockwaveWriteIndex = 0;
  for (let i = 0; i < shockwaves.length; i++) {
    const s = shockwaves[i];
    s.life--;
    s.radius += (s.maxRadius - s.radius) * 0.15;
    if (s.life > 0) {
      ctx.save();
      const shockOpacity = (s.life / 30) * 0.8;
      ctx.globalAlpha = shockOpacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(1, 4 * shockOpacity);
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (shockwaveWriteIndex !== i) shockwaves[shockwaveWriteIndex] = s;
      shockwaveWriteIndex++;
    }
  }
  shockwaves.length = shockwaveWriteIndex;

  // Clean up unused arrays to prevent memory leaks
  visualEffects.particles.length = 0;
  visualEffects.ambientParticles.length = 0;
  visualEffects.travelingParticles.length = 0;
};
