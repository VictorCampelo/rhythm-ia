/**
 * Geração de posições para notas do jogo de ritmo.
 * Algoritmo projetado para criar padrões divertidos, variados e jogáveis,
 * evitando interseções excessivas e ângulos ruins entre as notas.
 *
 * Estratégias:
 * - Mantém distância mínima entre notas, ajustada para mobile/desktop.
 * - Evita ângulos agudos e trajetórias "travadas" entre três notas consecutivas.
 * - Impede interseção de segmentos (linhas entre notas), tornando o padrão mais limpo.
 * - Otimiza posições para espaçamento e evita sobreposição.
 * - Usa tentativas limitadas e fallback seguro para garantir sempre uma posição válida.
 */

import { OnsetData } from "../shared/types";
import { GlobalPositionManager } from "./position-manager";

const MOBILE_MIN_DIST = 0.22;
const DESKTOP_MIN_DIST = 0.2;
const MOBILE_RADIUS = 0.38;
const DESKTOP_RADIUS = 0.35;
const MAX_TRIES = 200;
const PI2 = Math.PI * 2;
const DEG2RAD = Math.PI / 180;
const ANGLE_MIN_DEGREES = 80;
const ANGLE_RANDOM = Math.PI / 3;
const DIST_MIN_SCALE = 0.55;
const DIST_RANDOM_SCALE = 0.18;
const OPTIMIZE_ITERS = 12;
const OPTIMIZE_STEP = 0.012;
const TIME_SCALE = 1000;
const SEGMENT_INTERSECT_LOOKBACK = 3;
const ANGLE_COSINE_MIN = Math.cos(ANGLE_MIN_DEGREES * DEG2RAD);
const GROUP_ANGLE_COSINE_THRESHOLD = -0.5;

type Point = { x: number; y: number };

function angleCosine(a: Point, b: Point, c: Point): number {
  const v1x = a.x - b.x,
    v1y = a.y - b.y;
  const v2x = c.x - b.x,
    v2y = c.y - b.y;
  const mag1 = Math.hypot(v1x, v1y);
  const mag2 = Math.hypot(v2x, v2y);
  if (mag1 === 0 || mag2 === 0) return 1;
  return (v1x * v2x + v1y * v2y) / (mag1 * mag2);
}

function isAnglePlayable(a: Point, b: Point, c: Point): boolean {
  return angleCosine(a, b, c) <= ANGLE_COSINE_MIN;
}

function getOrientation(p: Point, q: Point, r: Point): number {
  const val = (q.y - p.y) * (r.x - q.x) - (q.x - p.x) * (r.y - q.y);
  if (Math.abs(val) < 1e-10) return 0;
  return val > 0 ? 1 : 2;
}

function onSegment(p: Point, q: Point, r: Point): boolean {
  return (
    q.x <= Math.max(p.x, r.x) &&
    q.x >= Math.min(p.x, r.x) &&
    q.y <= Math.max(p.y, r.y) &&
    q.y >= Math.min(p.y, r.y)
  );
}

function segmentsIntersect(
  p1: Point,
  q1: Point,
  p2: Point,
  q2: Point
): boolean {
  const o1 = getOrientation(p1, q1, p2);
  const o2 = getOrientation(p1, q1, q2);
  const o3 = getOrientation(p2, q2, p1);
  const o4 = getOrientation(p2, q2, q1);
  if (o1 !== o2 && o3 !== o4) return true;
  if (o1 === 0 && onSegment(p1, p2, q1)) return true;
  if (o2 === 0 && onSegment(p1, q2, q1)) return true;
  if (o3 === 0 && onSegment(p2, p1, q2)) return true;
  if (o4 === 0 && onSegment(p2, q1, q2)) return true;
  return false;
}

