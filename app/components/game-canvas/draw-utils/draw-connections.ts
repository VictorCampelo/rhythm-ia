import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

const PULSE_FREQUENCY = 0.008;
const PULSE_BASE = 0.5;
const SHADOW_BLUR = 25;
const MOBILE_LINE_WIDTH_NEXT = 6;
const DESKTOP_LINE_WIDTH_NEXT = 7;
const MOBILE_LINE_WIDTH_NORMAL = 3;
const DESKTOP_LINE_WIDTH_NORMAL = 4;
const NEXT_GROUP_OPACITY_BASE = 0.8;
const NEXT_GROUP_OPACITY_PULSE = 0.2;
const NORMAL_GROUP_OPACITY = 0.4;
const NORMAL_GROUP_OPACITY_SUFFIX = "66"; // Hex for 40%
const BRIGHTNESS_ADJUSTMENT = 150;
const PARTICLE_SPAWN_THRESHOLD = 0.9;
const PARTICLE_SPEED_BASE = 0.02;
const PARTICLE_SPEED_RANDOM = 0.02;
const PARTICLE_COLOR = "#FFFFFF";

const FUSE_SPARK_MIN_RADIUS = 5;
const FUSE_SPARK_MAX_RADIUS = 12;
const FUSE_SPARK_COLOR_INNER = "rgba(255, 255, 255, 1)";
const FUSE_SPARK_COLOR_OUTER = "rgba(255, 220, 150, 0)";
const UNBURNT_FUSE_OPACITY = 0.35;
const BURNT_FUSE_OPACITY = 0.7;
const FUSE_LINE_WIDTH_MULTIPLIER = 0.8;
const FUSE_CURVE_AMPLITUDE = 0.2;
const SPARK_ARRIVAL_EFFECT_STRENGTH = 0.8;

/**
 * Draws connection lines between points belonging to the same group.
 * Lines are drawn only for visible points within the same group and are styled
 * differently if the group is the next one to be played.
 * @param ctx - The canvas 2D rendering context.
 * @param points - An array of all currently active clickable points.
 * @param currentTime - The current time in the song, in milliseconds.
 * @param appearTime - The time window for a point to appear before its hit time.
 * @param hitWindow - The time window around a point's hit time where it can be clicked.
 * @param isMobile - A boolean indicating if the game is running on a mobile device.
 * @param performanceMode - A boolean indicating if performance mode is enabled.
 * @param nextEffectId - A mutable ref to track the ID for the next visual effect.
 * @param visualEffectsRef - A mutable ref to the object holding all visual effects.
 */
