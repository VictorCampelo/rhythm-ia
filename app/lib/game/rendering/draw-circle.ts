import type { ClickablePoint } from "../../shared/types";
import { adjustColor } from "../../utils/colors";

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
  performanceMode: boolean
) => {
  let {
    time,
    number,
    groupNumber,
    wasClicked,
    color,
    noteType,
    intensity,
    isGroupComplete,
    isClickable,
    isNextInSequence,
    groupId,
  } = point;
  const { clickTime } = point;
  const belongsToNextGroup = groupId === nextGroupId;

  const canvas = ctx.canvas;
  const x = point.x * canvas.width;
  const y = point.y * canvas.height;

  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return;
  }
  const isHighQuality = !performanceMode;

  if (!belongsToNextGroup) {
    color = adjustColor(color, { desaturation: 0.7, brightness: -20 });
  }

  const timeDiff = time - currentTime;
  const responsiveScale = Math.min(
    Math.max(canvas.width / (isMobile ? 400 : 800), 0.7),
    1.5
  );
  const fadeOutMissDuration = 800;
  const fadeOutHitDuration = 500;

  // Fora da tela, exceto para a animação de "hit" que pode se estender um pouco
  if (
    timeDiff > appearTime ||
    timeDiff < -(hitWindow + fadeOutMissDuration)
  ) {
    if (
      !(
        wasClicked &&
        clickTime &&
        currentTime >= time &&
        currentTime < time + fadeOutHitDuration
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
      opacity = Math.max(0.3, progress);
      scale = 0.6 + progress * 0.4;
    } else {
      opacity = 0.2 + progress * 0.8;
      scale = 0.3 + progress * 0.7;
    }
    approachScale = 2.5 - progress * 1.5;
  }

  // Fase 2: Lógica PÓS-HIT (após o tempo da batida t=0)
  // Esta seção sobrepõe a opacidade/escala da Fase 1 quando necessário.
  if (wasClicked) {
    if (clickTime) {
      // HIT - A animação de "sumiço" só começa DEPOIS do tempo da batida.
      if (currentTime >= time) {
        const timeSinceBeat = currentTime - time;
        if (timeSinceBeat < fadeOutHitDuration) {
          const fadeProgress = timeSinceBeat / fadeOutHitDuration;
          opacity = 1 - fadeProgress;
          scale = 1 + fadeProgress * 0.5; // Efeito de expansão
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
        const fadeProgress = timeAfterHitWindow / fadeOutMissDuration;
        opacity = 0.5 * (1 - fadeProgress);
        scale = 1.1;
        approachScale = 1;
      } else {
        const fadeProgress = Math.abs(timeDiff) / hitWindow;
        opacity = 1 - fadeProgress * 0.5;
        scale = 1 + fadeProgress * 0.1;
      }
    }
  } else if (timeDiff <= 0) {
    // Ainda na janela de acerto, mas não foi clicada
    const fadeProgress = Math.abs(timeDiff) / hitWindow;
    opacity = Math.max(0, 1 - fadeProgress * 0.5);
    scale = 1 + fadeProgress * 0.1;
  }

  if (opacity <= 0.01) return;

  // Reduz a opacidade e o brilho de grupos que não são o próximo
  const groupFocusMultiplier =
    belongsToNextGroup || isNextInSequence ? 1.0 : 0.4;
  opacity *= groupFocusMultiplier;

  // Pulsação especial para próximo na sequência
  if (isNextInSequence) {
    pulse = (Math.sin(currentTime * 0.015) + 1) * 0.5;
    scale *= 1 + pulse * 0.25;
  }

  // Raio base maior para mobile para facilitar o clique.
  const baseRadius = Math.max(
    28,
    Math.min(55, (isMobile ? 42 : 45) * responsiveScale)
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
    const pulse = (Math.sin(currentTime * 0.012) + 1) * 0.5;
    const yOffset = -(hitRadius + 25 + pulse * 10);
    const markerSize = isMobile ? 14 : 18;

    ctx.save();
    ctx.globalAlpha = opacity * (0.6 + pulse * 0.4);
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
    const slowPulse = (Math.sin(currentTime * 0.005) + 1) * 0.5; // Pulso mais lento
    const auraRadius = hitRadius * (1.8 + slowPulse * 0.4);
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

    ctx.globalAlpha = (0.4 + slowPulse * 0.3) * opacity;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, auraRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Destaque especial para próximo na sequência (AURA REFORÇADA)
  if (isHighQuality && isNextInSequence && opacity > 0.6) {
    // Aura interna, mais sólida
    ctx.globalAlpha = (0.6 + pulse * 0.2) * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * 1.7, 0, Math.PI * 2);
    const innerGradient = ctx.createRadialGradient(
      x,
      y,
      hitRadius,
      x,
      y,
      hitRadius * 1.7
    );
    innerGradient.addColorStop(0, "rgba(255, 215, 0, 0.6)");
    innerGradient.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = innerGradient;
    ctx.fill();

    // Aura externa, mais suave e ampla
    ctx.globalAlpha = (0.3 + pulse * 0.2) * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * 3, 0, Math.PI * 2);
    const outerGradient = ctx.createRadialGradient(
      x,
      y,
      hitRadius,
      x,
      y,
      hitRadius * 3
    );
    outerGradient.addColorStop(0.5, "rgba(255, 215, 0, 0.3)");
    outerGradient.addColorStop(1, "rgba(255, 215, 0, 0)");
    ctx.fillStyle = outerGradient;
    ctx.fill();
  } else if (
    isHighQuality &&
    isClickable &&
    opacity > 0.4 &&
    belongsToNextGroup
  ) {
    // Indicação sutil para outros pontos clicáveis DO MESMO GRUPO
    ctx.globalAlpha = 0.3 * opacity;
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * 1.6, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Approach circle - só aparece quando necessário
  if (timeDiff > 0 && timeDiff < appearTime * 0.6 && approachScale > 1.1) {
    ctx.globalAlpha = opacity * (isNextInSequence ? 0.9 : 0.6);
    ctx.beginPath();
    ctx.arc(x, y, approachRadius, 0, Math.PI * 2);
    ctx.strokeStyle = isNextInSequence ? "#ffd700" : color;
    if (isNextInSequence) {
      ctx.lineWidth = isMobile ? 4 : 5;
      if (isHighQuality) {
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = 15;
      }
    } else {
      ctx.lineWidth = isMobile ? 2 : 3;
    }
    ctx.stroke();
    if (isHighQuality) {
      ctx.shadowBlur = 0;
    }
  }

  // Círculo principal com gradiente 3D mais bonito
  if (isHighQuality) {
    const mainGradient = ctx.createRadialGradient(
      x - hitRadius * 0.4,
      y - hitRadius * 0.4,
      0,
      x,
      y,
      hitRadius * 1.2
    );
    mainGradient.addColorStop(0, adjustColor(color, { brightness: 150 }));
    mainGradient.addColorStop(0.3, adjustColor(color, { brightness: 80 }));
    mainGradient.addColorStop(0.7, color);
    mainGradient.addColorStop(1, adjustColor(color, { brightness: -80 }));
    ctx.fillStyle = mainGradient;
  } else {
    ctx.fillStyle = color;
  }

  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.arc(x, y, hitRadius, 0, Math.PI * 2);
  ctx.fill();

  // Reflexo brilhante no topo (só para o grupo focado)
  if (isHighQuality && belongsToNextGroup) {
    const highlightGradient = ctx.createRadialGradient(
      x - hitRadius * 0.3,
      y - hitRadius * 0.3,
      0,
      x - hitRadius * 0.3,
      y - hitRadius * 0.3,
      hitRadius * 0.6
    );
    highlightGradient.addColorStop(0, "rgba(255, 255, 255, 0.8)");
    highlightGradient.addColorStop(0.5, "rgba(255, 255, 255, 0.3)");
    highlightGradient.addColorStop(1, "rgba(255, 255, 255, 0)");

    ctx.globalAlpha = opacity * 0.7;
    ctx.beginPath();
    ctx.arc(
      x - hitRadius * 0.2,
      y - hitRadius * 0.2,
      hitRadius * 0.4,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = highlightGradient;
    ctx.fill();
  }

  // Borda com efeito de brilho
  ctx.globalAlpha = opacity;
  ctx.beginPath();
  ctx.arc(x, y, hitRadius, 0, Math.PI * 2);

  if (isHighQuality && isNextInSequence && opacity > 0.6) {
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 8;
    ctx.shadowColor = "#FFFFFF";
    ctx.shadowBlur = 35;
    ctx.stroke();

    // Borda externa dourada pulsante
    ctx.globalAlpha = opacity * (0.7 + pulse * 0.3);
    ctx.beginPath();
    ctx.arc(x, y, hitRadius * 1.15, 0, Math.PI * 2);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 3;
    ctx.stroke();
  } else {
    ctx.strokeStyle = adjustColor(color, { brightness: 120 });
    ctx.lineWidth = 3;
    if (isHighQuality) {
      ctx.shadowColor = color;
      ctx.shadowBlur = 8;
    }
    ctx.stroke();
  }
  if (isHighQuality) {
    ctx.shadowBlur = 0;
  }

  // Círculo interno com gradiente
  const innerRadius = hitRadius * 0.6;
  if (isHighQuality) {
    const innerGradient = ctx.createRadialGradient(
      x,
      y,
      0,
      x,
      y,
      innerRadius
    );
    innerGradient.addColorStop(0, adjustColor(color, { brightness: 200 }));
    innerGradient.addColorStop(
      0.5,
      adjustColor(color, { brightness: 100 })
    );
    innerGradient.addColorStop(1, adjustColor(color, { brightness: 30 }));
    ctx.fillStyle = innerGradient;
  } else {
    ctx.fillStyle = adjustColor(color, { brightness: 60 });
  }

  ctx.globalAlpha = opacity * 0.9;
  ctx.beginPath();
  ctx.arc(x, y, innerRadius, 0, Math.PI * 2);
  ctx.fill();

  // Pequenos detalhes brilhantes (apenas para o grupo focado)
  if (isHighQuality && belongsToNextGroup) {
    for (let i = 0; i < 3; i++) {
      const angle =
        (currentTime * 0.01 + i * Math.PI * 0.66) % (Math.PI * 2);
      const sparkleX = x + Math.cos(angle) * hitRadius * 0.7;
      const sparkleY = y + Math.sin(angle) * hitRadius * 0.7;

      ctx.globalAlpha =
        opacity * (0.3 + Math.sin(currentTime * 0.02 + i) * 0.2);
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(sparkleX, sparkleY, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Números - visíveis para todos os grupos, com hierarquia visual.
  if (!wasClicked && opacity > 0.1) {
    const baseFontSize = isMobile ? 22 : 28;
    const fontSize = Math.floor(baseFontSize * scale * responsiveScale);

    ctx.font = `bold ${fontSize}px Arial, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const textOpacity = Math.min(1, opacity * 1.5);

    if (isNextInSequence) {
      // Destaque MÁXIMO para o próximo número da sequência
      const discRadius = fontSize * 0.7;
      ctx.globalAlpha = textOpacity * 0.8;
      ctx.fillStyle = "rgba(255, 255, 255, 0.8)";
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = textOpacity;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    } else {
      // Estilo para todos os outros números visíveis (menos destaque)
      const discRadius = fontSize * 0.7;
      const discOpacity = belongsToNextGroup ? 0.5 : 0.25;

      // Disco de fundo para legibilidade
      ctx.globalAlpha = textOpacity * discOpacity;
      ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
      ctx.beginPath();
      ctx.arc(x, y, discRadius, 0, Math.PI * 2);
      ctx.fill();

      // Número em preto
      const numberOpacity = belongsToNextGroup ? 0.7 : 0.4;
      ctx.globalAlpha = textOpacity * numberOpacity;
      ctx.fillStyle = "#000000";
      ctx.fillText(number.toString(), x, y);
    }
  }

  ctx.restore();
};
