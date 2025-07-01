import { MutableRefObject } from "react";
import type { ClickablePoint } from "../../../lib/shared/types";
import { adjustColor } from "../color-utils";
import { VisualEffects } from "../types";

// Visual Constants
const DESATURATION_NON_FOCUS = 0.7;
const BRIGHTNESS_REDUCTION_NON_FOCUS = -20;
const FADE_OUT_MISS_DURATION = 800;
const FADE_OUT_HIT_DURATION = 350;
const MIN_RESPONSIVE_SCALE = 0.7;
const MAX_RESPONSIVE_SCALE = 1.5;
const MOBILE_CANVAS_DIVISOR = 400;
const DESKTOP_CANVAS_DIVISOR = 800;

// Animation Constants
const MOBILE_MIN_OPACITY = 0.3;
const MOBILE_SCALE_BASE = 0.6;
const MOBILE_SCALE_MULTIPLIER = 0.4;
const DESKTOP_MIN_OPACITY = 0.2;
const DESKTOP_OPACITY_MULTIPLIER = 0.8;
const DESKTOP_SCALE_BASE = 0.3;
const DESKTOP_SCALE_MULTIPLIER = 0.7;
const APPROACH_SCALE_BASE = 2.5;
const APPROACH_SCALE_REDUCTION = 1.5;

// Hit/Miss Animation Constants
const HIT_SCALE_EXPANSION = 0.7;
const MISS_OPACITY_REDUCTION = 0.5;
const MISS_SCALE_FACTOR = 1.1;
const FADE_PROGRESS_SCALE_FACTOR = 0.1;

// Group Focus Constants
const GROUP_FOCUS_MULTIPLIER_ACTIVE = 1.0;
const GROUP_FOCUS_MULTIPLIER_INACTIVE = 0.4;

// Pulse Constants
const PULSE_FREQUENCY = 0.015;
const PULSE_SCALE_MULTIPLIER = 0.25;
const SLOW_PULSE_FREQUENCY = 0.005;
const SLOW_PULSE_SCALE_BASE = 1.8;
const SLOW_PULSE_SCALE_MULTIPLIER = 0.4;
const UPCOMING_GROUP_PULSE_FREQUENCY = 0.012;

// Radius Constants
const MIN_BASE_RADIUS = 28;
const MAX_BASE_RADIUS = 55;
const MOBILE_BASE_RADIUS = 42;
const DESKTOP_BASE_RADIUS = 45;

// Marker Constants
const MARKER_Y_OFFSET_BASE = 25;
const MARKER_Y_OFFSET_PULSE = 10;
const MOBILE_MARKER_SIZE = 14;
const DESKTOP_MARKER_SIZE = 18;
const MARKER_BASE_OPACITY = 0.6;
const MARKER_PULSE_OPACITY = 0.4;

// Aura Constants
const AURA_RADIUS_MULTIPLIER = 1.8;
const AURA_BASE_OPACITY = 0.4;
const AURA_PULSE_OPACITY = 0.3;
const INNER_AURA_RADIUS_MULTIPLIER = 1.7;
const OUTER_AURA_RADIUS_MULTIPLIER = 3;
const AURA_OPACITY_THRESHOLD = 0.6;
const CLICKABLE_AURA_RADIUS_MULTIPLIER = 1.6;
const CLICKABLE_AURA_OPACITY = 0.3;
const CLICKABLE_AURA_LINE_WIDTH = 2;

// Approach Circle Constants
const APPROACH_CIRCLE_TIME_THRESHOLD = 0.6;
const APPROACH_CIRCLE_SCALE_THRESHOLD = 1.1;
const APPROACH_CIRCLE_NEXT_OPACITY = 0.9;
const APPROACH_CIRCLE_NORMAL_OPACITY = 0.6;
const MOBILE_APPROACH_LINE_WIDTH = 4;
const DESKTOP_APPROACH_LINE_WIDTH = 5;
const MOBILE_NORMAL_LINE_WIDTH = 2;
const DESKTOP_NORMAL_LINE_WIDTH = 3;
const APPROACH_SHADOW_BLUR = 15;

