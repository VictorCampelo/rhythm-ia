import { GenerationSettings } from '@/lib/types/game-canvas-types';
import { findGroupCenter } from './center';
import { generatePatternPositions } from './layout';
import { selectPatternForGroup } from './patterns';
import { isPositionValid } from './validation';

export class SimplePositionManager {
  private readonly usedPositions: {
    x: number;
    y: number;
    groupId: number;
    time: number;
  }[] = [];
  private readonly groupPositionsCache = new Map<
    number,
    { x: number; y: number }[]
  >();
  private readonly margin: number;
  private readonly isMobile: boolean;
  private readonly rng: () => number;
  private readonly settings: GenerationSettings;
  private currentSector = 0;

  constructor(
    margin: number,
    isMobile: boolean,
    rng: () => number,
    settings: GenerationSettings
  ) {
    this.margin = margin;
    this.isMobile = isMobile;
    this.rng = rng;
    this.settings = settings;
  }

  findGroupCenter(groupId: number, _time: number): { x: number; y: number } {
    const result = findGroupCenter({
      groupId,
      currentSector: this.currentSector,
      usedPositions: this.usedPositions,
      rng: this.rng,
      settings: this.settings,
    });
    this.currentSector = result.nextSector;
    return result.center;
  }

  generateGroupPositions(
    centerX: number,
    centerY: number,
    radius: number,
    totalNotes: number,
    groupId: number
  ): { x: number; y: number }[] {
    if (this.groupPositionsCache.has(groupId)) {
      return this.groupPositionsCache.get(groupId)!;
    }

    if (totalNotes === 1) {
      const variation = 0.02;
      const angle = this.rng() * Math.PI * 2;
      const distance = this.rng() * variation;
      const positions = [
        {
          x: Math.max(
            0.05,
            Math.min(0.95, centerX + Math.cos(angle) * distance)
          ),
          y: Math.max(
            0.05,
            Math.min(0.95, centerY + Math.sin(angle) * distance)
          ),
        },
      ];
      this.groupPositionsCache.set(groupId, positions);
      return positions;
    }

    const pattern = selectPatternForGroup(totalNotes, this.rng);
    const positions = generatePatternPositions(
      pattern,
      centerX,
      centerY,
      radius,
      totalNotes,
      this.rng,
      this.settings.minDist
    );

    this.groupPositionsCache.set(groupId, positions);
    return positions;
  }

  findNotePosition(
    centerX: number,
    centerY: number,
    radius: number,
    noteIndex: number,
    totalNotes: number,
    _time: number,
    groupId: number
  ): { x: number; y: number } {
    const positions = this.generateGroupPositions(
      centerX,
      centerY,
      radius,
      totalNotes,
      groupId
    );

    return positions[noteIndex] || { x: centerX, y: centerY };
  }

  registerPosition(x: number, y: number, time: number, groupId: number): void {
    this.usedPositions.push({ x, y, groupId, time });

    if (this.usedPositions.length > 20) {
      this.usedPositions.shift();
    }
  }

  isPositionValid(
    x: number,
    y: number,
    _time: number,
    groupId: number
  ): boolean {
    return isPositionValid(
      x,
      y,
      groupId,
      this.usedPositions,
      this.settings.groupSpacing,
      this.settings.minSpacing
    );
  }

  adjustForOverlap(
    originalX: number,
    originalY: number,
    groupId: number,
    time: number,
    maxAdjust: number = 0.08
  ): { x: number; y: number } {
    // First check if position is already valid
    if (this.isPositionValid(originalX, originalY, time, groupId)) {
      return { x: originalX, y: originalY };
    }

    // Try small adjustments around the original position
    const adjustments = [
      { x: 0, y: 0 }, // Original position (already checked)
      { x: maxAdjust * 0.3, y: 0 },
      { x: -maxAdjust * 0.3, y: 0 },
      { x: 0, y: maxAdjust * 0.3 },
      { x: 0, y: -maxAdjust * 0.3 },
      { x: maxAdjust * 0.2, y: maxAdjust * 0.2 },
      { x: -maxAdjust * 0.2, y: maxAdjust * 0.2 },
      { x: maxAdjust * 0.2, y: -maxAdjust * 0.2 },
      { x: -maxAdjust * 0.2, y: -maxAdjust * 0.2 },
    ];

    for (const adjustment of adjustments) {
      const x = Math.max(0.05, Math.min(0.95, originalX + adjustment.x));
      const y = Math.max(0.05, Math.min(0.95, originalY + adjustment.y));

      if (this.isPositionValid(x, y, time, groupId)) {
        return { x, y };
      }
    }

    // If no good adjustment found, try larger adjustments in fewer directions
    const largeAdjustments = [
      { x: maxAdjust * 0.6, y: 0 },
      { x: -maxAdjust * 0.6, y: 0 },
      { x: 0, y: maxAdjust * 0.6 },
      { x: 0, y: -maxAdjust * 0.6 },
    ];

    for (const adjustment of largeAdjustments) {
      const x = Math.max(0.05, Math.min(0.95, originalX + adjustment.x));
      const y = Math.max(0.05, Math.min(0.95, originalY + adjustment.y));

      if (this.isPositionValid(x, y, time, groupId)) {
        return { x, y };
      }
    }

    // As last resort, return the original position (better to have slight overlap than broken pattern)
    return { x: originalX, y: originalY };
  }
}
