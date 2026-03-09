import {
  ClickResult,
  ClickablePoint,
  Difficulty,
  GenerationSettings,
  OnsetData,
} from '@/lib/types/game-canvas-types';
import { normalizeIntensity } from './intensity-normalizer';
import { generatePositionedGroups } from './positions/';
const AUDIO_SYNC_OFFSET_MS = 0;
const DEFAULT_NOTE_COLOR = '';

export const defaultSettings: GenerationSettings = {
  minGroupSize: 2,
  maxGroupSize: 5,
  maxTimeGapMs: 300,
  minSpacing: 0.12,
  groupSpacing: 0.25,
  minDist: 0.18,
  radius: 0.3,
  angleMinDegrees: 30,
  flowStrength: 0.15,
  flowDamping: 0.9,
  groupAngleCosineThreshold: -0.3,

  // Audio Analysis Defaults
  onsetSensitivity: 1,
  bassThreshold: 0.3,
  midThreshold: 0.3,
  trebleThreshold: 0.3,
  minOnsetInterval: 0.12,

  // Classification Weights
  energyWeight: 0.6,
  centroidWeight: 0.4,
  fluxBoost: 1.15,

  // Frequency Bands (End ratios)
  bassEnd: 0.15,
  midEnd: 0.5,
  trebleEnd: 0.8,

  // Technical Analysis
  hopSize: 512,
  fluxWindow: 5,
  smoothFactor: 0.15,
  peakWeight: 0.25,
  autoSnapManualNotes: true,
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
  easy: { perfect: 1.3, good: 1.2, ok: 1.1, appear: 1 },
  medium: { perfect: 1, good: 1, ok: 1, appear: 1 },
  hard: { perfect: 0.8, good: 0.85, ok: 0.9, appear: 1 },
};

