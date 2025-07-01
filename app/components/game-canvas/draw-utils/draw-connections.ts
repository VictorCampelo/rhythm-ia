import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

const PULSE_FREQUENCY = 0.015;
const PULSE_BASE = 0.6;
const SHADOW_BLUR = 20;
const MOBILE_LINE_WIDTH_NEXT = 5;
const DESKTOP_LINE_WIDTH_NEXT = 6;
const MOBILE_LINE_WIDTH_NORMAL = 2.5;
const DESKTOP_LINE_WIDTH_NORMAL = 3;
const NEXT_GROUP_OPACITY_BASE = 0.85;
const NEXT_GROUP_OPACITY_PULSE = 0.15;
const NORMAL_GROUP_OPACITY = 0.35;
const NORMAL_GROUP_OPACITY_SUFFIX = "55";
const BRIGHTNESS_ADJUSTMENT = 120;

const FADE_OUT_MISS_DURATION = 800;
const FADE_OUT_HIT_DURATION = 350;
const DESATURATION_NON_FOCUS = 0.7;
const BRIGHTNESS_REDUCTION_NON_FOCUS = -20;

const FUSE_SPARK_MIN_RADIUS = 4;
const FUSE_SPARK_MAX_RADIUS = 8;
const FUSE_SPARK_COLOR_INNER = "rgba(255, 255, 255, 0.9)";
const FUSE_SPARK_COLOR_OUTER = "rgba(255, 220, 150, 0)";
const UNBURNT_FUSE_OPACITY = 0.25;
const BURNT_FUSE_OPACITY = 0.75;
const FUSE_LINE_WIDTH_MULTIPLIER = 0.9;
const FUSE_CURVE_AMPLITUDE = 0.08;
const IMPACT_FADE_DURATION = 150;
const GLOW_INTENSITY = 0.3;