export const drawGroupConnections = (
  ctx: CanvasRenderingContext2D,
  points: ClickablePoint[],
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  isMobile: boolean,
  performanceMode: boolean,
  nextEffectId: MutableRefObject<number>,
  visualEffectsRef: MutableRefObject<VisualEffects>
) => {
  if (points.length < 2) return;

  const canvas = ctx.canvas;
  const groups: { [key: string]: ClickablePoint[] } = {};
  points.forEach((point) => {
    if (!groups[point.groupId]) {
      groups[point.groupId] = [];
    }
    groups[point.groupId].push(point);
  });

  ctx.save();
  const isHighQuality = !performanceMode;

  Object.values(groups).forEach((group) => {
    if (group.length < 2) return;

    const sortedGroup = [...group].sort((a, b) => a.number - b.number);
    const groupColor = sortedGroup[0].color;
    const isNextGroup = sortedGroup.some((p) => p.isNextInSequence);

    const visiblePoints = sortedGroup.filter((point) => {
      const timeDiff = point.time - currentTime;
      return timeDiff <= appearTime && timeDiff >= -hitWindow;
    });

    if (visiblePoints.length < 2) return;

    const pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * PULSE_BASE;

    if (isHighQuality && isNextGroup) {
      ctx.shadowColor = groupColor;
      ctx.shadowBlur = SHADOW_BLUR;
      ctx.globalCompositeOperation = "lighter";
    }

    for (let i = 0; i < visiblePoints.length - 1; i++) {
      const current = visiblePoints[i];
      const next = visiblePoints[i + 1];

      const currentPx = {
        x: current.x * canvas.width,
        y: current.y * canvas.height,
      };
      const nextPx = {
        x: next.x * canvas.width,
        y: next.y * canvas.height,
      };

      const dx = nextPx.x - currentPx.x;
      const dy = nextPx.y - currentPx.y;
      const distance = Math.hypot(dx, dy);

      if (distance > 0) {
        const controlX = currentPx.x + dx * 0.5 - dy * FUSE_CURVE_AMPLITUDE;
        const controlY = currentPx.y + dy * 0.5 + dx * FUSE_CURVE_AMPLITUDE;

        if (isHighQuality && isNextGroup) {
          let fuseProgress = 0;
          if (currentTime > current.time && next.time > current.time) {
            fuseProgress =
              (currentTime - current.time) / (next.time - current.time);
          }
          fuseProgress = Math.max(0, Math.min(1, fuseProgress));

          const t = fuseProgress;
          const tInv = 1 - t;
          const tInv2 = tInv * tInv;
          const t2 = t * t;

          const fuseHeadX =
            tInv2 * currentPx.x + 2 * tInv * t * controlX + t2 * nextPx.x;
          const fuseHeadY =
            tInv2 * currentPx.y + 2 * tInv * t * controlY + t2 * nextPx.y;

          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = groupColor;
          ctx.lineWidth =
            (isMobile ? MOBILE_LINE_WIDTH_NORMAL : DESKTOP_LINE_WIDTH_NORMAL) *
            FUSE_LINE_WIDTH_MULTIPLIER;
          ctx.globalAlpha = UNBURNT_FUSE_OPACITY;
          ctx.stroke();

          if (fuseProgress > 0.01) {
            const burntControlX = tInv * currentPx.x + t * controlX;
            const burntControlY = tInv * currentPx.y + t * controlY;

            ctx.beginPath();
            ctx.moveTo(currentPx.x, currentPx.y);
            ctx.quadraticCurveTo(burntControlX, burntControlY, fuseHeadX, fuseHeadY);

            const burntGradient = ctx.createLinearGradient(
              currentPx.x,
              currentPx.y,
              fuseHeadX,
              fuseHeadY
            );
            burntGradient.addColorStop(
              0,
              adjustColor(groupColor, { brightness: -50, desaturation: 0.5 })
            );
            burntGradient.addColorStop(
              1,
              adjustColor(groupColor, { brightness: 20 })
            );

            ctx.strokeStyle = burntGradient;
            ctx.lineWidth = isMobile
              ? MOBILE_LINE_WIDTH_NEXT
              : DESKTOP_LINE_WIDTH_NEXT;
            ctx.globalAlpha = BURNT_FUSE_OPACITY + pulse * 0.2;
            ctx.stroke();
          }

          if (fuseProgress > 0 && fuseProgress < 1) {
            let sparkArrivalEffect = 1.0;
            if (fuseProgress > 0.9) {
              sparkArrivalEffect =
                1.0 +
                ((fuseProgress - 0.9) / 0.1) * SPARK_ARRIVAL_EFFECT_STRENGTH;
            }

            const sparkRadius =
              (FUSE_SPARK_MIN_RADIUS +
                (FUSE_SPARK_MAX_RADIUS - FUSE_SPARK_MIN_RADIUS) * pulse) *
              sparkArrivalEffect;

            ctx.save();
            ctx.globalCompositeOperation = "lighter";

            const sparkGradient = ctx.createRadialGradient(
              fuseHeadX,
              fuseHeadY,
              0,
              fuseHeadX,
              fuseHeadY,
              sparkRadius
            );
            sparkGradient.addColorStop(0, FUSE_SPARK_COLOR_INNER);
            sparkGradient.addColorStop(1, FUSE_SPARK_COLOR_OUTER);

            ctx.fillStyle = sparkGradient;
            ctx.shadowColor = "#FFD700";
            ctx.shadowBlur = SHADOW_BLUR * sparkArrivalEffect;

            ctx.beginPath();
            ctx.arc(fuseHeadX, fuseHeadY, sparkRadius, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();

            if (Math.random() > PARTICLE_SPAWN_THRESHOLD) {
              visualEffectsRef.current.travelingParticles.push({
                id: nextEffectId.current++,
                startX: fuseHeadX,
                startY: fuseHeadY,
                endX: fuseHeadX + (Math.random() - 0.5) * 20,
                endY: fuseHeadY + (Math.random() - 0.5) * 20,
                progress: 0,
                speed:
                  PARTICLE_SPEED_BASE * 0.5 +
                  Math.random() * PARTICLE_SPEED_RANDOM,
                color: PARTICLE_COLOR,
                life: 20,
              });
            }
          }
        } else {
          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = `${groupColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
          ctx.lineWidth = isMobile
            ? MOBILE_LINE_WIDTH_NORMAL
            : DESKTOP_LINE_WIDTH_NORMAL;
          ctx.globalAlpha = NORMAL_GROUP_OPACITY;
          ctx.stroke();
        }
      }
    }
    if (isHighQuality) {
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    }
  });

  ctx.restore();
};
