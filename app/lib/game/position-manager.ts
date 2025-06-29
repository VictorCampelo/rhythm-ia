export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private readonly TIME_WINDOW = 4000;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.8;
  private readonly MIN_SPACING = 0.15;
  private readonly GROUP_SPACING = 0.4;
  private lastGroupTime = 0;

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number
  ) {}

  register(x: number, y: number, time: number): void {
    this.positions.push({ x, y, time });
    this.positions.sort((a, b) => a.time - b.time);

    if (this.positions.length > 50) {
      this.positions = this.positions.slice(-50);
    }
  }

  valid(x: number, y: number, time: number, minDist: number): boolean {
    if (!this.isWithinBounds(x, y)) return false;
    return !this.hasCollision(x, y, time, minDist);
  }

  private isWithinBounds(x: number, y: number): boolean {
    const safeMargin = this.margin * 1.1;
    return !(
      x < safeMargin ||
      x > 1 - safeMargin ||
      y < safeMargin ||
      y > 1 - safeMargin
    );
  }

  private hasCollision(x: number, y: number, time: number, minDist: number): boolean {
    const timeDiff = Math.abs(time - this.lastGroupTime);
    if (timeDiff > this.TIME_WINDOW) {
      this.lastGroupTime = time;
      return false;
    }

    return this.positions.some(p => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return false;

      const distance = Math.hypot(x - p.x, y - p.y);
      const timeRatio = 1 - timeDiff / this.TIME_WINDOW;
      const requiredDistance = Math.max(
        minDist * Math.pow(timeRatio, this.DISTANCE_DECAY),
        this.MIN_SPACING
      );

      return distance < requiredDistance;
    });
  }

  find(time: number, minDist: number, maxTries = 200): { x: number; y: number } {
    const width = 1 - 2 * this.margin;
    const height = 1 - 2 * this.margin;
    let bestPosition = this.DEFAULT_POSITION;
    let maxSpacing = 0;

    const timeDiff = Math.abs(time - this.lastGroupTime);
    const isNewGroup = timeDiff > this.TIME_WINDOW;

    if (isNewGroup) {
      const quadrant = Math.floor(this.rng() * 4);
      const baseX = quadrant % 2 === 0 ? 0.25 : 0.75;
      const baseY = quadrant < 2 ? 0.25 : 0.75;

      bestPosition = {
        x: baseX + (this.rng() - 0.5) * 0.3,
        y: baseY + (this.rng() - 0.5) * 0.3
      };

      if (this.valid(bestPosition.x, bestPosition.y, time, minDist)) {
        return bestPosition;
      }
    }

    for (let attempt = 0; attempt < maxTries; attempt++) {
      const position = {
        x: this.margin + this.rng() * width,
        y: this.margin + this.rng() * height
      };

      const minSpacing = this.calculateMinSpacing(position.x, position.y, time);

      if (minSpacing > maxSpacing && this.valid(position.x, position.y, time, minDist)) {
        maxSpacing = minSpacing;
        bestPosition = position;
      }
    }

    return bestPosition;
  }

  private calculateMinSpacing(x: number, y: number, time: number): number {
    if (this.positions.length === 0) return Infinity;

    return Math.min(...this.positions.map(p => {
      const timeDiff = Math.abs(time - p.time);
      if (timeDiff >= this.TIME_WINDOW) return Infinity;
      return Math.hypot(x - p.x, y - p.y);
    }));
  }
}
