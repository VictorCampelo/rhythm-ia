import { RefObject } from 'react';
import { CursorTrailPoint, VisualEffects } from '../types';

const MAX_TRAIL_POINTS = 30;
const TRAIL_DECAY = 0.04;
const MIN_LINE_WIDTH = 1;
const MAX_LINE_WIDTH = 3;

const hexToRgb = (hex?: string): string | null => {
  if (!hex) return null;
  const normalized = hex.replace('#', '').trim();
  if (normalized.length === 3) {
    const r = normalized[0] + normalized[0];
    const g = normalized[1] + normalized[1];
    const b = normalized[2] + normalized[2];
    return `${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}`;
  }
  if (normalized.length === 6) {
    const r = normalized.slice(0, 2);
    const g = normalized.slice(2, 4);
    const b = normalized.slice(4, 6);
    return `${parseInt(r, 16)}, ${parseInt(g, 16)}, ${parseInt(b, 16)}`;
  }
  return null;
};

const ensureTrailCapacity = (trail: CursorTrailPoint[]) => {
  if (trail.length <= MAX_TRAIL_POINTS) return;
  trail.splice(0, trail.length - MAX_TRAIL_POINTS);
};

export const addCursorTrailPoint = (
  visualEffectsRef: RefObject<VisualEffects>,
  x: number,
  y: number,
  color?: string
) => {
  const store = visualEffectsRef.current;
  if (!store) return;

  store.cursorTrail.push({
    x,
    y,
    life: 1,
    maxLife: 1,
    color,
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
  const baseColor = hexToRgb(start.color) || '255, 80, 80';
  const gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  gradient.addColorStop(0, `rgba(${baseColor}, ${opacity * 0.9})`);
  gradient.addColorStop(1, `rgba(${baseColor}, ${opacity * 1.0})`);

  ctx.strokeStyle = gradient;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(start.x, start.y);
  ctx.lineTo(end.x, end.y);
  ctx.stroke();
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
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < cursorTrail.length - 1; i++) {
    drawTrailSegment(ctx, cursorTrail[i], cursorTrail[i + 1]);
  }

  const head = cursorTrail[cursorTrail.length - 1];
  const headOpacity = Math.min(head.life / head.maxLife, 1);
  const headRadius = 3 + headOpacity * 2;

  const headColor = hexToRgb(head.color) || '255, 80, 80';
  ctx.fillStyle = `rgba(${headColor}, ${headOpacity * 1.0})`;
  ctx.beginPath();
  ctx.arc(head.x, head.y, headRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
};
