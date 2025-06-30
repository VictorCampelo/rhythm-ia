import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

const PULSE_FREQUENCY = 0.008;
const PULSE_BASE = 0.5;
const SHADOW_BLUR = 25;
const MOBILE_LINE_WIDTH_NEXT = 4;
const DESKTOP_LINE_WIDTH_NEXT = 5;
const MOBILE_LINE_WIDTH_NORMAL = 2;
const DESKTOP_LINE_WIDTH_NORMAL = 3;
const NEXT_GROUP_OPACITY_BASE = 0.7;
const NEXT_GROUP_OPACITY_PULSE = 0.3;
const NORMAL_GROUP_OPACITY = 0.5;
const NORMAL_GROUP_OPACITY_SUFFIX = "80";
const BRIGHTNESS_ADJUSTMENT = 150;
const PARTICLE_SPAWN_THRESHOLD = 0.92;
const PARTICLE_SPEED_BASE = 0.02;
const PARTICLE_SPEED_RANDOM = 0.02;
const PARTICLE_COLOR = "#FFFFFF";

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

      ctx.beginPath();
      ctx.moveTo(currentPx.x, currentPx.y);
      ctx.lineTo(nextPx.x, nextPx.y);

      if (isHighQuality && isNextGroup) {
        const dx = nextPx.x - currentPx.x;
        const dy = nextPx.y - currentPx.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance > 0) {
          const gradient = ctx.createLinearGradient(
            currentPx.x,
            currentPx.y,
            nextPx.x,
            nextPx.y
          );
          gradient.addColorStop(
            0,
            adjustColor(groupColor, { brightness: BRIGHTNESS_ADJUSTMENT })
          );
          gradient.addColorStop(0.5, groupColor);
          gradient.addColorStop(
            1,
            adjustColor(groupColor, { brightness: BRIGHTNESS_ADJUSTMENT })
          );
          ctx.strokeStyle = gradient;
        } else {
          ctx.strokeStyle = groupColor;
        }
        ctx.lineWidth = isMobile
          ? MOBILE_LINE_WIDTH_NEXT
          : DESKTOP_LINE_WIDTH_NEXT;
        ctx.globalAlpha =
          NEXT_GROUP_OPACITY_BASE + pulse * NEXT_GROUP_OPACITY_PULSE;
      } else {
        ctx.strokeStyle = `${groupColor}${NORMAL_GROUP_OPACITY_SUFFIX}`;
        ctx.lineWidth = isMobile
          ? MOBILE_LINE_WIDTH_NORMAL
          : DESKTOP_LINE_WIDTH_NORMAL;
        ctx.globalAlpha = NORMAL_GROUP_OPACITY;
      }
      ctx.stroke();

      if (
        isHighQuality &&
        isNextGroup &&
        Math.random() > PARTICLE_SPAWN_THRESHOLD
      ) {
        visualEffectsRef.current.travelingParticles.push({
          id: nextEffectId.current++,
          startX: currentPx.x,
          startY: currentPx.y,
          endX: nextPx.x,
          endY: nextPx.y,
          progress: 0,
          speed: PARTICLE_SPEED_BASE + Math.random() * PARTICLE_SPEED_RANDOM,
          color: PARTICLE_COLOR,
        });
      }
    }
    if (isHighQuality) {
      ctx.globalCompositeOperation = "source-over";
      ctx.shadowBlur = 0;
    }
  });

  ctx.restore();
};
