import { GenerationSettings } from '@/lib/types/game-canvas-types';

/**
 * Enhanced Global Position Manager for rhythm game notes.
 * Creates smooth, playable patterns with better flow and reduced erratic movement.
 * Uses improved flow-based positioning with better spacing and continuity.
 * Distances are now calculated based on normalized music time and beat differences.
 */
export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private temporaryObstacles: { x: number; y: number; radius: number }[] = [];
  private readonly TIME_WINDOW = 3500;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.8;
  private MIN_SPACING: number;
  private GROUP_SPACING: number;
  private readonly MAX_POSITIONS_CACHE = 60;
  private readonly MARGIN_MULTIPLIER = 1.0;
  private readonly DEFAULT_MAX_TRIES = 100;
  private readonly MARGIN_DOUBLE = 2;
  private readonly TIME_DISTANCE_RATIO = 0.00035;
  private readonly MIN_DISTANCE_MULTIPLIER = 1.8;
  private readonly BASE_MIN_DISTANCE = 0.06;
  private readonly MAX_DISTANCE_CAP = 0.25;
  private readonly TIME_NORMALIZATION_FACTOR = 1000;
  private readonly BEAT_DISTANCE_WEIGHT = 0.7;
  private readonly TIME_DISTANCE_WEIGHT = 0.3;
  private readonly PROXIMITY_THRESHOLD = 0.15;
  private readonly SMOOTH_TRANSITION_FACTOR = 0.85;
  private lastGroupTime = 0;
  private anchorPoint: { x: number; y: number };
  private lastPosition: { x: number; y: number };
  private anchorCooldown = 0;
  private lastGroupShape: string | null = null;

  private grid: { x: number; y: number; occupiedUntil: number }[] = [];
  private gridInitialized = false;

  private currentFlow: { x: number; y: number } = { x: 0, y: 0 };
  private flowStrength: number;
  private flowDamping: number;
  private flowChangeRate = 0.08;
  private flowMomentum = 0.98;

  private spiralAngle = 0;
  private spiralRadius = 0.15;
  private spiralSpeed = 0.4;
  private spiralCenter: { x: number; y: number };

  private currentPattern: 'flow' | 'predictable' | 'smooth' = 'predictable';
  private patternTimer = 0;
  private patternDuration = 15000;
  private transitionProgress = 0;
  private lastPatternPosition: { x: number; y: number } = { x: 0.5, y: 0.5 };
  private movementDirection = 0;
  private movementMomentum = 0.92;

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

    this.initializeGrid();
  }

  private initializeGrid(): void {
    if (this.gridInitialized) return;
    const gridX = this.isMobile ? 3 : 5;
    const gridY = this.isMobile ? 4 : 6;
    for (let i = 1; i < gridX; i++) {
      for (let j = 1; j < gridY; j++) {
        this.grid.push({ x: i / gridX, y: j / gridY, occupiedUntil: 0 });
      }
    }
    this.gridInitialized = true;
  }

  private getGridPoint(time: number): { x: number; y: number } | null {
    const availablePoints = this.grid.filter(p => p.occupiedUntil < time);
    if (availablePoints.length === 0) {
      this.grid.forEach(
        p => (p.occupiedUntil = Math.min(p.occupiedUntil, time))
      );
      return null;
    }
    const point =
      availablePoints[Math.floor(this.rng() * availablePoints.length)];
    point.occupiedUntil = time + this.TIME_WINDOW / 2;
    return point;
  }

  addTemporaryObstacles(
    obstacles: { x: number; y: number; radius: number }[]
  ): void {
    this.temporaryObstacles = obstacles;
  }

  clearTemporaryObstacles(): void {
    this.temporaryObstacles = [];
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

    const beatDiff = Math.abs(time1 - time2) / this.beatInterval;
    const totalBeats =
      this.totalMusicTime > 0 ? this.totalMusicTime / this.beatInterval : 100;
    const normalizedBeatDiff = beatDiff / totalBeats;

    const timeWeight = 0.7;
    const beatWeight = 0.3;
    const combinedDistance =
      timeDiff * timeWeight + normalizedBeatDiff * beatWeight;

    const adaptiveScale =
      this.totalMusicTime > 0
        ? Math.min(1.5, Math.max(0.3, this.totalMusicTime / 240000))
        : 1.0;

    const scaledDistance =
      Math.max(combinedDistance, this.MIN_DISTANCE_MULTIPLIER * 0.1) *
      adaptiveScale;

    return scaledDistance * this.TIME_DISTANCE_RATIO * 100;
  }

  private calculateNormalizedMinDistance(time1: number, time2: number): number {
    const timeDiffMs = Math.abs(time1 - time2);

    if (timeDiffMs === 0) return this.MIN_SPACING;

    const musicProgressDiff =
      this.totalMusicTime > 0
        ? timeDiffMs / this.totalMusicTime
        : timeDiffMs / this.TIME_NORMALIZATION_FACTOR;

    const beatDiff = timeDiffMs / this.beatInterval;
    const totalBeats =
      this.totalMusicTime > 0 ? this.totalMusicTime / this.beatInterval : 100;
    const normalizedBeatDiff =
      totalBeats > 0 ? beatDiff / totalBeats : beatDiff / 100;

    const progressComponent = musicProgressDiff * this.TIME_DISTANCE_WEIGHT;
    const beatComponent =
      Math.min(normalizedBeatDiff, 0.25) * this.BEAT_DISTANCE_WEIGHT;

    const combinedFactor = progressComponent + beatComponent;

    const adaptiveScale =
      this.totalMusicTime > 0
        ? Math.min(1.8, Math.max(0.6, this.totalMusicTime / 200000))
        : 1.0;

    let baseDistance = this.BASE_MIN_DISTANCE * adaptiveScale;

    if (timeDiffMs < this.PROXIMITY_THRESHOLD * 1000) {
      const proximityFactor =
        1 - timeDiffMs / (this.PROXIMITY_THRESHOLD * 1000);
      baseDistance *= 0.7 + proximityFactor * 0.3;
    }

    const timeDistanceMultiplier =
      Math.log1p(timeDiffMs / 100) * this.SMOOTH_TRANSITION_FACTOR;
    const scaledDistance =
      baseDistance * (1 + combinedFactor * 1.5 + timeDistanceMultiplier * 0.3);

    const finalDistance = Math.min(
      Math.max(scaledDistance, this.MIN_SPACING),
      this.MAX_DISTANCE_CAP
    );

    return finalDistance;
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
    const deadZoneRadius = 0.1;

    const distanceFromCenter = Math.hypot(x - 0.5, y - 0.5);
    if (distanceFromCenter < deadZoneRadius) {
      return false;
    }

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

    for (const p of this.temporaryObstacles) {
      const distance = Math.hypot(x - p.x, y - p.y);
      if (distance < p.radius) {
        return true;
      }
    }

    return this.positions.some(p => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return false;
      const distance = Math.hypot(x - p.x, y - p.y);

      const normalizedMinDistance = this.calculateNormalizedMinDistance(
        time,
        p.time
      );
      const timeRatio = Math.max(0.1, 1 - timeDiff / this.TIME_WINDOW);

      let baseRequiredDistance: number;
      if (isNewGroup) {
        baseRequiredDistance = this.GROUP_SPACING;
      } else {
        const timeBasedDistance =
          normalizedMinDistance * Math.pow(timeRatio, this.DISTANCE_DECAY);
        const smoothedDistance = Math.max(
          timeBasedDistance,
          this.MIN_SPACING * 0.8
        );

        if (timeDiff < this.PROXIMITY_THRESHOLD * 1000) {
          const proximityBonus =
            (this.PROXIMITY_THRESHOLD * 1000 - timeDiff) /
            (this.PROXIMITY_THRESHOLD * 1000);
          baseRequiredDistance =
            smoothedDistance * (0.6 + proximityBonus * 0.4);
        } else {
          baseRequiredDistance = smoothedDistance;
        }
      }

      const requiredDistance = Math.min(
        baseRequiredDistance,
        this.MAX_DISTANCE_CAP
      );
      return distance < requiredDistance;
    });
  }

  find(
    time: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    const gridPoint = this.getGridPoint(time);
    if (gridPoint && this.valid(gridPoint.x, gridPoint.y, time)) {
      return gridPoint;
    }

    const predictablePosition = this.generatePredictablePosition(time);
    if (this.valid(predictablePosition.x, predictablePosition.y, time)) {
      return predictablePosition;
    }

    for (let i = 0; i < maxTries; i++) {
      const smoothPosition = this.generateSmoothPosition(time, i / maxTries);
      if (this.valid(smoothPosition.x, smoothPosition.y, time)) {
        return smoothPosition;
      }
    }

    const safePositions = [
      { x: 0.3, y: 0.3 },
      { x: 0.7, y: 0.3 },
      { x: 0.3, y: 0.7 },
      { x: 0.7, y: 0.7 },
      { x: 0.5, y: 0.2 },
      { x: 0.5, y: 0.8 },
      { x: 0.2, y: 0.5 },
      { x: 0.8, y: 0.5 },
    ];
    return safePositions[Math.floor(this.rng() * safePositions.length)];
  }

  private generatePredictablePosition(time: number): { x: number; y: number } {
    const timeFactor = (time % 10000) / 10000;

    if (this.positions.length === 0) {
      return { x: 0.4 + this.rng() * 0.2, y: 0.4 + this.rng() * 0.2 };
    }

    const lastPos = this.lastPosition;
    const centerPull = 0.3;
    const momentum = 0.7;

    this.movementDirection += (this.rng() - 0.5) * 0.2;
    this.movementDirection *= this.movementMomentum;

    const targetX =
      lastPos.x * momentum +
      (0.5 + Math.cos(this.movementDirection) * 0.15) * (1 - momentum);
    const targetY =
      lastPos.y * momentum +
      (0.5 + Math.sin(this.movementDirection) * 0.15) * (1 - momentum);

    const x = Math.max(this.margin * 2, Math.min(1 - this.margin * 2, targetX));
    const y = Math.max(this.margin * 2, Math.min(1 - this.margin * 2, targetY));

    return { x, y };
  }

  private generateSmoothPosition(
    time: number,
    iteration: number
  ): { x: number; y: number } {
    if (this.positions.length === 0) {
      return { x: 0.5, y: 0.4 };
    }

    const lastPos = this.lastPosition;
    const distance = 0.08 + iteration * 0.02;
    const angleStep = (Math.PI / 4) * (1 - iteration * 0.5);

    let angle;
    if (this.positions.length > 1) {
      const prevPos = this.positions[this.positions.length - 2];
      const currentAngle = Math.atan2(
        lastPos.y - prevPos.y,
        lastPos.x - prevPos.x
      );
      angle = currentAngle + (this.rng() - 0.5) * angleStep;
    } else {
      angle = this.rng() * Math.PI * 2;
    }

    const x = lastPos.x + Math.cos(angle) * distance;
    const y = lastPos.y + Math.sin(angle) * distance;

    return {
      x: Math.max(this.margin * 2, Math.min(1 - this.margin * 2, x)),
      y: Math.max(this.margin * 2, Math.min(1 - this.margin * 2, y)),
    };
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
