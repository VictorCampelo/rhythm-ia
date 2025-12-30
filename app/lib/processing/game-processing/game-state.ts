import seedrandom from 'seedrandom';
import {
  ClickablePoint,
  ClickResult,
  OnsetData,
  GenerationSettings,
  Difficulty,
} from '@/lib/types/game-canvas-types';
import { groupColor } from './colors';
import { createGroups } from './create-groups';
import {
  generateSimplePositions,
  createSimplePositionManager,
} from './simple-positions';

const AUDIO_SYNC_OFFSET_MS = 0;

export const defaultSettings: GenerationSettings = {
  minGroupSize: 2,
  maxGroupSize: 8,
  maxTimeGapMs: 400,
  minSpacing: 0.12,
  groupSpacing: 0.25,
  minDist: 0.18,
  radius: 0.3,
  angleMinDegrees: 30,
  flowStrength: 0.15,
  flowDamping: 0.9,
  groupAngleCosineThreshold: -0.3,
};

const difficultyMultipliers: Record<
  Difficulty,
  Partial<Record<keyof GenerationSettings, number>>
> = {
  easy: {
    minGroupSize: 0.7,
    maxGroupSize: 0.7,
    maxTimeGapMs: 1.6,
    minSpacing: 1.2,
    groupSpacing: 1.1,
    minDist: 1.1,
    angleMinDegrees: 1.5,
    flowStrength: 0.8,
  },
  medium: {},
  hard: {
    minGroupSize: 1.3,
    maxGroupSize: 1.3,
    maxTimeGapMs: 0.7,
    minSpacing: 0.8,
    groupSpacing: 0.9,
    minDist: 0.9,
    angleMinDegrees: 0.8,
    flowStrength: 1.2,
  },
};

// Multiplicadores para janelas de timing baseados na dificuldade
const timingMultipliers: Record<
  Difficulty,
  { perfect: number; good: number; ok: number; appear: number }
> = {
  easy: { perfect: 1.3, good: 1.2, ok: 1.1, appear: 1.1 },
  medium: { perfect: 1.0, good: 1.0, ok: 1.0, appear: 1.0 },
  hard: { perfect: 0.8, good: 0.85, ok: 0.9, appear: 0.95 },
};

export class GameState {
  private points: ClickablePoint[] = [];
  private groups: ClickablePoint[][] = [];
  private score = 0;
  private combo = 0;
  private totalHits = 0;
  private totalAttempts = 0;
  private isPaused = false;
  private hitStats = {
    perfect: 0,
    good: 0,
    ok: 0,
    early: 0,
    miss: 0,
  };
  private rng: () => number;
  private isMobile: boolean;
  private specialModeActive = false;
  private specialModeEndTime = 0;
  private specialModeActivations = 0;
  private specialModeProgress = 0;
  private consecutiveHits = 0;
  public readonly PERFECT_WINDOW: number;
  public readonly GOOD_WINDOW: number;
  public readonly OK_WINDOW: number;
  public readonly APPEAR_WINDOW: number;
  private patternLayouts: Map<string, { x: number; y: number }[]> = new Map();
  private settings: GenerationSettings;

  public onScoreUpdate?: (
    score: number,
    combo: number,
    accuracy: number
  ) => void;

  public onSpecialModeUpdate?: (
    isActive: boolean,
    timeRemaining: number
  ) => void;

