import { GenerationSettings } from '@/lib/types/game-canvas-types';

export class SimplePositionManager {
  private usedPositions: {
    x: number;
    y: number;
    groupId: number;
    time: number;
  }[] = [];
  private currentSector = 0;
  private groupPositionsCache = new Map<number, { x: number; y: number }[]>();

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

  generateGroupPositions(
    centerX: number,
    centerY: number,
    radius: number,
    totalNotes: number,
    groupId: number
  ): { x: number; y: number }[] {
    // Check if we already have positions for this group
    if (this.groupPositionsCache.has(groupId)) {
      return this.groupPositionsCache.get(groupId)!;
    }

    if (totalNotes === 1) {
      // Add small random variation even for single notes
      const variation = 0.02;
      const angle = this.rng() * Math.PI * 2;
      const distance = this.rng() * variation;
      const positions = [{
        x: Math.max(0.05, Math.min(0.95, centerX + Math.cos(angle) * distance)),
        y: Math.max(0.05, Math.min(0.95, centerY + Math.sin(angle) * distance)),
      }];
      this.groupPositionsCache.set(groupId, positions);
      return positions;
    }

    // Select pattern based on group size
    const pattern = this.selectPatternForGroup(totalNotes);
    const positions = this.generatePatternPositions(
      pattern,
      centerX,
      centerY,
      radius,
      totalNotes
    );

    // Cache the positions for this group
    this.groupPositionsCache.set(groupId, positions);
    return positions;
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
    // Get cached positions or generate new ones
    const positions = this.generateGroupPositions(centerX, centerY, radius, totalNotes, groupId);
    
    return positions[noteIndex] || { x: centerX, y: centerY };
  }