// Gradient Constants
const GRADIENT_OFFSET_MULTIPLIER = 0.4;
const GRADIENT_RADIUS_MULTIPLIER = 1.2;
const GRADIENT_BRIGHTNESS_VALUES = [150, 80, -80];
const GRADIENT_STOP_POSITIONS = [0, 0.3, 0.7, 1];

// Highlight Constants
const HIGHLIGHT_OFFSET_MULTIPLIER = 0.3;
const HIGHLIGHT_RADIUS_MULTIPLIER = 0.6;
const HIGHLIGHT_OPACITY = 0.7;
const HIGHLIGHT_POSITION_OFFSET = 0.2;
const HIGHLIGHT_SIZE_MULTIPLIER = 0.4;

// Border Constants
const NEXT_SEQUENCE_BORDER_WIDTH = 8;
const NEXT_SEQUENCE_OUTER_BORDER_WIDTH = 3;
const NEXT_SEQUENCE_OUTER_RADIUS_MULTIPLIER = 1.15;
const NORMAL_BORDER_WIDTH = 3;
const BORDER_BRIGHTNESS_ADJUSTMENT = 120;
const BORDER_SHADOW_BLUR = 8;
const BORDER_OPACITY_BASE = 0.7;
const BORDER_PULSE_MULTIPLIER = 0.3;
const BORDER_SHADOW_BLUR_NEXT = 40;

// Inner Circle Constants
const INNER_RADIUS_MULTIPLIER = 0.6;
const INNER_CIRCLE_OPACITY = 0.9;
const INNER_GRADIENT_BRIGHTNESS_VALUES = [220, 120, 50];
const INNER_GRADIENT_STOP_POSITIONS = [0, 0.5, 1];
const INNER_FALLBACK_BRIGHTNESS = 60;

// Sparkle Constants
const SPARKLE_COUNT = 3;
const SPARKLE_ANGLE_MULTIPLIER = 0.66;
const SPARKLE_TIME_MULTIPLIER = 0.01;
const SPARKLE_RADIUS_MULTIPLIER = 0.7;
const SPARKLE_BASE_OPACITY = 0.3;
const SPARKLE_PULSE_MULTIPLIER = 0.2;
const SPARKLE_PULSE_FREQUENCY = 0.02;
const SPARKLE_SIZE = 2;

// Font Constants
const MOBILE_BASE_FONT_SIZE = 22;
const DESKTOP_BASE_FONT_SIZE = 28;
const FONT_FAMILY = "Arial, sans-serif";
const TEXT_OPACITY_MULTIPLIER = 1.5;
const DISC_RADIUS_MULTIPLIER = 0.7;

// Next Sequence Text Constants
const NEXT_SEQUENCE_DISC_OPACITY = 0.8;
const NEXT_SEQUENCE_TEXT_OPACITY = 1.0;

// Normal Text Constants
const FOCUS_GROUP_DISC_OPACITY = 0.5;
const NON_FOCUS_GROUP_DISC_OPACITY = 0.25;
const FOCUS_GROUP_TEXT_OPACITY = 0.7;
const NON_FOCUS_GROUP_TEXT_OPACITY = 0.4;
const TEXT_DISC_BACKGROUND_OPACITY = 0.7;

function buildShapePath(
  ctx: CanvasRenderingContext2D,
  shape: number,
  x: number,
  y: number,
  radius: number
) {
  ctx.beginPath();
  switch (shape) {
    default:
    case 0:
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      break;
    case 1:
      drawDiamond(ctx, x, y, radius);
      break;
    case 2:
      drawHexagon(ctx, x, y, radius);
      break;
  }
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  ctx.moveTo(x, y - radius);
  ctx.lineTo(x + radius, y);
  ctx.lineTo(x, y + radius);
  ctx.lineTo(x - radius, y);
  ctx.closePath();
}

function drawHexagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number
) {
  const angleStep = Math.PI / 3;

  ctx.moveTo(x + radius, y);

  for (let i = 1; i < 6; i++) {
    const angle = i * angleStep;
    const pointX = x + Math.cos(angle) * radius;
    const pointY = y + Math.sin(angle) * radius;
    ctx.lineTo(pointX, pointY);
  }

  ctx.closePath();
}

