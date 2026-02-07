import { MutableRefObject } from 'react';
import { HitEffectResult, VisualEffects } from '../types';

const TEXT_LIFE_BASE = 25;
const TEXT_FADE_SPEED = 0.04;
const TEXT_MOVE_SPEED = 1.2;
const SHOCKWAVE_LIFE_BASE = 15;
const SHOCKWAVE_EXPANSION_RATE = 0.12;
const SHOCKWAVE_OPACITY_BASE = 0.3;
const FLASH_LIFE_BASE = 15;
const MAX_SHOCKWAVES = 5;
const MAX_PARTICLES = 20;

// Simplified object pools for better performance
class ObjectPool<T> {
  private objects: T[] = [];
  private maxPoolSize: number;

  constructor(maxSize: number) {
    this.maxPoolSize = maxSize;
  }

  get(createFn: () => T): T {
    if (this.objects.length > 0) {
      return this.objects.pop()!;
    }
    return createFn();
  }

  release(obj: T, resetFn: (obj: T) => void): void {
    if (this.objects.length < this.maxPoolSize) {
      resetFn(obj);
      this.objects.push(obj);
    }
  }

  clear(): void {
    this.objects = [];
  }

  size(): number {
    return this.objects.length;
  }
}

// Reduced pool sizes for better memory management
const textPool = new ObjectPool<TextEffect>(30);
const shockwavePool = new ObjectPool<ShockwaveEffect>(15);
const particlePool = new ObjectPool<ParticleEffect>(60);
// Disabled pools for performance optimization
// const ambientParticlePool = new ObjectPool<AmbientParticleEffect>(25);
// const travelingParticlePool = new ObjectPool<TravelingParticleEffect>(25);

interface TextEffect {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  size: number;
  opacity: number;
  life: number;
}

interface ShockwaveEffect {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
}

interface ParticleEffect {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
}

// Disabled interfaces for performance optimization
// interface AmbientParticleEffect {
//   x: number;
//   y: number;
//   vx: number;
//   vy: number;
//   life: number;
//   maxLife: number;
//   color: string;
//   size: number;
//   amplitude: number;
//   frequency: number;
//   angle: number;
// }

// interface TravelingParticleEffect {
//   x: number;
//   y: number;
//   targetX: number;
//   targetY: number;
//   vx: number;
//   vy: number;
//   life: number;
//   maxLife: number;
//   color: string;
//   size: number;
// }

const getShockwaveFromPool = (): ShockwaveEffect => {
  return shockwavePool.get(() => ({
    id: 0,
    x: 0,
    y: 0,
    radius: 0,
    maxRadius: 80,
    color: '#FFFFFF',
    life: SHOCKWAVE_LIFE_BASE,
  }));
};

const getParticleFromPool = (): ParticleEffect => {
  return particlePool.get(() => ({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    life: 30,
    maxLife: 30,
    color: '#FFFFFF',
    size: 2,
  }));
};

// Removed unused pool functions to reduce complexity
// const getAmbientParticleFromPool = (): AmbientParticleEffect => {

// Removed unused pool functions to reduce complexity

const returnTextToPool = (text: TextEffect) => {
  textPool.release(text, t => {
    t.id = 0;
    t.text = '';
    t.x = 0;
    t.y = 0;
    t.color = '#FFFFFF';
    t.size = 16;
    t.opacity = 1;
    t.life = TEXT_LIFE_BASE;
  });
};

const returnShockwaveToPool = (shockwave: ShockwaveEffect) => {
  shockwavePool.release(shockwave, s => {
    s.x = 0;
    s.y = 0;
    s.radius = 0;
    s.maxRadius = 80;
    s.color = '#FFFFFF';
    s.life = SHOCKWAVE_LIFE_BASE;
  });
};

const returnParticleToPool = (particle: ParticleEffect) => {
  particlePool.release(particle, p => {
    p.x = 0;
    p.y = 0;
    p.vx = 0;
    p.vy = 0;
    p.life = 30;
    p.maxLife = 30;
    p.color = '#FFFFFF';
    p.size = 2;
  });
};

