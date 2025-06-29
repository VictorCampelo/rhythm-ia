export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  private readonly TIME_WINDOW = 5000;
  private readonly DEFAULT_POSITION = { x: 0.5, y: 0.5 };
  private readonly DISTANCE_DECAY = 1.8;
  private readonly MIN_SPACING = 0.12;
  private readonly GROUP_SPACING = 0.25;
  private readonly MAX_POSITIONS_CACHE = 20;
  private readonly MARGIN_MULTIPLIER = 1.1;
  private readonly QUADRANT_BASE_OFFSET = 0.25;
  private readonly QUADRANT_HIGH_OFFSET = 0.75;
  private readonly QUADRANT_VARIATION = 0.4;
  private readonly QUADRANT_VARIATION_HALF = 0.15;
  private readonly QUADRANT_COUNT = 4;
  private readonly QUADRANT_SPLIT = 2;
  private readonly DEFAULT_MAX_TRIES = 200;
  private readonly MARGIN_DOUBLE = 2;
  private lastGroupTime = 0;

  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number
  ) {}

  register(x: number, y: number, time: number): void {
    this.positions.push({ x, y, time });
    this.positions.sort((a, b) => a.time - b.time);

    if (this.positions.length > this.MAX_POSITIONS_CACHE) {
      this.positions = this.positions.slice(-this.MAX_POSITIONS_CACHE);
    }
  }

  valid(x: number, y: number, time: number, minDist: number): boolean {
    if (!this.isWithinBounds(x, y)) return false;
    return !this.hasCollision(x, y, time, minDist);
  }

  private isWithinBounds(x: number, y: number): boolean {
    const safeMargin = this.margin * this.MARGIN_MULTIPLIER;
    return !(
      x < safeMargin ||
      x > 1 - safeMargin ||
      y < safeMargin ||
      y > 1 - safeMargin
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
      const timeRatio = 1 - timeDiff / this.TIME_WINDOW;
      const requiredDistance = isNewGroup
        ? this.GROUP_SPACING
        : Math.max(
            minDist * Math.pow(timeRatio, this.DISTANCE_DECAY),
            this.MIN_SPACING
          );

      return distance < requiredDistance;
    });
  }

  find(
    time: number,
    minDist: number,
    maxTries = this.DEFAULT_MAX_TRIES
  ): { x: number; y: number } {
    const width = 1 - this.MARGIN_DOUBLE * this.margin;
    const height = 1 - this.MARGIN_DOUBLE * this.margin;
    let bestPosition = this.DEFAULT_POSITION;
    let maxSpacing = 0;

    const lastPosition =
      this.positions.length > 0
        ? this.positions[this.positions.length - 1]
        : null;

    for (let attempt = 0; attempt < maxTries; attempt++) {
      let position;
      if (lastPosition && attempt < maxTries * 0.6) {
        const angle = this.rng() * Math.PI * 2;
        const radius = this.GROUP_SPACING * (0.4 + this.rng() * 0.4);
        position = {
          x: lastPosition.x + Math.cos(angle) * radius,
          y: lastPosition.y + Math.sin(angle) * radius,
        };
      } else {
        position = {
          x: this.margin + this.rng() * width,
          y: this.margin + this.rng() * height,
        };
      }

      if (this.valid(position.x, position.y, time, minDist)) {
        const minSpacing = this.calculateMinSpacing(
          position.x,
          position.y,
          time
        );
        if (minSpacing > maxSpacing) {
          maxSpacing = minSpacing;
          bestPosition = position;
        }
      }
    }

    if (maxSpacing === 0 && lastPosition) {
      return { x: 1 - lastPosition.x, y: 1 - lastPosition.y };
    }

    return bestPosition;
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
