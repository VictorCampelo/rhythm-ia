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

  // Only show text feedback in performance mode
  if (performanceMode) {
    visualEffectsRef.current.texts.push({
      id: nextEffectId.current++,
      text: accuracy,
      x,
      y,
      life: 60, // Shorter lifespan
      opacity: 1,
      color: isPerfect ? "#FFD700" : color,
      size: 20,
    });
    return;
  }

  const texts = visualEffectsRef.current.texts;
  const particles = visualEffectsRef.current.particles;
  const shockwaves = visualEffectsRef.current.shockwaves;
  const ambientParticles = visualEffectsRef.current.ambientParticles;

  // Texto
  texts.push({
    id: nextEffectId.current++,
    text: accuracy,
    x,
    y,
    life: 100,
    opacity: 1,
    color: isPerfect ? "#FFD700" : color,
    size: 20,
  });

  // Partículas
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const vx = Math.cos(angle) * 2;
    const vy = Math.sin(angle) * 2;
    particles.push({
      id: nextEffectId.current++,
      x,
      y,
      vx,
      vy,
      life: 100,
      opacity: 1,
      color: isPerfect ? "#FFD700" : color,
      size: 2,
    });
  }

  // Shockwave
  shockwaves.push({
    id: nextEffectId.current++,
    x,
    y,
    radius: 0,
    maxRadius: isMobile ? 100 : 150,
    life: 30,
    color: isPerfect ? "#FFD700" : color,
  });

  // Ambient Particles
  for (let i = 0; i < 5; i++) {
    const angle = (i / 5) * Math.PI * 2;
    ambientParticles.push({
      id: nextEffectId.current++,
      originX: x,
      originY: y,
      radius: isMobile ? 50 : 70,
      angle,
      speed: 0.02 + Math.random() * 0.02,
      life: 200,
      opacity: 0,
      color: isPerfect ? "#FFD700" : color,
      size: 2,
    });
  }

  // Flash
  if (isPerfect) {
    visualEffectsRef.current.flash = {
      life: 10,
      maxLife: 10,
      opacity: 1,
      color: "#FFD700",
    };
  }
};

export const updateVisualEffects = (
  ctx: CanvasRenderingContext2D,
  visualEffects: VisualEffects,
  isMobile: boolean
) => {
  const { texts, particles, shockwaves, ambientParticles, travelingParticles, flash } = visualEffects;

  // Flash
  if (flash) {
    flash.life--;
    if (flash.life <= 0) {
      visualEffects.flash = null;
    } else {
      const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
      ctx.save();
      ctx.globalAlpha = flashOpacity;
      ctx.fillStyle = flash.color;
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
      ctx.restore();
    }
  }

  // Textos
  let textWriteIndex = 0;
  for (let i = 0; i < texts.length; i++) {
    const text = texts[i];
    text.y -= 0.8;
    text.opacity -= 0.015;
    text.life--;
    if (text.life > 0) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, text.opacity);
      const fontSize = isMobile ? 18 : 22;
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.fillStyle = text.color;
      ctx.shadowColor = "#000";
      ctx.shadowBlur = 4;
      ctx.textAlign = "center";
      ctx.fillText(text.text, text.x, text.y);
      ctx.restore();
      if (textWriteIndex !== i) texts[textWriteIndex] = text;
      textWriteIndex++;
    }
  }
  texts.length = textWriteIndex;

  // Partículas
  let particleWriteIndex = 0;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= 0.99; // Atrito
    p.vy += 0.08; // Gravidade
    p.opacity -= 0.02;
    p.life--;
    if (p.life > 0) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (particleWriteIndex !== i) particles[particleWriteIndex] = p;
      particleWriteIndex++;
    }
  }
  particles.length = particleWriteIndex;

  // Shockwaves
  let shockwaveWriteIndex = 0;
  for (let i = 0; i < shockwaves.length; i++) {
    const s = shockwaves[i];
    s.life--;
    s.radius += (s.maxRadius - s.radius) * 0.1;
    if (s.life > 0) {
      ctx.save();
      const shockOpacity = s.life / 30;
      ctx.globalAlpha = shockOpacity;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 3 * shockOpacity;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      if (shockwaveWriteIndex !== i) shockwaves[shockwaveWriteIndex] = s;
      shockwaveWriteIndex++;
    }
  }
  shockwaves.length = shockwaveWriteIndex;

  // Ambient Particles
  let ambientParticleWriteIndex = 0;
  for (let i = 0; i < ambientParticles.length; i++) {
    const p = ambientParticles[i];
    p.life--;
    p.angle += p.speed;
    if (p.life > 0) {
      const currentX = p.originX + Math.cos(p.angle) * p.radius;
      const currentY = p.originY + Math.sin(p.angle) * p.radius;

      // Fade in and out
      if (p.life > 100) {
        // Fade in
        p.opacity = Math.min(0.7, p.opacity + 0.05);
      } else {
        // Fade out
        p.opacity = Math.max(0, p.opacity - 0.01);
      }

      ctx.save();
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(currentX, currentY, p.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (ambientParticleWriteIndex !== i)
        ambientParticles[ambientParticleWriteIndex] = p;
      ambientParticleWriteIndex++;
    }
  }
  ambientParticles.length = ambientParticleWriteIndex;

  // Traveling Particles
  let travelingParticleWriteIndex = 0;
  for (let i = 0; i < travelingParticles.length; i++) {
    const p = travelingParticles[i];

    if (p.life !== undefined) {
      p.life--;
    }

    p.progress += p.speed;

    const shouldRender = p.life === undefined ? p.progress < 1 : p.life > 0;

    if (shouldRender) {
      const currentX = p.startX + (p.endX - p.startX) * p.progress;
      const currentY = p.startY + (p.endY - p.startY) * p.progress;

      ctx.save();
      let opacity = 1;
      if (p.life !== undefined) {
        opacity = Math.max(0, p.life / 20);
      } else {
        opacity = Math.sin(p.progress * Math.PI); // Fades in and out for original particles
      }

      ctx.globalAlpha = opacity;
      ctx.fillStyle = p.color;
      ctx.shadowColor = "#FFFFFF";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(currentX, currentY, isMobile ? 2 : 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (travelingParticleWriteIndex !== i)
        travelingParticles[travelingParticleWriteIndex] = p;
      travelingParticleWriteIndex++;
    }
  }
  travelingParticles.length = travelingParticleWriteIndex;
};