  constructor(
    data: OnsetData[] | ClickablePoint[],
    isMobile = false,
    difficulty: Difficulty = 'medium'
  ) {
    this.rng = seedrandom('rhythm-game-seed');
    this.isMobile = isMobile;
    this.settings = this.getSettingsForDifficulty(difficulty);

    // Aplicar multiplicadores de timing baseado na dificuldade
    const timing = timingMultipliers[difficulty];

    if (isMobile) {
      this.PERFECT_WINDOW = Math.round(150 * timing.perfect);
      this.GOOD_WINDOW = Math.round(300 * timing.good);
      this.OK_WINDOW = Math.round(600 * timing.ok);
      this.APPEAR_WINDOW = Math.round(1200 * timing.appear);
    } else {
      this.PERFECT_WINDOW = Math.round(400 * timing.perfect);
      this.GOOD_WINDOW = Math.round(700 * timing.good);
      this.OK_WINDOW = Math.round(900 * timing.ok);
      this.APPEAR_WINDOW = Math.round(1200 * timing.appear);
    }

    if (data.length > 0 && 'x' in data[0] && 'y' in data[0]) {
      this.points = data as ClickablePoint[];

      const groupsMap: Map<string, ClickablePoint[]> = new Map();
      for (const point of this.points) {
        if (!point.groupId) continue;
        if (!groupsMap.has(point.groupId)) {
          groupsMap.set(point.groupId, []);
        }
        groupsMap.get(point.groupId)!.push(point);
      }

      this.groups = Array.from(groupsMap.values()).map(group =>
        group.sort((a, b) => a.number - b.number)
      );

      this.groups.sort((groupA, groupB) => {
        const timeA = groupA[0]?.time ?? Infinity;
        const timeB = groupB[0]?.time ?? Infinity;
        return timeA - timeB;
      });

      this.points.sort((a, b) => a.time - b.time);
    } else {
      this.generatePoints(data as OnsetData[]);
    }
  }

  private getSettingsForDifficulty(difficulty: Difficulty): GenerationSettings {
    const multipliers = difficultyMultipliers[difficulty] || {};
    const settings: GenerationSettings = { ...defaultSettings };

    for (const key in multipliers) {
      if (key in settings) {
        const settingKey = key as keyof GenerationSettings;
        const multiplier = multipliers[settingKey] as number;
        (settings as any)[settingKey] =
          (settings as any)[settingKey] * multiplier;
      }
    }

    settings.minGroupSize = Math.round(settings.minGroupSize);
    settings.maxGroupSize = Math.round(settings.maxGroupSize);

    return settings;
  }

  private generatePoints(onsetData: OnsetData[]) {
    this.patternLayouts.clear();
    this.rng = seedrandom('rhythm-game-position-seed');

    const margin = this.isMobile ? 0.12 : 0.1;
    const soundGroups = createGroups(onsetData, this.isMobile, this.settings);
    // Use simple position manager with forced sector distribution
    const simplePositionManager = createSimplePositionManager(
      margin,
      this.isMobile,
      this.rng,
      this.settings
    );

    let globalIndex = 0;
    this.groups = [];

    soundGroups.forEach((groupOnsets, groupIndex) => {
      this.rng = seedrandom(`rhythm-game-seed-group-${groupIndex}`);

      // Use simple positioning algorithm that forces screen distribution
      const groupPositions = generateSimplePositions(
        groupOnsets,
        margin,
        simplePositionManager,
        this.isMobile,
        this.rng,
        this.settings,
        groupIndex
      );
      const groupCurrentColor = groupColor(groupIndex);

      const groupPoints = groupOnsets.map((onset, localIndex) => {
        const position = groupPositions[localIndex];
        const isStream = onset.noteStyle === 'stream';

        return {
          id: `point-${globalIndex++}`,
          time: onset.time * 1000 - AUDIO_SYNC_OFFSET_MS,
          x: position.x,
          y: position.y,
          isActive: false,
          wasClicked: false,
          number: localIndex + 1,
          groupNumber: groupIndex + 1,
          groupId: `group-${groupIndex}`,
          type: 'circle' as const,
          noteType: onset.type,
          noteStyle: onset.noteStyle || 'single',
          requiredHits: isStream ? onset.subOnsets?.length : undefined,
          hits: isStream ? 0 : undefined,
          color: groupCurrentColor,
          intensity: Math.min(1, onset.strength * 2),
          spawnTime: performance.now(),
          isGroupComplete: false,
          isClickable: false,
          isNextInSequence: false,
        };
      });

      groupPoints.sort((a, b) => a.time - b.time);
      this.groups.push(groupPoints);
      this.points.push(...groupPoints);
    });

    this.points.sort((a, b) => a.time - b.time);
  }

