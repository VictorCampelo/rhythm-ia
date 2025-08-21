import { MutableRefObject } from 'react';
import { HitEffectResult, VisualEffects } from '../utils/types';

const TEXT_LIFE_BASE = 30;
const TEXT_FADE_SPEED = 0.03;
const TEXT_MOVE_SPEED = 1;
const SHOCKWAVE_LIFE_BASE = 20;
const SHOCKWAVE_EXPANSION_RATE = 0.15;
const SHOCKWAVE_OPACITY_BASE = 0.4;
const FLASH_LIFE_BASE = 2;

const textPool: any[] = [];
const shockwavePool: any[] = [];

const getTextFromPool = () => {
  return (
    textPool.pop() || {
      text: '',
      x: 0,
      y: 0,
      color: '#FFFFFF',
      size: 16,
      opacity: 1,
      life: TEXT_LIFE_BASE,
    }
  );
};

const getShockwaveFromPool = () => {
  return (
    shockwavePool.pop() || {
      x: 0,
      y: 0,
      radius: 0,
      maxRadius: 80,
      color: '#FFFFFF',
      life: SHOCKWAVE_LIFE_BASE,
    }
  );
};

const returnTextToPool = (text: any) => {
  if (textPool.length < 50) {
    textPool.push(text);
  }
};

const returnShockwaveToPool = (shockwave: any) => {
  if (shockwavePool.length < 20) {
    shockwavePool.push(shockwave);
  }
};

export const showHitEffect = (
  hitEffect: HitEffectResult,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  isMobile: boolean,
  performanceMode: boolean,
  canvas: HTMLCanvasElement,
  t: (key: string, namespace?: string) => string
) => {
  const { texts, shockwaves } = visualEffectsRef.current;

  const text = getTextFromPool();
  text.text = t(`accuracy.${hitEffect.accuracy.toLowerCase()}`, 'gameCanvas');
  text.x = hitEffect.x;
  text.y = hitEffect.y;
  text.color = hitEffect.color;
  text.size = hitEffect.isPerfect ? 18 : 16;
  text.opacity = 1;
  text.life = TEXT_LIFE_BASE;

  texts.push(text);

  if (!performanceMode) {
    const shockwave = getShockwaveFromPool();
    shockwave.x = hitEffect.x;
    shockwave.y = hitEffect.y;
    shockwave.radius = 0;
    shockwave.maxRadius = Math.min(canvas.width, canvas.height) * 0.2;
    shockwave.color = hitEffect.color;
    shockwave.life = SHOCKWAVE_LIFE_BASE;

    shockwaves.push(shockwave);

    if (hitEffect.isPerfect) {
      visualEffectsRef.current.flash = {
        life: FLASH_LIFE_BASE,
        maxLife: FLASH_LIFE_BASE,
        opacity: 0.08,
        color: hitEffect.color,
      };
    }
  }

  nextEffectId.current++;
};

export const updateVisualEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  isMobile: boolean
) => {
  const { texts, shockwaves, flash } = visualEffectsRef.current;

  if (flash && flash.life > 0) {
    flash.life--;
    if (flash.life <= 0) {
      flash.life = 0;
    } else {
      const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
      ctx.save();
      ctx.globalAlpha = flashOpacity;
      ctx.fillStyle = flash.color;
      ctx.globalCompositeOperation = 'overlay';
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }

  let textWriteIndex = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    text.y -= TEXT_MOVE_SPEED;
    text.opacity -= TEXT_FADE_SPEED;
    text.life--;

    if (text.life > 0 && text.opacity > 0) {
      ctx.save();
      ctx.globalAlpha = text.opacity;
      const fontSize = isMobile ? 12 : 14;
      const scaledSize = Math.floor(fontSize * (text.size / 16));
      ctx.font = `bold ${scaledSize}px Arial, sans-serif`;
      ctx.fillStyle = text.color;
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(text.text, text.x | 0, text.y | 0);
      ctx.fillText(text.text, text.x | 0, text.y | 0);
      ctx.restore();

      if (textWriteIndex !== i) texts[textWriteIndex] = text;
      textWriteIndex++;
    } else {
      returnTextToPool(text);
    }
  }
  texts.length = textWriteIndex;

  let shockwaveWriteIndex = 0;
  for (let i = 0; i < shockwaves.length; i++) {
    const s = shockwaves[i];
    s.life--;
    s.radius += (s.maxRadius - s.radius) * SHOCKWAVE_EXPANSION_RATE;

    if (s.life > 0) {
      ctx.save();
      const shockOpacity =
        (s.life / SHOCKWAVE_LIFE_BASE) * SHOCKWAVE_OPACITY_BASE;
      ctx.globalAlpha = shockOpacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = Math.max(1, 2 * shockOpacity);
      ctx.shadowColor = s.color;
      ctx.shadowBlur = 4;
      ctx.beginPath();
      ctx.arc(s.x | 0, s.y | 0, s.radius | 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (shockwaveWriteIndex !== i) shockwaves[shockwaveWriteIndex] = s;
      shockwaveWriteIndex++;
    } else {
      returnShockwaveToPool(s);
    }
  }
  shockwaves.length = shockwaveWriteIndex;

  visualEffectsRef.current.particles.length = 0;
  visualEffectsRef.current.ambientParticles.length = 0;
  visualEffectsRef.current.travelingParticles.length = 0;
};