export const drawGroupConnections = (
  ctx: CanvasRenderingContext2D,
  points: ClickablePoint[],
  currentTime: number,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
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
    const belongsToNextGroup = sortedGroup[0].groupId === nextGroupId;

    let connectionColor = groupColor;
    if (!belongsToNextGroup) {
      connectionColor = adjustColor(groupColor, {
        desaturation: DESATURATION_NON_FOCUS,
        brightness: BRIGHTNESS_REDUCTION_NON_FOCUS
      });
    }

    const visibleConnections: Array<{current: ClickablePoint, next: ClickablePoint}> = [];

    for (let i = 0; i < sortedGroup.length - 1; i++) {
      const current = sortedGroup[i];
      const next = sortedGroup[i + 1];

      const currentTimeDiff = current.time - currentTime;
      const nextTimeDiff = next.time - currentTime;

      const currentShouldShow = currentTimeDiff <= appearTime && currentTimeDiff >= -(hitWindow + FADE_OUT_MISS_DURATION);
      const nextShouldShow = nextTimeDiff <= appearTime && nextTimeDiff >= -(hitWindow + FADE_OUT_MISS_DURATION);

      const currentHitFade = current.wasClicked && current.clickTime &&
        currentTime >= current.time && currentTime < current.time + FADE_OUT_HIT_DURATION;
      const nextHitFade = next.wasClicked && next.clickTime &&
        currentTime >= next.time && currentTime < next.time + FADE_OUT_HIT_DURATION;

      if ((currentShouldShow || currentHitFade) && (nextShouldShow || nextHitFade)) {
        visibleConnections.push({current, next});
      }
    }

    if (visibleConnections.length === 0) return;

    const pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * PULSE_BASE;

    visibleConnections.forEach(({current, next}) => {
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

        if (isHighQuality && isNextGroup && belongsToNextGroup) {
          const totalDuration = next.time - current.time;
          let linearProgress = 0;
          if (totalDuration > 0) {
            linearProgress = Math.max(0, (currentTime - current.time) / totalDuration);
          }

          const easedProgress = Math.min(1, linearProgress * linearProgress);
          const t = easedProgress;
          const tInv = 1 - t;
          const tInv2 = tInv * tInv;
          const t2 = t * t;

          const fuseHeadX = tInv2 * currentPx.x + 2 * tInv * t * controlX + t2 * nextPx.x;
          const fuseHeadY = tInv2 * currentPx.y + 2 * tInv * t * controlY + t2 * nextPx.y;

          if (isHighQuality) {
            ctx.shadowColor = connectionColor;
            ctx.shadowBlur = SHADOW_BLUR * 0.7;
          }

          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = connectionColor;
          ctx.lineWidth = (isMobile ? MOBILE_LINE_WIDTH_NORMAL : DESKTOP_LINE_WIDTH_NORMAL) * FUSE_LINE_WIDTH_MULTIPLIER;
          ctx.globalAlpha = UNBURNT_FUSE_OPACITY;
          ctx.stroke();

          if (linearProgress > 0 && linearProgress < 1) {
            const burntControlX = tInv * currentPx.x + t * controlX;
            const burntControlY = tInv * currentPx.y + t * controlY;

            if (isHighQuality) {
              ctx.shadowBlur = SHADOW_BLUR;
              ctx.globalCompositeOperation = "screen";
            }

            ctx.beginPath();
            ctx.moveTo(currentPx.x, currentPx.y);
            ctx.quadraticCurveTo(burntControlX, burntControlY, fuseHeadX, fuseHeadY);
            ctx.strokeStyle = adjustColor(connectionColor, { brightness: BRIGHTNESS_ADJUSTMENT });
            ctx.lineWidth = isMobile ? MOBILE_LINE_WIDTH_NEXT : DESKTOP_LINE_WIDTH_NEXT;
            ctx.globalAlpha = BURNT_FUSE_OPACITY + pulse * 0.15;
            ctx.stroke();

            const sparkRadius = FUSE_SPARK_MIN_RADIUS + (FUSE_SPARK_MAX_RADIUS - FUSE_SPARK_MIN_RADIUS) * pulse;
            const sparkGradient = ctx.createRadialGradient(fuseHeadX, fuseHeadY, 0, fuseHeadX, fuseHeadY, sparkRadius);
            sparkGradient.addColorStop(0, FUSE_SPARK_COLOR_INNER);
            sparkGradient.addColorStop(0.7, adjustColor(connectionColor, { brightness: 80 }));
            sparkGradient.addColorStop(1, FUSE_SPARK_COLOR_OUTER);

            ctx.globalAlpha = 0.8 + pulse * 0.2;
            ctx.fillStyle = sparkGradient;
            ctx.beginPath();
            ctx.arc(fuseHeadX, fuseHeadY, sparkRadius, 0, Math.PI * 2);
            ctx.fill();

            if (isHighQuality) {
              ctx.globalCompositeOperation = "source-over";
            }
          }

          const timeSinceArrival = currentTime - next.time;
          if (timeSinceArrival >= 0 && timeSinceArrival < IMPACT_FADE_DURATION) {
            const impactProgress = timeSinceArrival / IMPACT_FADE_DURATION;
            const opacity = (1 - impactProgress) * 0.8;
            const easeOutProgress = 1 - Math.pow(1 - impactProgress, 2);
            const radius = FUSE_SPARK_MAX_RADIUS * 2 * easeOutProgress;

            ctx.globalAlpha = opacity;
            ctx.strokeStyle = "#FFFFFF";
            ctx.lineWidth = 2 * opacity;
            ctx.beginPath();
            ctx.arc(nextPx.x, nextPx.y, radius, 0, Math.PI * 2);
            ctx.stroke();

            if (isHighQuality) {
              ctx.globalAlpha = opacity * 0.5;
              ctx.strokeStyle = connectionColor;
              ctx.lineWidth = 3 * opacity;
              ctx.beginPath();
              ctx.arc(nextPx.x, nextPx.y, radius * 1.3, 0, Math.PI * 2);
              ctx.stroke();
            }
          }

          if (isHighQuality) {
            ctx.shadowBlur = 0;
          }
        } else {
          ctx.beginPath();
          ctx.moveTo(currentPx.x, currentPx.y);
          ctx.quadraticCurveTo(controlX, controlY, nextPx.x, nextPx.y);
          ctx.strokeStyle = `${connectionColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
          ctx.lineWidth = isMobile ? MOBILE_LINE_WIDTH_NORMAL : DESKTOP_LINE_WIDTH_NORMAL;
          ctx.globalAlpha = NORMAL_GROUP_OPACITY;
          ctx.stroke();
        }
      }
    });
  });

  ctx.restore();
};