// Removed unused pool functions to reduce complexity
// const returnAmbientParticleToPool = (ambientParticle: AmbientParticleEffect) => {
//   ambientParticlePool.release(ambientParticle, (ap) => {
//     ap.x = 0;
//     ap.y = 0;
//     ap.vx = 0;
//     ap.vy = 0;
//     ap.life = 100;
//     ap.maxLife = 100;
//     ap.color = '#FFFFFF';
//     ap.size = 1;
//     ap.amplitude = 0;
//     ap.frequency = 0;
//     ap.angle = 0;
//   });
// };

// const returnTravelingParticleToPool = (travelingParticle: TravelingParticleEffect) => {
//   travelingParticlePool.release(travelingParticle, (tp) => {
//     tp.x = 0;
//     tp.y = 0;
//     tp.targetX = 0;
//     tp.targetY = 0;
//     tp.vx = 0;
//     tp.vy = 0;
//     tp.life = 60;
//     tp.maxLife = 60;
//     tp.color = '#FFFFFF';
//     tp.size = 2;
//   });
// };

export const showHitEffect = (
  hitEffect: HitEffectResult,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  nextEffectId: MutableRefObject<number>,
  _isMobile: boolean,
  performanceMode: boolean,
  canvas: HTMLCanvasElement
) => {
  const { shockwaves, particles } = visualEffectsRef.current;

  // Removed text feedback labels as requested by user
  /*
  const text = getTextFromPool();
  text.id = nextEffectId.current;
  text.text = t(`accuracy.${hitEffect.accuracy.toLowerCase()}`, 'gameCanvas');
  text.x = hitEffect.x;
  text.y = hitEffect.y;
  text.color = hitEffect.color;
  text.size = hitEffect.isPerfect ? 18 : 16;
  text.opacity = 1;
  text.life = TEXT_LIFE_BASE;

  texts.push(text);
  */

  if (!performanceMode) {
    // Smaller, lighter shockwave effect
    const shockwave = getShockwaveFromPool();
    shockwave.id = nextEffectId.current;
    shockwave.x = hitEffect.x;
    shockwave.y = hitEffect.y;
    shockwave.radius = 0;
    shockwave.maxRadius =
      Math.min(canvas.width, canvas.height) *
      (hitEffect.isPerfect ? 0.08 : 0.05); // Reduced size
    shockwave.color = hitEffect.color;
    shockwave.life = SHOCKWAVE_LIFE_BASE * 0.7; // Shorter life

    if (shockwaves.length >= MAX_SHOCKWAVES) {
      returnShockwaveToPool(shockwaves.shift()!);
    }
    shockwaves.push(shockwave);

    // Fewer, smaller particles
    const particleCount = hitEffect.isPerfect ? 2 : 1; // Reduced count
    for (let i = 0; i < particleCount; i++) {
      const particle = getParticleFromPool();
      particle.x = hitEffect.x;
      particle.y = hitEffect.y;
      const angle =
        (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.2;
      const speed = 1.5 + Math.random() * 1.5; // Slower speed
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed;
      particle.life = 18; // Shorter life
      particle.maxLife = 18;
      particle.color = hitEffect.color;
      particle.size = 1.2 + Math.random() * 0.6; // Smaller size

      if (particles.length >= MAX_PARTICLES) {
        returnParticleToPool(particles.shift()!);
      }
      particles.push(particle);
    }

    // Lighter flash for perfect hits
    if (hitEffect.isPerfect) {
      visualEffectsRef.current.flash = {
        life: FLASH_LIFE_BASE * 0.6, // Shorter flash
        maxLife: FLASH_LIFE_BASE * 0.6,
        opacity: 0.04, // Less intense
        color: hitEffect.color,
      };
    }
  }

  nextEffectId.current++;
};

// Cache DPI for performance
let cachedDpr = 1;
if (typeof globalThis.window !== 'undefined') {
  cachedDpr = Math.min(globalThis.window.devicePixelRatio || 1, 2);
}

export const updateVisualEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffectsRef: MutableRefObject<VisualEffects>,
  _isMobile: boolean
) => {
  const { texts, shockwaves, particles, flash } = visualEffectsRef.current;

  // Calculate display dimensions for DPI-aware rendering
  const displayWidth = ctx.canvas.width / cachedDpr;
  const displayHeight = ctx.canvas.height / cachedDpr;

  if (flash && flash.life > 0) {
    flash.life--;
    if (flash.life <= 0) {
      flash.life = 0;
    } else {
      const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
      ctx.save();
      ctx.globalAlpha = flashOpacity;
      ctx.fillStyle = flash.color;
      ctx.globalCompositeOperation = 'source-over';
      ctx.fillRect(0, 0, displayWidth, displayHeight);
      ctx.restore();
    }
  }

  // Update and render texts
  let textWriteIndex = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    text.y -= TEXT_MOVE_SPEED;
    text.opacity -= TEXT_FADE_SPEED;
    text.life--;

    if (text.life > 0 && text.opacity > 0) {
      ctx.save();
      ctx.globalAlpha = text.opacity;
      const fontSize = _isMobile ? 12 : 14;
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

  // Update and render shockwaves
  let shockwaveWriteIndex = 0;
  for (let i = 0; i < shockwaves.length; i++) {
    const s = shockwaves[i];
    s.life--;
    s.radius += (s.maxRadius - s.radius) * SHOCKWAVE_EXPANSION_RATE;

    if (s.life > 0) {
      ctx.save();
      const lifeRatio = s.life / SHOCKWAVE_LIFE_BASE;
      const shockOpacity = lifeRatio * SHOCKWAVE_OPACITY_BASE;
      ctx.globalAlpha = shockOpacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 1.5 + lifeRatio;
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

  // Update and render particles - simple
  let particleWriteIndex = 0;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.1;
    p.life--;

    if (p.life > 0) {
      ctx.save();
      ctx.globalAlpha = p.life / p.maxLife;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (particleWriteIndex !== i) particles[particleWriteIndex] = p;
      particleWriteIndex++;
    } else {
      returnParticleToPool(p);
    }
  }
  particles.length = particleWriteIndex;

  // Update and render ambient particles - disabled for performance
  // let ambientParticleWriteIndex = 0;
  // for (let i = 0; i < ambientParticles.length; i++) {
  //   const ap = ambientParticles[i];
  //   ap.x += ap.vx;
  //   ap.y += ap.vy;
  //   ap.life--;

  //   // Apply wave motion
  //   ap.x += Math.sin(ap.angle) * ap.amplitude * ap.frequency;
  //   ap.angle += 0.05;

  //   if (ap.life > 0) {
  //     ctx.save();
  //     const particleOpacity = (ap.life / ap.maxLife);
  //     ctx.globalAlpha = particleOpacity * 0.6;
  //     ctx.fillStyle = ap.color;
  //     ctx.beginPath();
  //     ctx.arc(ap.x, ap.y, ap.size, 0, Math.PI * 2);
  //     ctx.fill();
  //     ctx.restore();

  //     if (ambientParticleWriteIndex !== i) ambientParticles[ambientParticleWriteIndex] = ap;
  //     ambientParticleWriteIndex++;
  //   } else {
  //     returnAmbientParticleToPool(ap);
  //   }
  // }
  // ambientParticles.length = ambientParticleWriteIndex;

  // Update and render traveling particles - disabled for performance
  // let travelingParticleWriteIndex = 0;
  // for (let i = 0; i < travelingParticles.length; i++) {
  //   const tp = travelingParticles[i];
  //   const dx = tp.targetX - tp.x;
  //   const dy = tp.targetY - tp.y;
  //   const distance = Math.sqrt(dx * dx + dy * dy);

  //   if (distance > 1) {
  //     tp.vx = dx * 0.1;
  //     tp.vy = dy * 0.1;
  //   } else {
  //     tp.vx = 0;
  //     tp.vy = 0;
  //   }

  //   tp.x += tp.vx;
  //   tp.y += tp.vy;
  //   tp.life--;

  //   if (tp.life > 0) {
  //     ctx.save();
  //     const particleOpacity = (tp.life / tp.maxLife);
  //     ctx.globalAlpha = particleOpacity;
  //     ctx.fillStyle = tp.color;
  //     ctx.beginPath();
  //     ctx.arc(tp.x, tp.y, tp.size, 0, Math.PI * 2);
  //     ctx.fill();
  //     ctx.restore();

  //     if (travelingParticleWriteIndex !== i) travelingParticles[travelingParticleWriteIndex] = tp;
  //     travelingParticleWriteIndex++;
  //   } else {
  //     returnTravelingParticleToPool(tp);
  //   }
  // }
  // travelingParticles.length = travelingParticleWriteIndex;
};