function groupAngleOk(positions: Point[], next: Point): boolean {
  const n = positions.length;
  if (n < 2) return true;
  const start = positions[0];
  const end = positions[n - 1];
  const groupVec = { x: end.x - start.x, y: end.y - start.y };
  const nextVec = { x: next.x - end.x, y: next.y - end.y };
  const magG = Math.hypot(groupVec.x, groupVec.y);
  const magN = Math.hypot(nextVec.x, nextVec.y);
  if (magG === 0 || magN === 0) return true;
  const dot = groupVec.x * nextVec.x + groupVec.y * nextVec.y;
  return dot / (magG * magN) > GROUP_ANGLE_COSINE_THRESHOLD;
}

function optimize(pos: Point, others: Point[], minDist: number): Point {
  let p = { ...pos };
  for (let i = 0; i < OPTIMIZE_ITERS; i++) {
    let gx = 0,
      gy = 0;
    for (const o of others) {
      const dx = p.x - o.x,
        dy = p.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d > 0 && d < minDist) {
        gx += dx / d;
        gy += dy / d;
      }
    }
    p.x += OPTIMIZE_STEP * gx;
    p.y += OPTIMIZE_STEP * gy;
  }
  return p;
}

function nextPosition(
  positions: Point[],
  radius: number,
  rng: () => number
): Point {
  const prev = positions[positions.length - 1];
  let angle = rng() * PI2;
  if (positions.length > 1) {
    const p1 = positions[positions.length - 2];
    const p2 = prev;
    const lastAngle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
    angle = lastAngle + (rng() - 0.5) * ANGLE_RANDOM;
  }
  const dist = radius * (DIST_MIN_SCALE + rng() * DIST_RANDOM_SCALE);
  return {
    x: prev.x + Math.cos(angle) * dist,
    y: prev.y + Math.sin(angle) * dist,
  };
}

export const generatePositions = (
  group: OnsetData[],
  margin: number,
  global: GlobalPositionManager,
  isMobile: boolean,
  rng: () => number
) => {
  const positions: Point[] = [];
  const minDist = isMobile ? MOBILE_MIN_DIST : DESKTOP_MIN_DIST;
  const radius = isMobile ? MOBILE_RADIUS : DESKTOP_RADIUS;

  for (let i = 0; i < group.length; i++) {
    const time = group[i].time * TIME_SCALE;
    let pos: Point | null = null;
    let valid = false;
    let tries = 0;

    while (!valid && tries < MAX_TRIES) {
      tries++;
      if (i === 0) {
        pos = global.find(time, minDist);
      } else {
        pos = nextPosition(positions, radius, rng);
        pos = optimize(pos, positions, minDist);
        if (!isFinite(pos.x) || !isFinite(pos.y))
          pos = global.find(time, minDist);
      }

      valid = global.valid(pos.x, pos.y, time, minDist);

      if (valid && i > 0) {
        if (i >= 2 && !isAnglePlayable(positions[i - 2], positions[i - 1], pos))
          valid = false;
        if (valid && i >= 1 && !groupAngleOk(positions, pos)) valid = false;
        if (valid) {
          for (
            let j = Math.max(0, i - SEGMENT_INTERSECT_LOOKBACK - 1);
            j < i - 2;
            j++
          ) {
            if (
              segmentsIntersect(
                positions[j],
                positions[j + 1],
                positions[i - 1],
                pos
              )
            ) {
              valid = false;
              break;
            }
          }
        }
      }

      if (tries > MAX_TRIES / 2 && !valid) {
        pos = global.find(time, minDist);
        pos = optimize(pos, positions, minDist);
        valid =
          i < 3 || isAnglePlayable(positions[i - 2], positions[i - 1], pos);
      }
    }

    let finalPos = pos;
    if (!finalPos || !valid) finalPos = global.find(time, minDist);
    if (!finalPos || !isFinite(finalPos.x) || !isFinite(finalPos.y))
      finalPos = { x: 0.5, y: 0.5 };

    positions.push(finalPos);
    global.register(finalPos.x, finalPos.y, time);
  }

  return positions;
};