  update(currentTime: number) {
    if (this.isPaused) return;

    // Update special mode status
    if (this.specialModeActive && currentTime > this.specialModeEndTime) {
      this.specialModeActive = false;
      this.onSpecialModeUpdate?.(false, 0);
    }

    if (this.specialModeActive) {
      const timeRemaining = Math.max(0, this.specialModeEndTime - currentTime);
      this.onSpecialModeUpdate?.(true, timeRemaining);
    }

    // Optimization: Cache next in sequence to avoid repeated lookups
    const nextInSequence = this.getNextInSequence();

    // Optimization: Only process points that are potentially active
    const minTime = currentTime - this.OK_WINDOW;
    const maxTime = currentTime + this.APPEAR_WINDOW;

    for (const point of this.points) {
      // Early exit if point is outside the time range of interest
      if (point.time < minTime || point.time > maxTime) {
        point.isClickable = false;
        continue;
      }

      const timeDiff = point.time - currentTime;
      const isPotentiallyActive =
        timeDiff <= this.APPEAR_WINDOW && timeDiff >= -this.OK_WINDOW;
      point.isClickable = isPotentiallyActive && !point.wasClicked;
      point.isNextInSequence = point === nextInSequence && point.isClickable;
    }

    // Process groups efficiently
    for (const group of this.groups) {
      let allClicked = true;
      for (const point of group) {
        if (!point.wasClicked) {
          allClicked = false;
          break;
        }
      }
      if (allClicked) {
        for (const point of group) {
          point.isGroupComplete = true;
        }
      }
    }

    // Process missed points efficiently
    for (const point of this.points) {
      if (!point.wasClicked && currentTime > point.time + this.OK_WINDOW) {
        point.wasClicked = true;
        this.combo = 0;
        this.totalAttempts++;
        this.hitStats.miss++;
        this.updateScore();
      }
    }
  }

  private getNextInSequence(): ClickablePoint | null {
    return this.points.find(point => !point.wasClicked) || null;
  }

  private getActiveGroup(): ClickablePoint[] | null {
    const nextPoint = this.getNextInSequence();
    if (!nextPoint) return null;

    const activeGroup = this.groups.find(group =>
      group.some(point => point.id === nextPoint.id)
    );

    return activeGroup || null;
  }

  handleClick(
    x: number,
    y: number,
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult | null {
    if (this.isPaused) return null;

    const normX = x / canvasWidth;
    const normY = y / canvasHeight;

    // Only consider points from the active group for clicks
    const activeGroup = this.getActiveGroup();
    if (!activeGroup || activeGroup.length === 0) {
      return null;
    }

    const clickablePoints = activeGroup.filter(
      p => p.isClickable && !p.wasClicked
    );

    let closestPoint: ClickablePoint | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const point of clickablePoints) {
      const distance = Math.sqrt(
        (normX - point.x) ** 2 + (normY - point.y) ** 2
      );
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPoint = point;
      }
    }

    // Base radius matches the optimized circle sizes in draw-circle.ts
    // Mobile: 28px, Desktop: 38px (display pixels, not canvas pixels)
    const baseRadius =
      (this.isMobile ? 28 : 38) / Math.min(canvasWidth, canvasHeight);
    const hitRadius = baseRadius * 1.3; // Slightly larger hit area for better UX

    if (!closestPoint || closestDistance > hitRadius) {
      this.combo = 0;
      this.totalAttempts++;
      this.hitStats.miss++;
      this.updateScore();
      return {
        accuracy: 'miss',
        points: 0,
        combo: false,
        noteType: 'miss',
        position: { x, y },
      };
    }