/**
 * Draws a single clickable point (a circle) on the canvas.
 * This function handles all visual aspects of the point, including its
 * appearance animation, hit/miss feedback, auras, and number display.
 * @param ctx - The canvas 2D rendering context.
 * @param point - The clickable point object to draw.
 * @param currentTime - The current time in the song, in milliseconds.
 * @param nextPoint - The next point in the sequence, used for certain visual cues.
 * @param appearTime - The time window for a point to appear before its hit time.
 * @param hitWindow - The time window around a point's hit time where it can be clicked.
 * @param nextGroupId - The ID of the group that is next in the sequence.
 * @param nextGroupNumber - The number of the group that is next in the sequence.
 * @param isMobile - A boolean indicating if the game is running on a mobile device.
 * @param performanceMode - A boolean indicating if performance mode is enabled.
 * @param nextEffectId - A mutable ref to track the ID for the next visual effect.
 * @param visualEffectsRef - A mutable ref to the object holding all visual effects.
 */
export const drawCircle = (
  ctx: CanvasRenderingContext2D,
  point: ClickablePoint,
  currentTime: number,
  nextPoint: ClickablePoint | null,
  appearTime: number,
  hitWindow: number,
  nextGroupId: string | undefined,
  nextGroupNumber: number | undefined,
  isMobile: boolean,
  performanceMode: boolean,
  nextEffectId: MutableRefObject<number>,
  visualEffectsRef: MutableRefObject<VisualEffects>
) => {
  let {
    time,
    number,
    groupNumber,
    wasClicked,
    color,
    isClickable,
    isNextInSequence,
    groupId,
  } = point;
  const { clickTime } = point;
  const belongsToNextGroup = groupId === nextGroupId;

  const shape = point.groupNumber % 3;

  const canvas = ctx.canvas;
  const x = point.x * canvas.width;
  const y = point.y * canvas.height;

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return;
  }
  const isHighQuality = !performanceMode;

  if (!belongsToNextGroup) {
    color = adjustColor(color, { desaturation: DESATURATION_NON_FOCUS, brightness: BRIGHTNESS_REDUCTION_NON_FOCUS });
  }

  const timeDiff = time - currentTime;
  const responsiveScale = Math.min(
    Math.max(canvas.width / (isMobile ? MOBILE_CANVAS_DIVISOR : DESKTOP_CANVAS_DIVISOR), MIN_RESPONSIVE_SCALE),
    MAX_RESPONSIVE_SCALE
  );

  // Fora da tela, exceto para a animação de "hit" que pode se estender um pouco
  if (
    timeDiff > appearTime ||
    timeDiff < -(hitWindow + FADE_OUT_MISS_DURATION)
  ) {
    if (
      !(
        wasClicked &&
        clickTime &&
        currentTime >= time &&
        currentTime < time + FADE_OUT_HIT_DURATION
      )
    ) {
      return;
    }
  }

  let opacity = 1;
  let scale = 1;
  let approachScale = 1;
  let pulse = 0;

  // Fase 1: Animação de aproximação (sempre acontece, mesmo com clique antecipado)
  if (timeDiff > 0) {
    const progress = 1 - timeDiff / appearTime;
    if (isMobile) {
      // Animação mobile: mais rápida, direta e com bolha maior
      opacity = Math.max(MOBILE_MIN_OPACITY, progress);
      scale = MOBILE_SCALE_BASE + progress * MOBILE_SCALE_MULTIPLIER;
    } else {
      opacity = DESKTOP_MIN_OPACITY + progress * DESKTOP_OPACITY_MULTIPLIER;
      scale = DESKTOP_SCALE_BASE + progress * DESKTOP_SCALE_MULTIPLIER;
    }
    approachScale = APPROACH_SCALE_BASE - progress * APPROACH_SCALE_REDUCTION;
  }

  // Fase 2: Lógica PÓS-HIT (após o tempo da batida t=0)
  // Esta seção sobrepõe a opacidade/escala da Fase 1 quando necessário.
  let hitAnimationProgress = -1;
  if (wasClicked) {
    if (clickTime) {
      // HIT - A animação de "sumiço" só começa DEPOIS do tempo da batida.
      if (currentTime >= time) {
        const timeSinceBeat = currentTime - time;
        if (timeSinceBeat < FADE_OUT_HIT_DURATION) {
          hitAnimationProgress = timeSinceBeat / FADE_OUT_HIT_DURATION;
          // Use an ease-out curve for a snappier feel
          const easedProgress = 1 - Math.pow(1 - hitAnimationProgress, 4);

          opacity = 1 - Math.pow(hitAnimationProgress, 2);
          scale = 1 + easedProgress * HIT_SCALE_EXPANSION;
          approachScale = 1;
        } else {
          opacity = 0;
        }
      }
      // Se currentTime < time, a animação da Fase 1 continua, que é o correto.
    } else {
      // MISS - A animação de "sumiço" começa após a janela de acerto.
      const timeAfterHitWindow = Math.abs(timeDiff) - hitWindow;
      if (timeAfterHitWindow > 0) {
        const fadeProgress = timeAfterHitWindow / FADE_OUT_MISS_DURATION;
        opacity = MISS_OPACITY_REDUCTION * (1 - fadeProgress);
        scale = MISS_SCALE_FACTOR;
        approachScale = 1;
      } else {
        const fadeProgress = Math.abs(timeDiff) / hitWindow;
        opacity = 1 - fadeProgress * MISS_OPACITY_REDUCTION;
        scale = 1 + fadeProgress * FADE_PROGRESS_SCALE_FACTOR;
      }
    }
  } else if (timeDiff <= 0) {
    // Ainda na janela de acerto, mas não foi clicada
    const fadeProgress = Math.abs(timeDiff) / hitWindow;
    opacity = Math.max(0, 1 - fadeProgress * MISS_OPACITY_REDUCTION);
    scale = 1 + fadeProgress * FADE_PROGRESS_SCALE_FACTOR;
  }

  if (opacity <= 0.01) return;

  const baseOpacity = opacity;

  // Reduz a opacidade e o brilho de grupos que não são o próximo
  const groupFocusMultiplier =
    belongsToNextGroup || isNextInSequence ? GROUP_FOCUS_MULTIPLIER_ACTIVE : GROUP_FOCUS_MULTIPLIER_INACTIVE;
  opacity *= groupFocusMultiplier;

  // Pulsação especial para próximo na sequência
  if (isNextInSequence) {
    pulse = (Math.sin(currentTime * PULSE_FREQUENCY) + 1) * 0.5;
    scale *= 1 + pulse * PULSE_SCALE_MULTIPLIER;
  }

  // Raio base maior para mobile para facilitar o clique.
  const baseRadius = Math.max(
    MIN_BASE_RADIUS,
    Math.min(MAX_BASE_RADIUS, (isMobile ? MOBILE_BASE_RADIUS : DESKTOP_BASE_RADIUS) * responsiveScale)
  );
  const hitRadius = baseRadius * scale;
  const approachRadius = hitRadius * approachScale;

  ctx.save();

  const isFirstOfUpcomingGroup =
    nextGroupNumber !== undefined &&
    point.groupNumber === nextGroupNumber + 1 &&
    point.number === 1 &&
    !wasClicked;

  if (isHighQuality && isFirstOfUpcomingGroup) {
    const pulse = (Math.sin(currentTime * UPCOMING_GROUP_PULSE_FREQUENCY) + 1) * 0.5;
    const yOffset = -(hitRadius + MARKER_Y_OFFSET_BASE + pulse * MARKER_Y_OFFSET_PULSE);
    const markerSize = isMobile ? MOBILE_MARKER_SIZE : DESKTOP_MARKER_SIZE;

    ctx.save();
    ctx.globalAlpha = opacity * (MARKER_BASE_OPACITY + pulse * MARKER_PULSE_OPACITY);
    ctx.fillStyle = "#FFD700";
    ctx.shadowColor = "#FFD700";
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.moveTo(x - markerSize, y + yOffset);
    ctx.lineTo(x, y + yOffset + markerSize);
    ctx.lineTo(x + markerSize, y + yOffset);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // AURA LENTA PARA O PRIMEIRO PONTO DO PRÓXIMO GRUPO
  const isFirstOfNextGroup =
    belongsToNextGroup && number === 1 && !isNextInSequence && !wasClicked;
  if (isHighQuality && isFirstOfNextGroup) {
    const slowPulse = (Math.sin(currentTime * SLOW_PULSE_FREQUENCY) + 1) * 0.5; // Pulso mais lento
    const auraRadius = hitRadius * (SLOW_PULSE_SCALE_BASE + slowPulse * SLOW_PULSE_SCALE_MULTIPLIER);
    const gradient = ctx.createRadialGradient(
      x,
      y,
      hitRadius,
      x,
      y,
      auraRadius
    );
    gradient.addColorStop(0, "rgba(255, 255, 255, 0.3)");
    gradient.addColorStop(0.7, "rgba(255, 255, 255, 0.1)");
    gradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.globalAlpha = (AURA_BASE_OPACITY + slowPulse * AURA_PULSE_OPACITY) * opacity;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, auraRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Destaque especial para próximo na sequência (AURA REFORÇADA)
  if (isHighQuality && isNextInSequence && opacity > AURA_OPACITY_THRESHOLD) {
    // Aura interna, mais sólida
    ctx.globalAlpha = (AURA_OPACITY_THRESHOLD + pulse * 0.2) * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * INNER_AURA_RADIUS_MULTIPLIER, 0, Math.PI * 2);
    const innerGradient = ctx.createRadialGradient(
      x,
      y,
      hitRadius,
      x,
      y,
      hitRadius * INNER_AURA_RADIUS_MULTIPLIER
    );
    innerGradient.addColorStop(0, "rgba(255, 215, 0, 0.6)");
    innerGradient.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = innerGradient;
    ctx.fill();

    // Aura externa, mais suave e ampla
    ctx.globalAlpha = (AURA_PULSE_OPACITY + pulse * 0.2) * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * OUTER_AURA_RADIUS_MULTIPLIER, 0, Math.PI * 2);
    const outerGradient = ctx.createRadialGradient(
      x,
      y,
      hitRadius,
      x,
      y,
      hitRadius * OUTER_AURA_RADIUS_MULTIPLIER
    );
    outerGradient.addColorStop(0.5, "rgba(255, 215, 0, 0.3)");
    outerGradient.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = outerGradient;
    ctx.fill();
  } else if (
    isHighQuality &&
    isClickable &&
    opacity > AURA_BASE_OPACITY &&
    belongsToNextGroup
  ) {
    // Indicação sutil para outros pontos clicáveis DO MESMO GRUPO
    ctx.globalAlpha = CLICKABLE_AURA_OPACITY * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * CLICKABLE_AURA_RADIUS_MULTIPLIER, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = CLICKABLE_AURA_LINE_WIDTH;
    ctx.stroke();
  }

  // Approach circle - só aparece quando necessário
  if (timeDiff > 0 && timeDiff < appearTime * APPROACH_CIRCLE_TIME_THRESHOLD && approachScale > APPROACH_CIRCLE_SCALE_THRESHOLD) {
    ctx.globalAlpha = opacity * (isNextInSequence ? APPROACH_CIRCLE_NEXT_OPACITY : APPROACH_CIRCLE_NORMAL_OPACITY);
    ctx.beginPath();
    ctx.arc(x, y, approachRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isNextInSequence ? "#ffd700" : color;
    if (isNextInSequence) {
      ctx.lineWidth = isMobile ? MOBILE_APPROACH_LINE_WIDTH : DESKTOP_APPROACH_LINE_WIDTH;
      if (isHighQuality) {
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = APPROACH_SHADOW_BLUR;
      }
    } else {
      ctx.lineWidth = isMobile ? MOBILE_NORMAL_LINE_WIDTH : DESKTOP_NORMAL_LINE_WIDTH;
    }
    ctx.stroke();
    if (isHighQuality) {
      ctx.shadowBlur = 0;
    }
  }

  // Círculo principal com gradiente 3D mais bonito
  if (isHighQuality) {
    const mainGradient = ctx.createRadialGradient(
      x - hitRadius * GRADIENT_OFFSET_MULTIPLIER,
      y - hitRadius * GRADIENT_OFFSET_MULTIPLIER,
      0,
      x,
      y,
      hitRadius * GRADIENT_RADIUS_MULTIPLIER
    );
    mainGradient.addColorStop(GRADIENT_STOP_POSITIONS[0], adjustColor(color, { brightness: GRADIENT_BRIGHTNESS_VALUES[0] }));
    mainGradient.addColorStop(GRADIENT_STOP_POSITIONS[1], adjustColor(color, { brightness: GRADIENT_BRIGHTNESS_VALUES[1] }));
    mainGradient.addColorStop(GRADIENT_STOP_POSITIONS[2], color);
    mainGradient.addColorStop(GRADIENT_STOP_POSITIONS[3], adjustColor(color, { brightness: GRADIENT_BRIGHTNESS_VALUES[2] }));
    ctx.fillStyle = mainGradient;
  } else {
    ctx.fillStyle = color;
  }

  ctx.globalAlpha = opacity;
  buildShapePath(ctx, shape, x, y, hitRadius);
  ctx.fill();

  // Efeito de flash no acerto para feedback visual claro
  if (hitAnimationProgress >= 0 && hitAnimationProgress < 0.6) {
    const flashProgress = hitAnimationProgress / 0.6;
    ctx.save();
    // O flash é mais visível no início e desaparece
    ctx.globalAlpha = opacity * (1 - flashProgress);
    ctx.strokeStyle = "#FFFFFF";
    // A borda começa grossa e brilhante e afina rapidamente
    ctx.lineWidth = 2 + 8 * (1 - flashProgress);
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = 25;
    ctx.globalCompositeOperation = "lighter";
    buildShapePath(ctx, shape, x, y, hitRadius);
    ctx.stroke();
    ctx.restore();
  }

  // Reflexo brilhante no topo (só para o grupo focado)
  if (isHighQuality && belongsToNextGroup) {
    const highlightGradient = ctx.createRadialGradient(
      x - hitRadius * HIGHLIGHT_OFFSET_MULTIPLIER,
      y - hitRadius * HIGHLIGHT_OFFSET_MULTIPLIER,
      0,
      x - hitRadius * HIGHLIGHT_OFFSET_MULTIPLIER,
      y - hitRadius * HIGHLIGHT_OFFSET_MULTIPLIER,
      hitRadius * HIGHLIGHT_RADIUS_MULTIPLIER
    );
    highlightGradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
    highlightGradient.addColorStop(0.5, "rgba(255, 255, 255, 0.3)");
    highlightGradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.globalAlpha = opacity * HIGHLIGHT_OPACITY;
    ctx.beginPath();
    ctx.arc(
      x - hitRadius * HIGHLIGHT_POSITION_OFFSET,
      y - hitRadius * HIGHLIGHT_POSITION_OFFSET,
      hitRadius * HIGHLIGHT_SIZE_MULTIPLIER,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = highlightGradient;
    ctx.fill();
  }

  // Borda com efeito de brilho
  ctx.globalAlpha = opacity;
  buildShapePath(ctx, shape, x, y, hitRadius);

  if (isHighQuality && isNextInSequence && opacity > AURA_OPACITY_THRESHOLD) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = NEXT_SEQUENCE_BORDER_WIDTH;
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = BORDER_SHADOW_BLUR_NEXT;
    ctx.stroke();

    // Borda externa dourada pulsante
    ctx.globalAlpha = opacity * (BORDER_OPACITY_BASE + pulse * BORDER_PULSE_MULTIPLIER);
    buildShapePath(ctx, shape, x, y, hitRadius * NEXT_SEQUENCE_OUTER_RADIUS_MULTIPLIER);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = NEXT_SEQUENCE_OUTER_BORDER_WIDTH;
    ctx.stroke();
  } else {
    ctx.strokeStyle = adjustColor(color, { brightness: BORDER_BRIGHTNESS_ADJUSTMENT });
    ctx.lineWidth = NORMAL_BORDER_WIDTH;
    if (isHighQuality) {
      ctx.shadowColor = color;
      ctx.shadowBlur = BORDER_SHADOW_BLUR;
    }
    ctx.stroke();
  }
  if (isHighQuality) {
    ctx.shadowBlur = 0;
  }

  // Círculo interno com gradiente
  const innerRadius = hitRadius * INNER_RADIUS_MULTIPLIER;
  if (isHighQuality) {
    const innerGradient = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      innerRadius
    );
    innerGradient.addColorStop(INNER_GRADIENT_STOP_POSITIONS[0], adjustColor(color, { brightness: INNER_GRADIENT_BRIGHTNESS_VALUES[0] }));
    innerGradient.addColorStop(
      INNER_GRADIENT_STOP_POSITIONS[1],
      adjustColor(color, { brightness: INNER_GRADIENT_BRIGHTNESS_VALUES[1] })
    );
    innerGradient.addColorStop(INNER_GRADIENT_STOP_POSITIONS[2], adjustColor(color, { brightness: INNER_GRADIENT_BRIGHTNESS_VALUES[2] }));
    ctx.fillStyle = innerGradient;
  } else {
    ctx.fillStyle = adjustColor(color, { brightness: INNER_FALLBACK_BRIGHTNESS });
  }

  ctx.globalAlpha = opacity * INNER_CIRCLE_OPACITY;
  buildShapePath(ctx, shape, x, y, innerRadius);
  ctx.fill();

  // Pequenos detalhes brilhantes (apenas para o grupo focado)
  if (isHighQuality && belongsToNextGroup) {
    for (let i = 0; i < SPARKLE_COUNT; i++) {
      const angle =
        (currentTime * SPARKLE_TIME_MULTIPLIER + i * Math.PI * SPARKLE_ANGLE_MULTIPLIER) % (Math.PI * 2);
      const sparkleX = x + Math.cos(angle) * hitRadius * SPARKLE_RADIUS_MULTIPLIER;
      const sparkleY = y + Math.sin(angle) * hitRadius * SPARKLE_RADIUS_MULTIPLIER;

      ctx.globalAlpha =
        opacity * (SPARKLE_BASE_OPACITY + Math.sin(currentTime * SPARKLE_PULSE_FREQUENCY + i) * SPARKLE_PULSE_MULTIPLIER);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, SPARKLE_SIZE, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Números - visíveis para todos os grupos, com hierarquia visual.
  if (baseOpacity > 0.15) {
    const baseFontSize = isMobile ? MOBILE_BASE_FONT_SIZE : DESKTOP_BASE_FONT_SIZE;
    const fontSize = Math.floor(baseFontSize * scale * responsiveScale);

    ctx.font = `bold ${fontSize}px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textOpacity = Math.min(1, opacity * TEXT_OPACITY_MULTIPLIER);

    if (isNextInSequence) {
      // Destaque MÁXIMO para o próximo número da sequência
      const discRadius = fontSize * DISC_RADIUS_MULTIPLIER;
      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_DISC_OPACITY;
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = textOpacity * NEXT_SEQUENCE_TEXT_OPACITY;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    } else {
      // Estilo para todos os outros números visíveis (menos destaque)
      const discRadius = fontSize * DISC_RADIUS_MULTIPLIER;
      const discOpacity = belongsToNextGroup ? FOCUS_GROUP_DISC_OPACITY : NON_FOCUS_GROUP_DISC_OPACITY;

      // Disco de fundo para legibilidade
      ctx.globalAlpha = textOpacity * discOpacity;
      ctx.fillStyle = `rgba(255, 255, 255, ${TEXT_DISC_BACKGROUND_OPACITY})`;
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, Math.PI * 2);
      ctx.fill();

      // Número em preto
      const numberOpacity = belongsToNextGroup ? FOCUS_GROUP_TEXT_OPACITY : NON_FOCUS_GROUP_TEXT_OPACITY;
      ctx.globalAlpha = textOpacity * numberOpacity;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    }
  }

  ctx.restore();

  // Removed ambient particles for better performance
};
