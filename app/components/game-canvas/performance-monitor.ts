export interface PerformanceMetrics {
  fps: number;
  frameTime: number;
  renderTime: number;
  syncDrift: number;
  activePoints: number;
  memoryUsage?: number;
}

class PerformanceMonitor {
  private frameTimes: number[] = [];
  private renderTimes: number[] = [];
  private lastFrameTime = 0;
  private maxSamples = 60;

  updateFrameTime(currentTime: number): void {
    if (this.lastFrameTime > 0) {
      const frameTime = currentTime - this.lastFrameTime;
      this.frameTimes.push(frameTime);

      if (this.frameTimes.length > this.maxSamples) {
        this.frameTimes.shift();
      }
    }
    this.lastFrameTime = currentTime;
  }

  startRender(): number {
    return performance.now();
  }

  endRender(startTime: number): void {
    const renderTime = performance.now() - startTime;
    this.renderTimes.push(renderTime);

    if (this.renderTimes.length > this.maxSamples) {
      this.renderTimes.shift();
    }
  }

  getMetrics(activePoints: number, syncDrift: number = 0): PerformanceMetrics {
    const avgFrameTime = this.frameTimes.length > 0
      ? this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length
      : 0;

    const avgRenderTime = this.renderTimes.length > 0
      ? this.renderTimes.reduce((a, b) => a + b, 0) / this.renderTimes.length
      : 0;

    const fps = avgFrameTime > 0 ? 1000 / avgFrameTime : 0;

    return {
      fps: Math.round(fps),
      frameTime: Math.round(avgFrameTime),
      renderTime: Math.round(avgRenderTime),
      syncDrift: Math.round(syncDrift),
      activePoints,
      memoryUsage: (performance as any).memory?.usedJSHeapSize
    };
  }

  reset(): void {
    this.frameTimes = [];
    this.renderTimes = [];
    this.lastFrameTime = 0;
  }
}

export const performanceMonitor = new PerformanceMonitor();