export class GameState {
  private readonly points: ClickablePoint[] = [];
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
  private readonly isMobile: boolean;
  private specialModeActive = false;
  private specialModeEndTime = 0;
  private specialModeActivations = 0;
  private specialModeProgress = 0;
  private consecutiveHits = 0;
  private readonly clickEvents: number[] = []; // Stores [time, x, y, ...]
  private replayClicks: number[] = [];
  private replayIndex = 0;
  private isReplayMode = false;
  private lastCanvasWidth = 1000;
  private lastCanvasHeight = 1000;
  public readonly PERFECT_WINDOW: number;
  public readonly GOOD_WINDOW: number;
  public readonly OK_WINDOW: number;
  public readonly APPEAR_WINDOW: number;
  private readonly patternLayouts: Map<string, { x: number; y: number }[]> =
    new Map();
  private readonly settings: GenerationSettings;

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
    difficulty: Difficulty = 'medium',
    customSettings?: GenerationSettings
  ) {
    this.isMobile = isMobile;
    this.settings = customSettings || this.getSettingsForDifficulty(difficulty);

    // Aplicar multiplicadores de timing baseado na dificuldade
    const timing = timingMultipliers[difficulty];

    if (isMobile) {
      this.PERFECT_WINDOW = Math.round(150 * timing.perfect);
      this.GOOD_WINDOW = Math.round(300 * timing.good);
      this.OK_WINDOW = Math.round(800 * timing.ok); // Increased from 600 to 800
      this.APPEAR_WINDOW = Math.round(600 * timing.appear); // Increased from 500 to 600
    } else {
      this.PERFECT_WINDOW = Math.round(400 * timing.perfect);
      this.GOOD_WINDOW = Math.round(700 * timing.good);
      this.OK_WINDOW = Math.round(1000 * timing.ok); // Increased from 900 to 1000
      this.APPEAR_WINDOW = Math.round(600 * timing.appear); // Increased from 500 to 600
    }

    if (data && data.length > 0 && 'x' in data[0] && 'y' in data[0]) {
      this.points = data as ClickablePoint[];

      const groupsMap: Map<string, ClickablePoint[]> = new Map();
      for (const point of this.points) {
        if (!point.groupId) continue;
        if (!groupsMap.has(point.groupId)) {
          groupsMap.set(point.groupId, []);
        }
        groupsMap.get(point.groupId)!.push(point);
      }

      this.groups = Array.from(groupsMap.values()).map(group => {
        const sorted = [...group];
        sorted.sort((a, b) => a.number - b.number);
        return sorted;
      });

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

  public setReplayData(
    clicks: number[],
    canvasWidth: number,
    canvasHeight: number
  ) {
    this.isReplayMode = true;
    this.replayClicks = clicks;
    this.replayIndex = 0;
    this.lastCanvasWidth = canvasWidth;
    this.lastCanvasHeight = canvasHeight;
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

    let globalIndex = 0;
    this.groups = [];

    const positionedGroups = generatePositionedGroups(
      onsetData,
      this.isMobile,
      this.settings,
      'rhythm-game-position-seed'
    );

    positionedGroups.forEach(({ onsets, positions }, groupIndex) => {
      const groupPoints = onsets.map((onset, localIndex) => {
        const position = positions[localIndex];
        const isStream = onset.noteStyle === 'stream';

        return {
          id: `point-${globalIndex++}`,
          time: onset.time * 1000 - AUDIO_SYNC_OFFSET_MS,
          endTime: onset.endTime
            ? onset.endTime * 1000 - AUDIO_SYNC_OFFSET_MS
            : undefined,
          x: position?.x ?? 0.5,
          y: position?.y ?? 0.5,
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
          color: DEFAULT_NOTE_COLOR,
          intensity: normalizeIntensity(Math.min(1, onset.strength * 2)),
          spawnTime: performance.now(),
          isGroupComplete: false,
          isClickable: false,
          isNextInSequence: false,
          isGem: globalIndex % 8 === 0 && onset.type !== 'bass', // Roughly 12.5% of non-bass notes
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

    if (this.isReplayMode) {
      this.processReplayClicks(currentTime);
    }

    this.updateSpecialModeStatus(currentTime);
    this.updatePointStates(currentTime);
    this.updateGroupCompletionStates();
    this.processMissedPoints(currentTime);
  }

  private processReplayClicks(currentTime: number) {
    while (this.replayIndex < this.replayClicks.length) {
      const clickTime = this.replayClicks[this.replayIndex];
      const normX = this.replayClicks[this.replayIndex + 1];
      const normY = this.replayClicks[this.replayIndex + 2];

      if (currentTime >= clickTime) {
        // Simple heuristic: if we are within 100ms of the intended click time, use it
        // Otherwise, the simulation might diverge slightly if timing is extremely tight
        this.handleClick(
          normX * this.lastCanvasWidth,
          normY * this.lastCanvasHeight,
          clickTime,
          this.lastCanvasWidth,
          this.lastCanvasHeight
        );
        this.replayIndex += 3;
      } else {
        break;
      }
    }
  }

  private updateSpecialModeStatus(currentTime: number) {
    if (this.specialModeActive && currentTime > this.specialModeEndTime) {
      this.specialModeActive = false;
      this.onSpecialModeUpdate?.(false, 0);
    }

    if (this.specialModeActive) {
      const timeRemaining = Math.max(0, this.specialModeEndTime - currentTime);
      this.onSpecialModeUpdate?.(true, timeRemaining);
    }
  }

  private updatePointStates(currentTime: number) {
    const nextInSequence = this.getNextInSequence();
    const minTime = currentTime - this.OK_WINDOW;
    const maxTime = currentTime + this.APPEAR_WINDOW;

    for (const point of this.points) {
      this.updateSinglePointState(
        point,
        currentTime,
        minTime,
        maxTime,
        nextInSequence
      );
    }
  }

  private updateSinglePointState(
    point: ClickablePoint,
    currentTime: number,
    minTime: number,
    maxTime: number,
    nextInSequence: ClickablePoint | null
  ) {
    if (point.time < minTime || point.time > maxTime) {
      point.isClickable = false;
      return;
    }

    const timeDiff = point.time - currentTime;
    const isPotentiallyActive =
      timeDiff <= this.APPEAR_WINDOW && timeDiff >= -this.OK_WINDOW;
    point.isClickable = isPotentiallyActive && !point.wasClicked;
    point.isNextInSequence = point === nextInSequence && point.isClickable;
  }

  private updateGroupCompletionStates() {
    for (const group of this.groups) {
      const allClicked = group.every(point => point.wasClicked);
      if (allClicked) {
        group.forEach(point => {
          point.isGroupComplete = true;
        });
      }
    }
  }

  private processMissedPoints(currentTime: number) {
    const missThreshold = currentTime - this.OK_WINDOW;

    for (const point of this.points) {
      if (!point.wasClicked && point.time < missThreshold) {
        this.recordMiss(point);
      }
    }
  }

  private recordMiss(point: ClickablePoint) {
    point.wasClicked = true;
    this.combo = 0;
    this.totalAttempts++;
    this.hitStats.miss++;
    this.updateScore();
  }

  private getNextInSequence(): ClickablePoint | null {
    return this.points.find(point => !point.wasClicked) || null;
  }

  handleClick(
    x: number,
    y: number,
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult | null {
    if (this.isPaused) return null;

    this.lastCanvasWidth = canvasWidth;
    this.lastCanvasHeight = canvasHeight;

    const normX = x / canvasWidth;
    const normY = y / canvasHeight;

    // Record click event [time, x, y]
    this.clickEvents.push(currentTime, normX, normY);

    // Find all clickable points (visible and within timing window), not just active group
    const allClickablePoints = this.points.filter(
      p => p.isClickable && !p.wasClicked
    );

    if (allClickablePoints.length === 0) {
      return null;
    }

    const { closestPoint, closestDistance } = this.findClosestClickablePoint(
      allClickablePoints,
      normX,
      normY
    );

    const hitRadius = this.calculateHitRadius(canvasWidth, canvasHeight);

    if (!closestPoint || closestDistance > hitRadius) {
      return this.handleMissedClick(x, y);
    }

    if (closestPoint.wasClicked) {
      return null;
    }

    if (closestPoint.noteStyle === 'stream') {
      return this.handleStreamHit(closestPoint, canvasWidth, canvasHeight);
    }

    // Find the group this point belongs to
    const pointGroup = this.groups.find(g =>
      g.some(p => p.id === closestPoint.id)
    );

    return this.processHit(
      closestPoint,
      pointGroup || [closestPoint],
      currentTime,
      canvasWidth,
      canvasHeight
    );
  }

  private findClosestClickablePoint(
    activeGroup: ClickablePoint[],
    normX: number,
    normY: number
  ): { closestPoint: ClickablePoint | null; closestDistance: number } {
    const clickablePoints = activeGroup.filter(
      p => p.isClickable && !p.wasClicked
    );

    let closestPoint: ClickablePoint | null = null;
    let closestDistance = Number.POSITIVE_INFINITY;

    for (const point of clickablePoints) {
      const distance = Math.hypot(normX - point.x, normY - point.y);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestPoint = point;
      }
    }

    return { closestPoint, closestDistance };
  }

  private calculateHitRadius(
    canvasWidth: number,
    canvasHeight: number
  ): number {
    const baseRadius =
      (this.isMobile ? 28 : 38) / Math.min(canvasWidth, canvasHeight);
    return baseRadius * 2.6;
  }

  private handleMissedClick(x: number, y: number): ClickResult {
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

  private handleStreamHit(
    point: ClickablePoint,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult {
    point.hits = (point.hits ?? 0) + 1;

    if (point.hits >= (point.requiredHits ?? 0)) {
      point.wasClicked = true;
      point.isClickable = false;
    }

    return {
      accuracy: 'perfect',
      points: 100,
      combo: true,
      noteType: 'stream_hit',
      position: {
        x: point.x * canvasWidth,
        y: point.y * canvasHeight,
      },
    };
  }

  private processHit(
    closestPoint: ClickablePoint,
    activeGroup: ClickablePoint[],
    currentTime: number,
    canvasWidth: number,
    canvasHeight: number
  ): ClickResult | null {
    if (!activeGroup.includes(closestPoint)) {
      return null;
    }

    const timeDiff = closestPoint.time - currentTime;
    const nextInSequence = this.getNextInSequence();
    let isOutOfSequence = closestPoint !== nextInSequence;

    // Allow notes that are temporally close to the expected next note (e.g. chords)
    // to be hit slightly out of order without penalty.
    if (isOutOfSequence && nextInSequence) {
      const timeDiffFromNext = Math.abs(
        closestPoint.time - nextInSequence.time
      );
      if (timeDiffFromNext <= 100) {
        isOutOfSequence = false;
      }
    }

    if (isOutOfSequence) {
      this.hitStats.early++;
    }

    closestPoint.wasClicked = true;
    closestPoint.clickTime = currentTime;
    closestPoint.isClickable = false;

    const group = this.groups.find(g => g.some(p => p.id === closestPoint.id));
    const isGroupComplete = group ? group.every(p => p.wasClicked) : false;

    const { accuracy, basePoints } = this.calculateAccuracyAndPoints(
      timeDiff,
      isOutOfSequence
    );

    const finalPoints = this.calculateFinalPoints(
      basePoints,
      closestPoint,
      isOutOfSequence,
      isGroupComplete,
      accuracy
    );

    this.updateHitStats(accuracy, isOutOfSequence);
    this.updateSpecialModeProgress(accuracy);

    // Trigger Special Mode (Taiko Mode) if a Gem is hit with good accuracy
    if (closestPoint.isGem && (accuracy === 'perfect' || accuracy === 'good')) {
      this.activateSpecialMode(currentTime, true); // Force activation
    }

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
      color: closestPoint.color,
      groupNumber: closestPoint.groupNumber,
    };
  }

  private calculateAccuracyAndPoints(
    timeDiff: number,
    isOutOfSequence: boolean
  ): {
    accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss';
    basePoints: number;
  } {
    const absTimeDiff = Math.abs(timeDiff);

    let accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss';
    let basePoints: number;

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
    }

    return { accuracy, basePoints };
  }

  private calculateFinalPoints(
    basePoints: number,
    point: ClickablePoint,
    isOutOfSequence: boolean,
    isGroupComplete: boolean,
    accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss'
  ): number {
    const typeMultiplier: Record<'bass' | 'mid' | 'treble' | 'full', number> = {
      bass: 1.0,
      mid: 1.1,
      treble: 1.2,
      full: 1.3,
    };

    let finalPoints = Math.floor(basePoints * typeMultiplier[point.noteType]);

    if (this.specialModeActive) {
      finalPoints *= 2;
    }

    const isSuccessfulHit = ['perfect', 'good', 'ok', 'early'].includes(
      accuracy
    );

    if (isSuccessfulHit) {
      if (isOutOfSequence) {
        this.combo = Math.floor(this.combo * 0.7);
      } else {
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

    return finalPoints;
  }

  private updateHitStats(
    accuracy: 'perfect' | 'good' | 'ok' | 'early' | 'miss',
    isOutOfSequence: boolean
  ): void {
    if (accuracy !== 'early' || !isOutOfSequence) {
      this.hitStats[accuracy]++;
    }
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

    const activeGroupIds = new Set<string>();

    for (const point of this.points) {
      const timeDiff = point.time - currentTime;
      if (
        timeDiff <= this.APPEAR_WINDOW &&
        timeDiff >= -(this.OK_WINDOW + missFadeDuration)
      ) {
        if (point.groupId) {
          activeGroupIds.add(point.groupId);
        }
      }
    }

    return this.points.filter(point => {
      if (point.groupId && activeGroupIds.has(point.groupId)) {
        const group = this.groups.find(g =>
          g.some(p => p.groupId === point.groupId)
        );
        if (group) {
          const lastNoteTime = Math.max(...group.map(p => p.time));
          const timeDiffLast = lastNoteTime - currentTime;
          return timeDiffLast >= -(this.OK_WINDOW + missFadeDuration);
        }
      }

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

  activateSpecialMode(currentTime: number, force: boolean = false): boolean {
    if (this.specialModeActive) return false;

    if (!force && this.specialModeProgress < 100) return false; // Only activate when at 100% or forced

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

  getRawClicks() {
    return this.clickEvents;
  }

  getCanvasDimensions() {
    return { width: this.lastCanvasWidth, height: this.lastCanvasHeight };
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

  public isInReplayMode(): boolean {
    return this.isReplayMode;
  }

  public getReplayClicksForVisualization(
    currentTime: number
  ): Array<{ x: number; y: number; time: number }> {
    if (!this.isReplayMode) return [];

    const recentClicks: Array<{ x: number; y: number; time: number }> = [];
    const DISPLAY_DURATION = 500; // Show clicks for 500ms

    for (let i = 0; i < this.replayIndex; i += 3) {
      const clickTime = this.replayClicks[i];
      const normX = this.replayClicks[i + 1];
      const normY = this.replayClicks[i + 2];

      if (currentTime - clickTime < DISPLAY_DURATION) {
        recentClicks.push({
          x: normX,
          y: normY,
          time: clickTime,
        });
      }
    }

    return recentClicks;
  }
}
