import { GenerationSettings } from '@/lib/types/game-canvas-types';

/**
 * Enhanced Global Position Manager for rhythm game notes.
 * Creates smooth, playable patterns with better flow and reduced erratic movement.
 * Uses improved flow-based positioning with better spacing and continuity.
 * Distances are now calculated based on normalized music time and beat differences.
 */
export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private readonly TIME_WINDOW = 3500;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.5;
  private MIN_SPACING: number;
  private GROUP_SPACING: number;
  private readonly MAX_POSITIONS_CACHE = 60;
  private readonly MARGIN_MULTIPLIER = 1.0;
  private readonly DEFAULT_MAX_TRIES = 100;
  private readonly MARGIN_DOUBLE = 2;
  private readonly TIME_DISTANCE_RATIO = 0.0002;
  private readonly MIN_DISTANCE_MULTIPLIER = 2;
  private readonly BASE_MIN_DISTANCE = 0.08;
  private readonly TIME_NORMALIZATION_FACTOR = 1000;
  private readonly BEAT_DISTANCE_WEIGHT = 0.6;
  private readonly TIME_DISTANCE_WEIGHT = 0.4;
  private lastGroupTime = 0;
  private anchorPoint: { x: number; y: number };
  private lastPosition: { x: number; y: number };
  private anchorCooldown = 0;
  private lastGroupShape: string | null = null;

  private currentFlow: { x: number; y: number } = { x: 0, y: 0 };
  private flowStrength: number;
  private flowDamping: number;
  private flowChangeRate = 0.12;
  private flowMomentum = 0.95;

  private spiralAngle = 0;
  private spiralRadius = 0.22;
  private spiralSpeed = 0.6;
  private spiralCenter: { x: number; y: number };

  private currentPattern: 'flow' | 'spiral' | 'wave' | 'orbit' = 'flow';
  private patternTimer = 0;
  private patternDuration = 10000;
  private transitionProgress = 0;
  private lastPatternPosition: { x: number; y: number } = { x: 0.5, y: 0.5 };

  private totalMusicTime = 0;
  private musicStartTime = 0;
  private beatInterval = 500;


  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number,
    settings: GenerationSettings
  ) {
    this.MIN_SPACING = settings.minSpacing;
    this.GROUP_SPACING = settings.groupSpacing;
    this.flowStrength = settings.flowStrength;
    this.flowDamping = settings.flowDamping;
    this.anchorPoint = { ...this.DEFAULT_POSITION };
    this.lastPosition = { ...this.DEFAULT_POSITION };
    this.spiralCenter = { x: 0.5, y: 0.5 };

    // Ajustar constantes baseado na dificuldade (removido código não utilizado)

    const angle = this.rng() * Math.PI * 2;
    this.currentFlow.x = Math.cos(angle) * this.flowStrength;
    this.currentFlow.y = Math.sin(angle) * this.flowStrength;
  }

  setMusicDuration(duration: number): void {
    this.totalMusicTime = duration;
  }

  setMusicStartTime(startTime: number): void {
    this.musicStartTime = startTime;
  }

  setBeatInterval(interval: number): void {
    this.beatInterval = interval;
  }

  private normalizeTime(time: number): number {
    if (this.totalMusicTime <= 0) return 0;
    return (time - this.musicStartTime) / this.totalMusicTime;
  }

  private calculateTimeBasedDistance(time1: number, time2: number): number {
    const normalizedTime1 = this.normalizeTime(time1);
    const normalizedTime2 = this.normalizeTime(time2);
    const timeDiff = Math.abs(normalizedTime1 - normalizedTime2);

    // Melhorar cálculo de distância baseado em beats
    const beatDiff = Math.abs(time1 - time2) / this.beatInterval;
    const totalBeats =
      this.totalMusicTime > 0 ? this.totalMusicTime / this.beatInterval : 100;
    const normalizedBeatDiff = beatDiff / totalBeats;

    // Combinar distâncias com pesos adaptativos
    const timeWeight = 0.7; // Maior peso para tempo normalizado
    const beatWeight = 0.3;
    const combinedDistance =
      timeDiff * timeWeight + normalizedBeatDiff * beatWeight;

    // Aplicar escala adaptativa baseada na duração da música
    const adaptiveScale =
      this.totalMusicTime > 0
        ? Math.min(1.5, Math.max(0.3, this.totalMusicTime / 240000)) // 4 minutos como referência
        : 1.0;

    const scaledDistance =
      Math.max(combinedDistance, this.MIN_DISTANCE_MULTIPLIER * 0.1) *
      adaptiveScale;

    return scaledDistance * this.TIME_DISTANCE_RATIO * 100; // Multiplicar por 100 para manter escala adequada
  }

  private calculateNormalizedMinDistance(time1: number, time2: number): number {
    const timeDiffMs = Math.abs(time1 - time2);

    // Normalizar pela duração total da música (0-100%)
    const musicProgressDiff =
      this.totalMusicTime > 0
        ? timeDiffMs / this.totalMusicTime
        : timeDiffMs / this.TIME_NORMALIZATION_FACTOR;

    // Calcular diferença em beats normalizados
    const beatDiff = timeDiffMs / this.beatInterval;
    const totalBeats = this.totalMusicTime / this.beatInterval;
    const normalizedBeatDiff =
      totalBeats > 0 ? beatDiff / totalBeats : beatDiff / 100;

    // Componente baseado no progresso da música (0-100%)
    const progressComponent = musicProgressDiff * this.TIME_DISTANCE_WEIGHT;
    const beatComponent =
      Math.min(normalizedBeatDiff, 0.2) * this.BEAT_DISTANCE_WEIGHT;

    // Fator combinado proporcional ao tempo total
    const combinedFactor = progressComponent + beatComponent;

    // Escala de distância adaptativa baseada na duração da música
    const adaptiveScale =
      this.totalMusicTime > 0
        ? Math.min(2.0, Math.max(0.5, this.totalMusicTime / 180000)) // 3 minutos como referência
        : 1.0;

    const scaledDistance =
      this.BASE_MIN_DISTANCE * adaptiveScale * (1 + combinedFactor * 2);

    return Math.max(scaledDistance, this.MIN_SPACING);
  }

  register(x: number, y: number, time: number): void {
    this.positions.push({ x, y, time });
    this.positions.sort((a, b) => a.time - b.time);
    if (this.positions.length > this.MAX_POSITIONS_CACHE) {
      this.positions = this.positions.slice(-this.MAX_POSITIONS_CACHE);
    }
    const last = this.positions[this.positions.length - 1];
    if (last) {
      this.lastPosition = { x: last.x, y: last.y };
      this.lastPatternPosition = { x: last.x, y: last.y };
    }
  }

  setLastGroupShape(shape: string): void {
    this.lastGroupShape = shape;
  }

  getLastGroupShape(): string | null {
    return this.lastGroupShape;
  }

  valid(x: number, y: number, time: number): boolean {
    if (!this.isWithinBounds(x, y)) return false;
    return !this.hasCollision(x, y, time);
  }

  private isWithinBounds(x: number, y: number): boolean {
    const safeMargin = this.margin * this.MARGIN_MULTIPLIER;
    const deadZoneRadius = 0.12; // Reduzido para 12% centrais da tela
    
    // Verificação da zona morta central (menor)
    const distanceFromCenter = Math.hypot(x - 0.5, y - 0.5);
    if (distanceFromCenter < deadZoneRadius) {
      return false;
    }

    // Verificação das margens (usar toda a área disponível)
    return (
      x >= safeMargin &&
      x <= 1 - safeMargin &&
      y >= safeMargin &&
      y <= 1 - safeMargin
    );
  }

  private hasCollision(x: number, y: number, time: number): boolean {
    const isNewGroup = Math.abs(time - this.lastGroupTime) > this.TIME_WINDOW;
    if (isNewGroup) {
      this.lastGroupTime = time;
    }
    
    // Verificação de colisão mais permissiva para usar toda a área
    return this.positions.some(p => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return false;
      const distance = Math.hypot(x - p.x, y - p.y);

      const normalizedMinDistance = this.calculateNormalizedMinDistance(
        time,
        p.time
      );
      const timeRatio = 1 - timeDiff / this.TIME_WINDOW;

      // Reduzir distâncias mínimas para permitir mais distribuição
      const baseRequiredDistance = isNewGroup
        ? this.GROUP_SPACING * 1.2 // Reduzido de 1.5 para 1.2
        : Math.max(
            normalizedMinDistance * Math.pow(timeRatio, this.DISTANCE_DECAY),
            this.MIN_SPACING * 1.3 // Reduzido de 2 para 1.3
          );
      
      // Remover fator adicional para centro - permitir mais distribuição
      const requiredDistance = baseRequiredDistance;
      return distance < requiredDistance;
    });
  }

  find(
    time: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    // Estratégia 1: Distribuição uniforme em toda a área (evitando só o centro pequeno)
    for (let i = 0; i < maxTries * 0.7; i++) {
      let x, y;
      
      // Gerar posições completamente aleatórias em toda a área
      do {
        x = this.rng();
        y = this.rng();
      } while (Math.hypot(x - 0.5, y - 0.5) < 0.12); // Zona morta menor

      if (this.valid(x, y, time)) {
        return { x, y };
      }
    }

    // Estratégia 2: Distribuição em setores para garantir cobertura total
    for (let i = 0; i < maxTries * 0.2; i++) {
      // Dividir em 9 setores (3x3 grid, excluindo centro)
      const sectors = [
        {x: 0.25, y: 0.25}, {x: 0.5, y: 0.25}, {x: 0.75, y: 0.25},
        {x: 0.25, y: 0.5},                     {x: 0.75, y: 0.5},
        {x: 0.25, y: 0.75}, {x: 0.5, y: 0.75}, {x: 0.75, y: 0.75}
      ];
      
      const sector = sectors[Math.floor(this.rng() * sectors.length)];
      const x = sector.x + (this.rng() - 0.5) * 0.4; // ±20% de variação
      const y = sector.y + (this.rng() - 0.5) * 0.4;

      if (this.valid(x, y, time)) {
        return { x, y };
      }
    }

    // Estratégia 3: Fallback com posições aleatórias seguras
    const safeZones = [
      { centerX: 0.2, centerY: 0.2, radius: 0.15 },
      { centerX: 0.8, centerY: 0.2, radius: 0.15 },
      { centerX: 0.2, centerY: 0.8, radius: 0.15 },
      { centerX: 0.8, centerY: 0.8, radius: 0.15 },
      { centerX: 0.5, centerY: 0.1, radius: 0.1 },
      { centerX: 0.5, centerY: 0.9, radius: 0.1 },
      { centerX: 0.1, centerY: 0.5, radius: 0.1 },
      { centerX: 0.9, centerY: 0.5, radius: 0.1 }
    ];
    
    for (const zone of safeZones) {
      const angle = this.rng() * 2 * Math.PI;
      const radius = this.rng() * zone.radius;
      const x = zone.centerX + Math.cos(angle) * radius;
      const y = zone.centerY + Math.sin(angle) * radius;
      
      if (this.valid(x, y, time)) {
        return { x, y };
      }
    }

    // Último recurso: posição aleatória nos cantos
    const corners = [
      { x: 0.15, y: 0.15 },
      { x: 0.85, y: 0.15 },
      { x: 0.15, y: 0.85 },
      { x: 0.85, y: 0.85 }
    ];
    const randomCorner = corners[Math.floor(this.rng() * corners.length)];
    return randomCorner;
  }

  private calculateMinSpacing(x: number, y: number, time: number): number {
    if (this.positions.length === 0) return Infinity;
    return Math.min(
      ...this.positions.map(p => {
        const timeDiff = Math.abs(time - p.time);
        if (timeDiff >= this.TIME_WINDOW) return Infinity;
        return Math.hypot(x - p.x, y - p.y);
      })
    );
  }
}
