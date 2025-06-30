"use client";

import type React from "react";
import { useEffect, useRef, useCallback, useState } from "react";
import type { GameState } from "../lib/game-state";
import type { ClickablePoint } from "../lib/shared/types";
import type { MusicPlayer } from "../lib/music-player";

interface GameCanvasProps {
  gameState: GameState | null;
  musicPlayer: MusicPlayer | null;
  isPlaying: boolean;
  isMobile?: boolean;
  combo: number;
  performanceMode?: boolean;
}

interface FeedbackText {
  id: number;
  text: string;
  x: number;
  y: number;
  life: number;
  opacity: number;
  color: string;
  size: number;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  opacity: number;
  color: string;
  size: number;
}

interface Shockwave {
  id: number;
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  color: string;
}

interface TravelingParticle {
  id: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  speed: number;
  color: string;
}

interface FlashEffect {
  life: number;
  maxLife: number;
  opacity: number;
  color: string;
}

interface AmbientParticle {
  id: number;
  originX: number;
  originY: number;
  radius: number;
  angle: number;
  speed: number;
  life: number;
  opacity: number;
  color: string;
  size: number;
}

export default function GameCanvas({
  gameState,
  musicPlayer,
  isPlaying,
  isMobile = false,
  combo = 0,
  performanceMode = false,
}: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const [feedbackTexts, setFeedbackTexts] = useState<FeedbackText[]>([]);
  const nextFeedbackId = useRef(0);
  const mousePosRef = useRef({ x: 0, y: 0 });

  const adjustColor = useCallback(
    (
      hexColor: string,
      options: { brightness?: number; desaturation?: number }
    ) => {
      const { brightness = 0, desaturation = 0 } = options;
      const hex = hexColor.replace("#", "");
      const clamp = (val: number) => Math.max(0, Math.min(255, val));

      let r = clamp(Number.parseInt(hex.slice(0, 2), 16) + brightness);
      let g = clamp(Number.parseInt(hex.slice(2, 4), 16) + brightness);
      let b = clamp(Number.parseInt(hex.slice(4, 6), 16) + brightness);

      if (desaturation > 0) {
        const gray = r * 0.3 + g * 0.59 + b * 0.11;
        const desat = Math.min(1, Math.max(0, desaturation));
        r = clamp(r * (1 - desat) + gray * desat);
        g = clamp(g * (1 - desat) + gray * desat);
        b = clamp(b * (1 - desat) + gray * desat);
      }

      const toHex = (val: number) =>
        Math.round(val).toString(16).padStart(2, "0");
      return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
    },
    []
  );

  // Usar useRef para gerenciar efeitos visuais e evitar re-renderizações
  const visualEffectsRef = useRef<{
    texts: FeedbackText[];
    particles: Particle[];
    shockwaves: Shockwave[];
    ambientParticles: AmbientParticle[];
    travelingParticles: TravelingParticle[];
    flash: FlashEffect | null;
  }>({
    texts: [],
    particles: [],
    shockwaves: [],
    ambientParticles: [],
    travelingParticles: [],
    flash: null,
  });
  const nextEffectId = useRef(0);

  const drawCircle = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      point: ClickablePoint,
      currentTime: number,
      nextPoint: ClickablePoint | null,
      appearTime: number,
      hitWindow: number,
      nextGroupId: string | undefined,
      nextGroupNumber: number | undefined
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
    },
    [isMobile, adjustColor, performanceMode]
  );

  const drawGroupConnections = useCallback(
    (
      ctx: CanvasRenderingContext2D,
      points: ClickablePoint[],
      currentTime: number,
      appearTime: number,
      hitWindow: number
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

        const pulse = (Math.sin(currentTime * 0.008) + 1) * 0.5;

        if (isHighQuality && isNextGroup) {
          ctx.shadowColor = groupColor;
          ctx.shadowBlur = 25;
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
                adjustColor(groupColor, { brightness: 150 })
              );
              gradient.addColorStop(0.5, groupColor);
              gradient.addColorStop(
                1,
                adjustColor(groupColor, { brightness: 150 })
              );
              ctx.strokeStyle = gradient;
            } else {
              ctx.strokeStyle = groupColor;
            }
            ctx.lineWidth = isMobile ? 4 : 5;
            ctx.globalAlpha = 0.7 + pulse * 0.3;
          } else {
            ctx.strokeStyle = `${groupColor}80`; // 50% opacity
            ctx.lineWidth = isMobile ? 2 : 3;
            ctx.globalAlpha = 0.5;
          }
          ctx.stroke();

          // Spawn traveling particles
          if (isHighQuality && isNextGroup && Math.random() > 0.92) {
            visualEffectsRef.current.travelingParticles.push({
              id: nextEffectId.current++,
              startX: currentPx.x,
              startY: currentPx.y,
              endX: nextPx.x,
              endY: nextPx.y,
              progress: 0,
              speed: 0.02 + Math.random() * 0.02,
              color: "#FFFFFF",
            });
          }
        }
        // Reset composite operation and shadow
        if (isHighQuality) {
          ctx.globalCompositeOperation = "source-over";
          ctx.shadowBlur = 0;
        }
      });

      ctx.restore();
    },
    [isMobile, adjustColor, performanceMode]
  );

  const showHitEffect = useCallback(
    (result: {
      accuracy: string;
      color: string;
      x: number;
      y: number;
      isPerfect: boolean;
    }) => {
      const { accuracy, color, x, y, isPerfect } = result;
      const canvas = canvasRef.current;
      if (!canvas) return;

      // Only show text feedback in performance mode
      if (performanceMode) {
        visualEffectsRef.current.texts.push({
          id: nextFeedbackId.current++,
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

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const texts = visualEffectsRef.current.texts;
      const particles = visualEffectsRef.current.particles;
      const shockwaves = visualEffectsRef.current.shockwaves;
      const ambientParticles = visualEffectsRef.current.ambientParticles;
      const flash = visualEffectsRef.current.flash;

      // Texto
      texts.push({
        id: nextFeedbackId.current++,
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
    },
    [isMobile, performanceMode]
  );

  const handleMouseMove = useCallback((event: MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    mousePosRef.current = { x, y };
  }, []);

  const handleCanvasClick = useCallback(
    (x: number, y: number) => {
      if (!gameState || !musicPlayer || !isPlaying) return;
      const canvas = canvasRef.current;
      if (!canvas) return;

      const currentTime = musicPlayer.getCurrentTime() * 1000;
      const result = gameState.handleClick(
        x,
        y,
        currentTime,
        canvas.width,
        canvas.height
      );

      if (result) {
        showHitEffect({
          accuracy: result.accuracy,
          color: result.noteType === "perfect" ? "#FFD700" : "blue",
          x,
          y,
          isPerfect: result.accuracy === "perfect",
        });
      }
    },
    [gameState, musicPlayer, isPlaying, showHitEffect]
  );

  const triggerSpaceClick = useCallback(() => {
    handleCanvasClick(mousePosRef.current.x, mousePosRef.current.y);
  }, [handleCanvasClick]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      handleCanvasClick(x, y);
    },
    [handleCanvasClick]
  );

  const handleTouch = useCallback(
    (event: React.TouchEvent<HTMLCanvasElement>) => {
      event.preventDefault();
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        const canvas = canvasRef.current;
        if (!canvas) return;
        const rect = canvas.getBoundingClientRect();
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        handleCanvasClick(x, y);
      }
    },
    [handleCanvasClick]
  );

  const gameLoop = useCallback(() => {
    if (!gameState || !musicPlayer || !isPlaying) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const currentTime = musicPlayer.getCurrentTime() * 1000;
    const isHighQuality = !performanceMode;

    // Constantes de tempo agora vêm do GameState para garantir consistência.
    const appearTime = gameState.APPEAR_WINDOW;
    const hitWindow = gameState.OK_WINDOW;

    // 1. Limpa e desenha o fundo
    const comboPulse = Math.min(1.2, 1 + combo / 100);
    const gradient = ctx.createRadialGradient(
      canvas.width / 2,
      canvas.height / 2,
      0,
      canvas.width / 2,
      canvas.height / 2,
      Math.max(canvas.width, canvas.height) / 2
    );
    if (isHighQuality) {
      const pulseIntensity =
        (Math.sin(currentTime * 0.003) * 0.1 + 0.9) * comboPulse;
      gradient.addColorStop(0, `rgba(26, 26, 46, ${pulseIntensity})`);
      gradient.addColorStop(0.4, `rgba(22, 33, 62, ${pulseIntensity * 0.9})`);
      gradient.addColorStop(0.7, `rgba(15, 52, 96, ${pulseIntensity * 0.8})`);
      gradient.addColorStop(1, `rgba(10, 25, 47, ${pulseIntensity * 0.7})`);
    } else {
      gradient.addColorStop(0, "rgba(26, 26, 46, 1)");
      gradient.addColorStop(1, "rgba(10, 25, 47, 1)");
    }
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 2. Partículas de fundo (otimizado e mais sutil)
    if (isHighQuality) {
      const particleCount = isMobile ? 5 : 10;
      for (let i = 0; i < particleCount; i++) {
        const x = ((currentTime * 0.05 + i * 40) % (canvas.width + 100)) - 50;
        const y =
          Math.sin(currentTime * 0.001 + i) * 20 + (i * canvas.height) / 20;
        const opacity = (Math.sin(currentTime * 0.002 + i * 0.5) + 1) * 0.04; // Opacidade reduzida
        ctx.globalAlpha = opacity;
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(x, y % canvas.height, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // 3. Atualiza estado do jogo
    gameState.update(currentTime);

    // 4. Desenha elementos do jogo
    const activePoints = gameState.getActivePoints(currentTime);
    const nextPoint = gameState.getNextPoint();
    const nextGroupId = nextPoint?.groupId;
    const nextGroupNumber = nextPoint?.groupNumber;
    drawGroupConnections(ctx, activePoints, currentTime, appearTime, hitWindow);
    activePoints.forEach((point) => {
      const belongsToNextGroup = point.groupId === nextGroupId;
      drawCircle(
        ctx,
        point,
        currentTime,
        nextPoint,
        appearTime,
        hitWindow,
        nextGroupId,
        nextGroupNumber
      );

      // Spawn ambient particles for the next group
      if (
        isHighQuality &&
        point.isClickable &&
        belongsToNextGroup &&
        Math.random() > 0.95
      ) {
        const x = point.x * ctx.canvas.width;
        const y = point.y * ctx.canvas.height;
        const baseRadius = Math.max(28, Math.min(55, isMobile ? 42 : 45));
        visualEffectsRef.current.ambientParticles.push({
          id: nextEffectId.current++,
          originX: x,
          originY: y,
          radius: baseRadius * 1.2,
          angle: Math.random() * Math.PI * 2,
          speed: 0.01 + Math.random() * 0.01,
          life: 60 + Math.random() * 60, // 1-2 seconds
          opacity: 0,
          color: point.color,
          size: 1 + Math.random() * 1.5,
        });
      }
    });

    // 5. Atualiza e desenha efeitos visuais (textos, partículas, etc.)
    const {
      texts,
      particles,
      shockwaves,
      ambientParticles,
      travelingParticles,
      flash,
    } = visualEffectsRef.current;

    // Flash
    if (isHighQuality && flash) {
      flash.life--;
      if (flash.life <= 0) {
        visualEffectsRef.current.flash = null;
      } else {
        const flashOpacity = (flash.life / flash.maxLife) * flash.opacity;
        ctx.save();
        ctx.globalAlpha = flashOpacity;
        ctx.fillStyle = flash.color;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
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
      p.progress += p.speed;
      if (p.progress < 1) {
        const currentX = p.startX + (p.endX - p.startX) * p.progress;
        const currentY = p.startY + (p.endY - p.startY) * p.progress;

        ctx.save();
        const opacity = Math.sin(p.progress * Math.PI); // Fades in and out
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

    // Fever Mode Vignette
    if (isHighQuality && combo > 30) {
      const feverAmount = Math.min(1, (combo - 30) / 70); // 0 a 1, alcança o max em combo 100
      const pulse = (Math.sin(currentTime * 0.01) + 1) * 0.5;
      const alpha = (0.1 + feverAmount * 0.2) * (0.7 + pulse * 0.3);
      const gradient = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 3,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width / 2
      );
      gradient.addColorStop(0, "rgba(0, 150, 255, 0)");
      gradient.addColorStop(1, `rgba(0, 120, 220, ${alpha})`);

      ctx.save();
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    // 6. Agenda o próximo frame
    if (isPlaying) {
      animationFrameRef.current = requestAnimationFrame(gameLoop);
    }
  }, [
    gameState,
    musicPlayer,
    isPlaying,
    isMobile,
    drawGroupConnections,
    drawCircle,
    combo,
    adjustColor,
    performanceMode,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const container = canvas.parentElement;
      if (container) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
      }
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
    };
  }, []);

  useEffect(() => {
    if (isMobile) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        triggerSpaceClick();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousemove", handleMouseMove);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [isMobile, triggerSpaceClick, handleMouseMove]);

  useEffect(() => {
    if (isPlaying) {
      gameLoop();
    } else {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    }

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, gameLoop]);

  const eventHandlers = isMobile
    ? { onTouchStart: handleTouch }
    : { onClick: handleClick };

  return (
    <div
      className={`relative w-full h-full ${
        !performanceMode
          ? "bg-gradient-to-br from-purple-900/20 via-blue-900/30 to-indigo-900/40 border-2 border-gradient-to-r from-purple-500/30 to-blue-500/30 shadow-2xl backdrop-blur-sm"
          : "bg-gray-900"
      } rounded-2xl overflow-hidden`}
      style={
        !performanceMode
          ? {
              boxShadow:
                "0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.1)",
            }
          : {}
      }
    >
      {!performanceMode && (
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 via-transparent to-blue-500/5 pointer-events-none"></div>
      )}
      <canvas
        ref={canvasRef}
        className="w-full h-full cursor-pointer touch-none relative z-10"
        style={{ display: "block" }}
        {...eventHandlers}
      />
      {!performanceMode && (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-4 left-4 w-2 h-2 bg-green-400 rounded-full animate-pulse opacity-60"></div>
          <div
            className="absolute top-4 right-4 w-2 h-2 bg-blue-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "0.5s" }}
          ></div>
          <div
            className="absolute bottom-4 left-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "1s" }}
          ></div>
          <div
            className="absolute bottom-4 right-4 w-2 h-2 bg-pink-400 rounded-full animate-pulse opacity-60"
            style={{ animationDelay: "1.5s" }}
          ></div>
        </div>
      )}
    </div>
  );
}