  private selectPatternForGroup(totalNotes: number): string {
    // 30% chance for random line patterns, 70% for geometric shapes
    const useRandomLine = this.rng() < 0.3;
    
    if (useRandomLine) { // Allow lines for any group size
      return 'line'; // Single intelligent line pattern
    }
    
    // Default geometric patterns
    if (totalNotes === 1) {
      return 'single';
    } else if (totalNotes === 2) {
      return 'line'; // Use intelligent line for 2 notes
    } else if (totalNotes === 3) {
      return 'triangle';
    } else if (totalNotes === 4) {
      return 'square';
    } else if (totalNotes === 5) {
      return 'pentagon';
    } else if (totalNotes === 6) {
      return 'hexagon';
    } else if (totalNotes === 7) {
      return 'heptagon';
    } else if (totalNotes === 8) {
      return 'octagon';
    } else if (totalNotes <= 12) {
      return 'double-circle';
    } else {
      return 'circle';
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
        // Circle - clockwise from top
        for (let i = 0; i < totalNotes; i++) {
          const angle = (i / totalNotes) * Math.PI * 2 - Math.PI / 2; // Start from top
          positions.push({
            x: centerX + Math.cos(angle) * baseRadius,
            y: centerY + Math.sin(angle) * baseRadius,
          });
        }
        break;

      case 'line':
        // Simple and reliable line algorithm with much larger spacing
        const spacing = 0.35; // Much larger spacing to eliminate severe overlap
        
        // Random angle for line direction (0 to 2π)
        const angle = this.rng() * Math.PI * 2;
        
        // Calculate direction vector
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);
        
        // Center the line properly
        const totalLength = (totalNotes - 1) * spacing;
        const halfLength = totalLength / 2;
        
        // Start from center and extend in both directions
        const startX = centerX - dx * halfLength;
        const startY = centerY - dy * halfLength;
        
        // Place notes at fixed intervals
        for (let i = 0; i < totalNotes; i++) {
          const x = startX + i * spacing * dx;
          const y = startY + i * spacing * dy;
          
          // Ensure within bounds with larger margin
          positions.push({
            x: Math.max(0.1, Math.min(0.9, x)),
            y: Math.max(0.1, Math.min(0.9, y)),
          });
        }
        
        // Post-process to detect and fix any remaining overlaps
        this.fixOverlaps(positions);
        break;

      case 'triangle':
        const triRadius = baseRadius;
        // Triangle with points at top, bottom-left, bottom-right
        // Order: top -> bottom-left -> bottom-right (clockwise)
        positions.push(
          { x: centerX, y: centerY - triRadius },           // top (index 0)
          { x: centerX - triRadius * 0.866, y: centerY + triRadius * 0.5 }, // bottom-left (index 1)
          { x: centerX + triRadius * 0.866, y: centerY + triRadius * 0.5 }  // bottom-right (index 2)
        );
        break;

      case 'square':
        const sqSize = baseRadius * 0.85;
        // Randomly choose between square and diamond (losango) orientation
        const isDiamond = this.rng() > 0.5;
        if (isDiamond) {
          // Diamond/Losango with points at top, right, bottom, left
          // Order: top -> right -> bottom -> left (clockwise)
          positions.push(
            { x: centerX, y: centerY - sqSize },     // top (index 0)
            { x: centerX + sqSize, y: centerY },     // right (index 1)
            { x: centerX, y: centerY + sqSize },     // bottom (index 2)
            { x: centerX - sqSize, y: centerY }      // left (index 3)
          );
        } else {
          // Square with corners at diagonal directions
          // Order: top-right -> bottom-right -> bottom-left -> top-left (clockwise)
          positions.push(
            { x: centerX + sqSize, y: centerY - sqSize }, // top-right (index 0)
            { x: centerX + sqSize, y: centerY + sqSize }, // bottom-right (index 1)
            { x: centerX - sqSize, y: centerY + sqSize }, // bottom-left (index 2)
            { x: centerX - sqSize, y: centerY - sqSize }  // top-left (index 3)
          );
        }
        break;

      case 'pentagon':
        const pentRadius = baseRadius;
        // Pentagon with 5 equal sides - clockwise from top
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
        // Hexagon with 6 equal sides - clockwise from top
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
        // Heptagon with 7 equal sides - clockwise from top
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
        // Octagon with 8 equal sides - clockwise from top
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

    // Ensure all positions are within bounds without random variations
    return positions.map(pos => {
      // Ensure positions are finite numbers
      const x = isFinite(pos.x) ? pos.x : 0.5;
      const y = isFinite(pos.y) ? pos.y : 0.5;
      
      return {
        x: Math.max(0.08, Math.min(0.92, x)),
        y: Math.max(0.08, Math.min(0.92, y)),
      };
    });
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

  private fixOverlaps(positions: { x: number; y: number }[]): void {
    const minDistance = 0.3; // Minimum distance between notes
    
    for (let i = 0; i < positions.length; i++) {
      // Ensure positions are finite numbers
      if (!isFinite(positions[i].x) || !isFinite(positions[i].y)) {
        positions[i].x = 0.5;
        positions[i].y = 0.5;
        continue;
      }
      
      for (let j = i + 1; j < positions.length; j++) {
        // Ensure positions are finite numbers
        if (!isFinite(positions[j].x) || !isFinite(positions[j].y)) {
          positions[j].x = 0.5;
          positions[j].y = 0.5;
          continue;
        }
        
        const dx = positions[i].x - positions[j].x;
        const dy = positions[i].y - positions[j].y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < minDistance && distance > 0) {
          // Notes are too close, push them apart
          const pushDistance = (minDistance - distance) / 2;
          const pushX = (dx / distance) * pushDistance;
          const pushY = (dy / distance) * pushDistance;
          
          // Move both notes away from each other
          positions[i].x += pushX;
          positions[i].y += pushY;
          positions[j].x -= pushX;
          positions[j].y -= pushY;
          
          // Keep within bounds and ensure finite values
          positions[i].x = Math.max(0.05, Math.min(0.95, positions[i].x));
          positions[i].y = Math.max(0.05, Math.min(0.95, positions[i].y));
          positions[j].x = Math.max(0.05, Math.min(0.95, positions[j].x));
          positions[j].y = Math.max(0.05, Math.min(0.95, positions[j].y));
        }
      }
    }
  }

  clearGroup(groupId: number): void {
    this.usedPositions = this.usedPositions.filter(
      pos => pos.groupId !== groupId
    );
    // Clear cached positions for this group
    this.groupPositionsCache.delete(groupId);
  }
}
