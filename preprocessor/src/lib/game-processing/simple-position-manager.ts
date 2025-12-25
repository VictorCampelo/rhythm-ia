import { GenerationSettings } from '@/lib/types/game-canvas-types';

export class SimplePositionManager {
  private usedPositions: {
    x: number;
    y: number;
    groupId: number;
    time: number;
  }[] = [];
  private currentSector = 0;

  // Divide screen into 9 sectors (3x3 grid)
  private readonly SECTORS = [
    { x: 0.2, y: 0.2 }, // 0: top-left
    { x: 0.5, y: 0.2 }, // 1: top-center
    { x: 0.8, y: 0.2 }, // 2: top-right
    { x: 0.2, y: 0.5 }, // 3: middle-left
    { x: 0.5, y: 0.5 }, // 4: middle-center
    { x: 0.8, y: 0.5 }, // 5: middle-right
    { x: 0.2, y: 0.8 }, // 6: bottom-left
    { x: 0.5, y: 0.8 }, // 7: bottom-center
    { x: 0.8, y: 0.8 }, // 8: bottom-right
  ];

  private readonly MIN_DISTANCE_BETWEEN_GROUPS = 0.3;
  private readonly MIN_DISTANCE_WITHIN_GROUP = 0.12;
  private readonly SECTOR_VARIATION = 0.06; // Minimal variation for cleaner positioning

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number,
    private settings: GenerationSettings
  ) {}

  findGroupCenter(groupId: number, time: number): { x: number; y: number } {
    // Try each sector in order, skipping to next if current is too close to existing groups
    for (let attempt = 0; attempt < this.SECTORS.length; attempt++) {
      const sectorIndex = (this.currentSector + attempt) % this.SECTORS.length;
      const sector = this.SECTORS[sectorIndex];

      // Add small consistent variation around sector center
      const angle = this.rng() * Math.PI * 2;
      const distance = this.rng() * this.SECTOR_VARIATION;

      const x = Math.max(
        0.1,
        Math.min(0.9, sector.x + Math.cos(angle) * distance)
      );
      const y = Math.max(
        0.1,
        Math.min(0.9, sector.y + Math.sin(angle) * distance)
      );

      // Check if this position is far enough from existing group centers
      let validPosition = true;
      for (const existing of this.usedPositions) {
        if (existing.groupId !== groupId) {
          const distance = Math.hypot(x - existing.x, y - existing.y);
          if (distance < this.MIN_DISTANCE_BETWEEN_GROUPS) {
            validPosition = false;
            break;
          }
        }
      }

      if (validPosition) {
        // Move to next sector for next group
        this.currentSector = (sectorIndex + 1) % this.SECTORS.length;
        return { x, y };
      }
    }

    // Fallback: use any available position
    for (let i = 0; i < 50; i++) {
      const x = 0.15 + this.rng() * 0.7;
      const y = 0.15 + this.rng() * 0.7;

      let validPosition = true;
      for (const existing of this.usedPositions) {
        if (existing.groupId !== groupId) {
          const distance = Math.hypot(x - existing.x, y - existing.y);
          if (distance < this.MIN_DISTANCE_BETWEEN_GROUPS) {
            validPosition = false;
            break;
          }
        }
      }

      if (validPosition) {
        return { x, y };
      }
    }

    // Last resort - just use a sector
    const sector = this.SECTORS[this.currentSector];
    this.currentSector = (this.currentSector + 1) % this.SECTORS.length;
    return { x: sector.x, y: sector.y };
  }

  findNotePosition(
    centerX: number,
    centerY: number,
    radius: number,
    noteIndex: number,
    totalNotes: number,
    time: number,
    groupId: number
  ): { x: number; y: number } {
    if (totalNotes === 1) {
      // Add small random variation even for single notes
      const variation = 0.02;
      const angle = this.rng() * Math.PI * 2;
      const distance = this.rng() * variation;
      return {
        x: Math.max(0.05, Math.min(0.95, centerX + Math.cos(angle) * distance)),
        y: Math.max(0.05, Math.min(0.95, centerY + Math.sin(angle) * distance)),
      };
    }

    // Select pattern based on group size and randomness
    const pattern = this.selectPatternForGroup(totalNotes);
    const positions = this.generatePatternPositions(
      pattern,
      centerX,
      centerY,
      radius,
      totalNotes
    );

    return positions[noteIndex] || { x: centerX, y: centerY };
  }

  private selectPatternForGroup(totalNotes: number): string {
    if (totalNotes === 1) {
      return 'single';
    } else if (totalNotes === 2) {
      return 'line-h'; // Always horizontal line for 2 notes
    } else if (totalNotes === 3) {
      return 'triangle'; // Always triangle for 3 notes
    } else if (totalNotes === 4) {
      return 'square'; // Always square for 4 notes
    } else if (totalNotes === 5) {
      return 'pentagon'; // Pentagon for 5 notes
    } else if (totalNotes === 6) {
      return 'hexagon'; // Hexagon for 6 notes
    } else if (totalNotes === 7) {
      return 'heptagon'; // Heptagon for 7 notes
    } else if (totalNotes === 8) {
      return 'octagon'; // Octagon for 8 notes
    } else if (totalNotes <= 12) {
      return 'double-circle'; // Double circle for 9-12 notes
    } else {
      return 'circle'; // Fallback to simple circle for very large groups
    }
  }

  private generatePatternPositions(
    pattern: string,
    centerX: number,
    centerY: number,
    radius: number,
    totalNotes: number
  ): { x: number; y: number }[] {
    const positions: { x: number; y: number }[] = [];

    // Fixed radius based on pattern for consistency - increased for visibility
    let baseRadius = Math.min(radius * 1.0, 0.22);
    if (totalNotes > 4) baseRadius = Math.min(radius * 1.2, 0.25);

    switch (pattern) {
      case 'circle':
        for (let i = 0; i < totalNotes; i++) {
          const angle = (i / totalNotes) * Math.PI * 2;
          positions.push({
            x: centerX + Math.cos(angle) * baseRadius,
            y: centerY + Math.sin(angle) * baseRadius,
          });
        }
        break;

      case 'line-h':
        const lineSpacing = Math.min(baseRadius * 3.5 / Math.max(1, totalNotes - 1), 0.18);
        for (let i = 0; i < totalNotes; i++) {
          const offset = totalNotes > 1 ? (i - (totalNotes - 1) / 2) * lineSpacing : 0;
          positions.push({
            x: centerX + offset,
            y: centerY,
          });
        }
        break;

      case 'triangle':
        const triRadius = baseRadius;
        // Triangle with points at top, bottom-left, bottom-right
        positions.push(
          { x: centerX, y: centerY - triRadius },           // top
          { x: centerX - triRadius * 0.866, y: centerY + triRadius * 0.5 }, // bottom-left
          { x: centerX + triRadius * 0.866, y: centerY + triRadius * 0.5 }  // bottom-right
        );
        break;

      case 'square':
        const sqSize = baseRadius * 0.8;
        // Square corners in clockwise order
        positions.push(
          { x: centerX - sqSize, y: centerY - sqSize }, // top-left
          { x: centerX + sqSize, y: centerY - sqSize }, // top-right
          { x: centerX + sqSize, y: centerY + sqSize }, // bottom-right
          { x: centerX - sqSize, y: centerY + sqSize }  // bottom-left
        );
        break;

      case 'pentagon':
        const pentRadius = baseRadius;
        // Pentagon with 5 equal sides
        for (let i = 0; i < 5; i++) {
          const angle = (i / 5) * Math.PI * 2 - Math.PI / 2; // Start from top
          positions.push({
            x: centerX + Math.cos(angle) * pentRadius,
            y: centerY + Math.sin(angle) * pentRadius,
          });
        }
        break;

      case 'hexagon':
        const hexRadius = baseRadius;
        // Hexagon with 6 equal sides
        for (let i = 0; i < 6; i++) {
          const angle = (i / 6) * Math.PI * 2 - Math.PI / 2; // Start from top
          positions.push({
            x: centerX + Math.cos(angle) * hexRadius,
            y: centerY + Math.sin(angle) * hexRadius,
          });
        }
        break;

      case 'heptagon':
        const heptRadius = baseRadius;
        // Heptagon with 7 equal sides
        for (let i = 0; i < 7; i++) {
          const angle = (i / 7) * Math.PI * 2 - Math.PI / 2; // Start from top
          positions.push({
            x: centerX + Math.cos(angle) * heptRadius,
            y: centerY + Math.sin(angle) * heptRadius,
          });
        }
        break;

      case 'octagon':
        const octRadius = baseRadius;
        // Octagon with 8 equal sides
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 - Math.PI / 2; // Start from top
          positions.push({
            x: centerX + Math.cos(angle) * octRadius,
            y: centerY + Math.sin(angle) * octRadius,
          });
        }
        break;

      case 'double-circle':
        const innerRadius = baseRadius * 0.6;
        const outerRadius = baseRadius;
        const innerCount = Math.floor(totalNotes * 0.4); // 40% inner circle
        const outerCount = totalNotes - innerCount;
        
        // Inner circle
        for (let i = 0; i < innerCount; i++) {
          const angle = (i / innerCount) * Math.PI * 2;
          positions.push({
            x: centerX + Math.cos(angle) * innerRadius,
            y: centerY + Math.sin(angle) * innerRadius,
          });
        }
        
        // Outer circle
        for (let i = 0; i < outerCount; i++) {
          const angle = (i / outerCount) * Math.PI * 2;
          positions.push({
            x: centerX + Math.cos(angle) * outerRadius,
            y: centerY + Math.sin(angle) * outerRadius,
          });
        }
        break;

      default:
        // Fallback to center position
        positions.push({ x: centerX, y: centerY });
    }

    // Apply rotation to entire group to add variety while maintaining geometric symmetry
    // Only apply rotation if there are multiple positions to rotate
    if (positions.length > 1) {
      // Only apply rotation about 50% of the time to maintain some consistency
      if (this.rng() > 0.5) {
        const rotationAngle = this.rng() * Math.PI * 2; // Random rotation 0-360 degrees

        for (let i = 0; i < positions.length; i++) {
          const relX = positions[i].x - centerX;
          const relY = positions[i].y - centerY;

          // Apply rotation matrix around the center point
          const rotatedX = relX * Math.cos(rotationAngle) - relY * Math.sin(rotationAngle);
          const rotatedY = relX * Math.sin(rotationAngle) + relY * Math.cos(rotationAngle);

          positions[i] = {
            x: centerX + rotatedX,
            y: centerY + rotatedY
          };
        }
      }
    }

    // Ensure all positions are within bounds without random variations
    return positions.map(pos => ({
      x: Math.max(0.08, Math.min(0.92, pos.x)),
      y: Math.max(0.08, Math.min(0.92, pos.y)),
    }));
  }

  registerPosition(x: number, y: number, time: number, groupId: number): void {
    this.usedPositions.push({ x, y, groupId, time });

    // Keep only recent positions
    if (this.usedPositions.length > 20) {
      this.usedPositions.shift();
    }
  }

  // Simple validation - just check minimum distances
  isPositionValid(
    x: number,
    y: number,
    time: number,
    groupId: number
  ): boolean {
    // Check bounds
    if (x < 0.05 || x > 0.95 || y < 0.05 || y > 0.95) {
      return false;
    }

    // Check distance from other positions
    for (const pos of this.usedPositions) {
      const distance = Math.hypot(x - pos.x, y - pos.y);
      const minDistance =
        pos.groupId === groupId
          ? this.MIN_DISTANCE_WITHIN_GROUP
          : this.MIN_DISTANCE_BETWEEN_GROUPS;

      if (distance < minDistance) {
        return false;
      }
    }

    return true;
  }

  clearGroup(groupId: number): void {
    this.usedPositions = this.usedPositions.filter(
      pos => pos.groupId !== groupId
    );
  }
}
