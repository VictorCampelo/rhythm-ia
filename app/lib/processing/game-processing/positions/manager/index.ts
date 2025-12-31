import { GenerationSettings } from '@/lib/types/game-canvas-types';
import { findGroupCenter, MIN_DISTANCE_BETWEEN_GROUPS } from './center';
import { generatePatternPositions } from './layout';
import { selectPatternForGroup } from './patterns';
import { isPositionValid } from './validation';

export class SimplePositionManager {
  private usedPositions: {
    x: number;
    y: number;
    groupId: number;
    time: number;
  }[] = [];
  private currentSector = 0;
  private groupPositionsCache = new Map<number, { x: number; y: number }[]>();

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number,
    private settings: GenerationSettings
  ) {}

  findGroupCenter(groupId: number, _time: number): { x: number; y: number } {
    const result = findGroupCenter(
      groupId,
      this.currentSector,
      this.usedPositions,
      this.rng
    );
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
      this.rng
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
      MIN_DISTANCE_BETWEEN_GROUPS
    );
  }

  clearGroup(groupId: number): void {
    this.usedPositions = this.usedPositions.filter(
      pos => pos.groupId !== groupId
    );
    this.groupPositionsCache.delete(groupId);
  }
}