    if (closestPoint.wasClicked) {
      return null;
    }

    if (closestPoint.noteStyle === 'stream') {
      closestPoint.hits = (closestPoint.hits ?? 0) + 1;

      if (closestPoint.hits >= (closestPoint.requiredHits ?? 0)) {
        closestPoint.wasClicked = true;
        closestPoint.isClickable = false;
      }

      return {
        accuracy: 'perfect',
        points: 100,
        combo: true,
        noteType: 'stream_hit',
        position: {
          x: closestPoint.x * canvasWidth,
          y: closestPoint.y * canvasHeight,
        },
      };
    }

    const timeDiff = closestPoint.time - currentTime;
    const nextInSequence = this.getNextInSequence();
    const isOutOfSequence = closestPoint !== nextInSequence;

    // Double check: Only allow hits if the point belongs to the active group
    if (!activeGroup.includes(closestPoint)) {
      return null;
    }

    if (isOutOfSequence) {
      this.hitStats.early++;
    }

    closestPoint.wasClicked = true;
    closestPoint.clickTime = currentTime;
    closestPoint.isClickable = false;

    const group = this.groups.find(g => g.some(p => p.id === closestPoint.id));
    const isGroupComplete = group ? group.every(p => p.wasClicked) : false;

    let accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss';
    let basePoints: number;

    const absTimeDiff = Math.abs(timeDiff);

    if (absTimeDiff <= this.PERFECT_WINDOW) {
      accuracy = 'perfect';
      basePoints = 1000;
    } else if (absTimeDiff <= this.GOOD_WINDOW) {
      accuracy = 'good';
      basePoints = 600;
    } else if (absTimeDiff <= this.OK_WINDOW) {
      accuracy = 'ok';
      basePoints = 300;
    } else {
      accuracy = 'early';
      basePoints = 150;
    }

    if (isOutOfSequence) {
      basePoints = Math.floor(basePoints * 0.4);
      accuracy = 'early';
      this.combo = Math.floor(this.combo * 0.7);
    }

    const typeMultiplier: Record<'bass' | 'mid' | 'treble' | 'full', number> = {
      bass: 1.0,
      mid: 1.1,
      treble: 1.2,
      full: 1.3,
    };

    let finalPoints = Math.floor(
      basePoints * typeMultiplier[closestPoint.noteType]
    );

    // Special mode doubles points
    if (this.specialModeActive) {
      finalPoints *= 2;
    }

    if (
      accuracy === 'perfect' ||
      accuracy === 'good' ||
      accuracy === 'ok' ||
      accuracy === 'early'
    ) {
      if (!isOutOfSequence) {
        this.combo++;
      }
      this.totalHits++;

      const comboMultiplier = 1 + Math.floor(this.combo / 3) * 0.2;
      finalPoints = Math.floor(finalPoints * comboMultiplier);

      if (isGroupComplete) {
        finalPoints = Math.floor(finalPoints * 1.5);
      }
    } else {
      this.combo = 0;
    }

    if (accuracy !== 'early') {
      this.hitStats[accuracy]++;
    }

    // Update special mode progress based on hit type
    this.updateSpecialModeProgress(accuracy);

    this.score += finalPoints;
    this.totalAttempts++;
    this.updateScore();

