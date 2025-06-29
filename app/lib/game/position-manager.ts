export class GlobalPositionManager {
  private positions: { x: number; y: number; time: number }[] = [];
  constructor(
    private margin: number,
    private isMobile: boolean,
    private rng: () => number
  ) {}
  register(x: number, y: number, time: number) {
    this.positions.push({ x, y, time });
  }
  valid(x: number, y: number, time: number, minDist: number) {
    const window = 4000;
    if (
      x < this.margin ||
      x > 1 - this.margin ||
      y < this.margin ||
      y > 1 - this.margin
    )
      return false;
    for (const p of this.positions) {
      const dt = Math.abs(time - p.time);
      if (dt < window) {
        const d = Math.hypot(x - p.x, y - p.y);
        const req = minDist * (1 - dt / window);
        if (d < req) return false;
      }
    }
    return true;
  }
  find(time: number, minDist: number, tries = 200) {
    const w = 1 - 2 * this.margin,
      h = 1 - 2 * this.margin;
    for (let i = 0; i < tries; i++) {
      const x = this.margin + this.rng() * w;
      const y = this.margin + this.rng() * h;
      if (this.valid(x, y, time, minDist)) return { x, y };
    }
    return { x: 0.5, y: 0.5 };
  }
}
