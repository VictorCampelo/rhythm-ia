import { RefObject } from 'react';
import { CursorTrailPoint, VisualEffects } from '../types';

const MAX_TRAIL_POINTS = 30;
const TRAIL_DECAY = 0.04;
const MIN_LINE_WIDTH = 1;
const MAX_LINE_WIDTH = 3;

const ensureTrailCapacity = (trail: CursorTrailPoint[]) => {
  if (trail.length <= MAX_TRAIL_POINTS) return;
  trail.splice(0, trail.length - MAX_TRAIL_POINTS);
};

export const addCursorTrailPoint = (
  visualEffectsRef: RefObject<VisualEffects>,
  x: number,
  y: number
) => {
  const store = visualEffectsRef.current;
  if (!store) return;

  store.cursorTrail.push({
    x,
    y,
    life: 1,
    maxLife: 1,
  });

  ensureTrailCapacity(store.cursorTrail);
};

const drawTrailSegment = (
  ctx: CanvasRenderingContext2D,
  start: CursorTrailPoint,
  end: CursorTrailPoint
) => {
  const opacity = Math.min(start.life / start.maxLife, 1);
  if (opacity <= 0) return;

  const width = MIN_LINE_WIDTH + (MAX_LINE_WIDTH - MIN_LINE_WIDTH) * opacity;
  const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  gradient.addColorStop(0, `rgba(255, 50, 50, ${opacity * 0.9})`);
  gradient.addColorStop(1, `rgba(255, 100, 100, ${opacity * 1.0})`);

  ctx.strokeStyle = gradient;
  ctx.lineWidth = width;
  ctx.shadowColor = 'rgba(255, 0, 0, 0.5)';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
  ctx.shadowBlur = 0;
};

export const drawCursorTrail = (
  ctx: CanvasRenderingContext2D,
  visualEffectsRef: RefObject<VisualEffects>,
  enabled: boolean
) => {
  if (!enabled) return;

  const store = visualEffectsRef.current;
  if (!store) return;

  const { cursorTrail } = store;
  if (!cursorTrail.length) return;

  let writeIndex = 0;
  for (let i = 0; i < cursorTrail.length; i++) {
    const point = cursorTrail[i];
    point.life -= TRAIL_DECAY;
    if (point.life > 0) {
      if (writeIndex !== i) cursorTrail[writeIndex] = point;
      writeIndex++;
    }
  }
  cursorTrail.length = writeIndex;

  if (cursorTrail.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < cursorTrail.length - 1; i++) {
    drawTrailSegment(ctx, cursorTrail[i], cursorTrail[i + 1]);
  }

  const head = cursorTrail[cursorTrail.length - 1];
  const headOpacity = Math.min(head.life / head.maxLife, 1);
  const headRadius = 3 + headOpacity * 2;

  ctx.fillStyle = `rgba(255, 80, 80, ${headOpacity * 1.0})`;
  ctx.shadowColor = 'rgba(255, 50, 50, 1.0)';
  ctx.shadowBlur = 10;
  ctx.beginPath();
  ctx.arc(head.x, head.y, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};