    return {
      accuracy,
      points: finalPoints,
      combo: this.combo > 0,
      noteType: `${closestPoint.noteType} G${closestPoint.groupNumber}`,
      position: {
        x: closestPoint.x * canvasWidth,
        y: closestPoint.y * canvasHeight,
      },
      isGroupComplete,
      wasOutOfSequence: isOutOfSequence,
      skippedNotes: 0,
    };
  }

  private updateScore() {
    const accuracy =
      this.totalAttempts > 0
        ? (this.totalHits / this.totalAttempts) * 100
        : 100;
    this.onScoreUpdate?.(this.score, this.combo, accuracy);
  }

  getActivePoints(currentTime: number): ClickablePoint[] {
    const missFadeDuration = 1000;

    return this.points.filter(point => {
      const timeDiff = point.time - currentTime;
      return (
        timeDiff <= this.APPEAR_WINDOW &&
        timeDiff >= -(this.OK_WINDOW + missFadeDuration)
      );
    });
  }

  getNextPoint(): ClickablePoint | null {
    return this.points.find(point => !point.wasClicked) || null;
  }

  activateSpecialMode(currentTime: number): boolean {
    if (this.specialModeActive) return false;

    if (this.specialModeProgress < 100) return false; // Only activate when at 100%

    this.specialModeActive = true;
    this.specialModeEndTime = currentTime + 10000; // 10 seconds
    this.specialModeActivations++;
    this.onSpecialModeUpdate?.(true, 10000);

    // Reset progress after activation
    this.specialModeProgress = 0;
    this.consecutiveHits = 0;

    return true;
  }

  isSpecialModeActive(): boolean {
    return this.specialModeActive;
  }

  getSpecialModeTimeRemaining(currentTime: number): number {
    if (!this.specialModeActive) return 0;
    return Math.max(0, this.specialModeEndTime - currentTime);
  }

  getSpecialModeProgress(): number {
    return this.specialModeProgress;
  }

  private updateSpecialModeProgress(
    hitType: 'perfect' | 'good' | 'ok' | 'early' | 'miss'
  ): void {
    if (this.specialModeActive) return; // Don't update progress during special mode

    if (hitType === 'perfect') {
      this.consecutiveHits++;
      this.specialModeProgress = Math.min(100, this.specialModeProgress + 8);
    } else if (hitType === 'good') {
      this.consecutiveHits++;
      this.specialModeProgress = Math.min(100, this.specialModeProgress + 4);
    } else if (hitType === 'ok') {
      this.consecutiveHits++;
      this.specialModeProgress = Math.min(100, this.specialModeProgress + 2);
    } else {
      // Miss or early - don't reset progress, just stop consecutive hits
      this.consecutiveHits = 0;
    }

    // Bonus for consecutive hits
    if (this.consecutiveHits >= 10) {
      this.specialModeProgress = Math.min(100, this.specialModeProgress + 5);
      this.consecutiveHits = 0;
    }
  }

  pause() {
    this.isPaused = true;
  }

  resume() {
    this.isPaused = false;
  }

  reset() {
    this.score = 0;
    this.combo = 0;
    this.totalHits = 0;
    this.totalAttempts = 0;
    this.isPaused = false;
    this.currentGroupIndex = 0;
    this.hitStats = {
      perfect: 0,
      good: 0,
      ok: 0,
      early: 0,
      miss: 0,
    };

    this.points.forEach(point => {
      point.wasClicked = false;
      point.isGroupComplete = false;
      point.clickTime = undefined;
      point.isClickable = false;
      point.isNextInSequence = false;
    });

    this.updateScore();
  }

  getScore() {
    return this.score;
  }

  getCombo() {
    return this.combo;
  }

  getAccuracy() {
    return this.totalAttempts > 0
      ? (this.totalHits / this.totalAttempts) * 100
      : 100;
  }

  getHitStats() {
    return this.hitStats;
  }

  getFinalStats() {
    return {
      score: this.getScore(),
      accuracy: this.getAccuracy(),
      maxCombo: this.getCombo(),
    };
  }

  getTotalNotes() {
    return this.points.length;
  }

  public getPoints(): ClickablePoint[] {
    return this.points;
  }

  public getGroups(): ClickablePoint[][] {
    return this.groups;
  }

  public getSettings(): GenerationSettings {
    return this.settings;
  }

  public updatePointPosition(id: string, x: number, y: number) {
    const point = this.points.find(p => p.id === id);
    if (point) {
      point.x = x;
      point.y = y;
    }
  }
}
