import { GenerationSettings } from "@/lib/shared/types";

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
  private readonly MIN_SPACING: number;
  private readonly GROUP_SPACING: number;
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
    const totalBeats = this.totalMusicTime > 0 ? this.totalMusicTime / this.beatInterval : 100;
    const normalizedBeatDiff = beatDiff / totalBeats;
    
    // Combinar distâncias com pesos adaptativos
    const timeWeight = 0.7; // Maior peso para tempo normalizado
    const beatWeight = 0.3;
    const combinedDistance = (timeDiff * timeWeight + normalizedBeatDiff * beatWeight);
    
    // Aplicar escala adaptativa baseada na duração da música
    const adaptiveScale = this.totalMusicTime > 0 
      ? Math.min(1.5, Math.max(0.3, this.totalMusicTime / 240000)) // 4 minutos como referência
      : 1.0;
    
    const scaledDistance = Math.max(combinedDistance, this.MIN_DISTANCE_MULTIPLIER * 0.1) * adaptiveScale;
    
    return scaledDistance * this.TIME_DISTANCE_RATIO * 100; // Multiplicar por 100 para manter escala adequada
  }

  private calculateNormalizedMinDistance(time1: number, time2: number): number {
    const timeDiffMs = Math.abs(time1 - time2);
    
    // Normalizar pela duração total da música (0-100%)
    const musicProgressDiff = this.totalMusicTime > 0 
      ? timeDiffMs / this.totalMusicTime 
      : timeDiffMs / this.TIME_NORMALIZATION_FACTOR;
    
    // Calcular diferença em beats normalizados
    const beatDiff = timeDiffMs / this.beatInterval;
    const totalBeats = this.totalMusicTime / this.beatInterval;
    const normalizedBeatDiff = totalBeats > 0 ? beatDiff / totalBeats : beatDiff / 100;
    
    // Componente baseado no progresso da música (0-100%)
    const progressComponent = musicProgressDiff * this.TIME_DISTANCE_WEIGHT;
    const beatComponent = Math.min(normalizedBeatDiff, 0.2) * this.BEAT_DISTANCE_WEIGHT;
    
    // Fator combinado proporcional ao tempo total
    const combinedFactor = progressComponent + beatComponent;
    
    // Escala de distância adaptativa baseada na duração da música
    const adaptiveScale = this.totalMusicTime > 0 
      ? Math.min(2.0, Math.max(0.5, this.totalMusicTime / 180000)) // 3 minutos como referência
      : 1.0;
    
    const scaledDistance = this.BASE_MIN_DISTANCE * adaptiveScale * (1 + combinedFactor * 2);
    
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

  valid(x: number, y: number, time: number, minDist: number): boolean {
    if (!this.isWithinBounds(x, y)) return false;
    return !this.hasCollision(x, y, time, minDist);
  }

  private isWithinBounds(x: number, y: number): boolean {
    const safeMargin = this.margin * this.MARGIN_MULTIPLIER;
    return (
      x >= safeMargin &&
      x <= 1 - safeMargin &&
      y >= safeMargin &&
      y <= 1 - safeMargin
    );
  }

  private hasCollision(
    x: number,
    y: number,
    time: number,
    minDist: number
  ): boolean {
    const isNewGroup = Math.abs(time - this.lastGroupTime) > this.TIME_WINDOW;
    if (isNewGroup) {
      this.lastGroupTime = time;
    }
    return this.positions.some((p) => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return false;
      const distance = Math.hypot(x - p.x, y - p.y);
      
      const normalizedMinDistance = this.calculateNormalizedMinDistance(time, p.time);
      const timeRatio = 1 - timeDiff / this.TIME_WINDOW;
      
      const requiredDistance = isNewGroup
        ? this.GROUP_SPACING
        : Math.max(
            normalizedMinDistance * Math.pow(timeRatio, this.DISTANCE_DECAY),
            this.MIN_SPACING
          );
      return distance < requiredDistance;
    });
  }

  private updateFlow(time: number): void {
    this.patternTimer += 16;
    
    if (this.patternTimer > this.patternDuration) {
      this.patternTimer = 0;
      this.transitionProgress = 0;
      const patterns: Array<'flow' | 'spiral' | 'wave' | 'orbit'> = ['flow', 'spiral', 'wave', 'orbit'];
      const oldPattern = this.currentPattern;
      this.currentPattern = patterns[Math.floor(this.rng() * patterns.length)];
      
      if (this.currentPattern !== oldPattern) {
        this.lastPatternPosition = { ...this.lastPosition };
      }
      
      if (this.currentPattern === 'spiral' || this.currentPattern === 'orbit') {
        this.spiralCenter.x = 0.35 + this.rng() * 0.3;
        this.spiralCenter.y = 0.35 + this.rng() * 0.3;
        this.spiralAngle = this.rng() * Math.PI * 2;
      }
    }

    this.transitionProgress = Math.min(1, this.transitionProgress + 0.02);

    switch (this.currentPattern) {
      case 'flow':
        if (this.rng() < this.flowChangeRate) {
          const angleChange = (this.rng() - 0.5) * 0.3;
          const currentAngle = Math.atan2(this.currentFlow.y, this.currentFlow.x);
          const newAngle = currentAngle + angleChange;
          const newFlowX = Math.cos(newAngle) * this.flowStrength;
          const newFlowY = Math.sin(newAngle) * this.flowStrength;
          
          this.currentFlow.x = this.currentFlow.x * this.flowMomentum + newFlowX * (1 - this.flowMomentum);
          this.currentFlow.y = this.currentFlow.y * this.flowMomentum + newFlowY * (1 - this.flowMomentum);
        }
        break;
        
      case 'spiral':
        this.spiralAngle += this.spiralSpeed * 0.08;
        this.spiralRadius = 0.18 + Math.sin(time * 0.0008) * 0.08;
        break;
        
      case 'wave':
        const waveAngle = time * 0.0015;
        const waveFlowX = Math.sin(waveAngle) * this.flowStrength;
        const waveFlowY = Math.cos(waveAngle * 0.8) * this.flowStrength * 0.7;
        
        this.currentFlow.x = this.currentFlow.x * 0.7 + waveFlowX * 0.3;
        this.currentFlow.y = this.currentFlow.y * 0.7 + waveFlowY * 0.3;
        break;
        
      case 'orbit':
        this.spiralAngle += this.spiralSpeed * 0.06;
        this.spiralRadius = 0.16 + Math.sin(time * 0.001) * 0.06;
        break;
    }

    this.currentFlow.x *= this.flowDamping;
    this.currentFlow.y *= this.flowDamping;
  }

  private generatePatternPosition(time: number): { x: number; y: number } {
    const basePos = this.lastPatternPosition;
    
    switch (this.currentPattern) {
      case 'spiral':
        const spiralPos = {
          x: this.spiralCenter.x + Math.cos(this.spiralAngle) * this.spiralRadius,
          y: this.spiralCenter.y + Math.sin(this.spiralAngle) * this.spiralRadius
        };
        return this.blendPositions(basePos, spiralPos, this.transitionProgress);
        
      case 'orbit':
        const orbitPos = {
          x: this.spiralCenter.x + Math.cos(this.spiralAngle) * this.spiralRadius,
          y: this.spiralCenter.y + Math.sin(this.spiralAngle) * this.spiralRadius
        };
        return this.blendPositions(basePos, orbitPos, this.transitionProgress);
        
      case 'wave':
      case 'flow':
      default:
        const flowPos = {
          x: basePos.x + this.currentFlow.x,
          y: basePos.y + this.currentFlow.y
        };
        
        const randomOffset = 0.04;
        const finalPos = {
          x: flowPos.x + (this.rng() - 0.5) * randomOffset,
          y: flowPos.y + (this.rng() - 0.5) * randomOffset
        };
        
        return finalPos;
    }
  }

  private blendPositions(
    pos1: { x: number; y: number },
    pos2: { x: number; y: number },
    blend: number
  ): { x: number; y: number } {
    const t = this.smoothStep(blend);
    return {
      x: pos1.x * (1 - t) + pos2.x * t,
      y: pos1.y * (1 - t) + pos2.y * t
    };
  }

  private smoothStep(t: number): number {
    return t * t * (3 - 2 * t);
  }

  find(
    time: number,
    minDist: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    this.updateFlow(time);

    for (let i = 0; i < maxTries * 0.7; i++) {
      const pos = this.generatePatternPosition(time);
      
      pos.x = Math.max(this.margin, Math.min(1 - this.margin, pos.x));
      pos.y = Math.max(this.margin, Math.min(1 - this.margin, pos.y));

      if (this.valid(pos.x, pos.y, time, minDist)) {
        return pos;
      }
    }

    return this.findSafePositionEnhanced(time, minDist);
  }

  private findSafePositionEnhanced(time: number, minDist: number): { x: number; y: number } {
    const flowCenter = {
      x: this.lastPosition.x + this.currentFlow.x * 0.5,
      y: this.lastPosition.y + this.currentFlow.y * 0.5
    };
    
    const candidates = [
      flowCenter,
      { x: 0.5, y: 0.5 },
      { x: 0.3, y: 0.3 },
      { x: 0.7, y: 0.3 },
      { x: 0.3, y: 0.7 },
      { x: 0.7, y: 0.7 },
      { x: 0.5, y: 0.3 },
      { x: 0.5, y: 0.7 },
      { x: 0.3, y: 0.5 },
      { x: 0.7, y: 0.5 }
    ];

    for (const candidate of candidates) {
      for (let attempt = 0; attempt < 3; attempt++) {
        const variation = attempt * 0.05;
        const angle = this.rng() * Math.PI * 2;
        const testPos = {
          x: Math.max(this.margin, Math.min(1 - this.margin, 
            candidate.x + Math.cos(angle) * variation)),
          y: Math.max(this.margin, Math.min(1 - this.margin, 
            candidate.y + Math.sin(angle) * variation))
        };
        
        if (this.valid(testPos.x, testPos.y, time, minDist)) {
          return testPos;
        }
      }
    }

    return this.DEFAULT_POSITION;
  }

  private calculateMinSpacing(x: number, y: number, time: number): number {
    if (this.positions.length === 0) return Infinity;
    return Math.min(
      ...this.positions.map((p) => {
        const timeDiff = Math.abs(time - p.time);
        if (timeDiff >= this.TIME_WINDOW) return Infinity;
        return Math.hypot(x - p.x, y - p.y);
      })
    );
  }
}
