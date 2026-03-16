export class ConcentrationSensor {
  /** History of [simTime, atpCount] samples for graphing */
  readonly history: Array<[number, number]> = [];
  /** Rolling window duration in sim-ms */
  private windowMs: number;
  private sampleIntervalMs: number;
  private lastSampleTime: number = 0;

  constructor(windowMs: number = 10000, sampleIntervalMs: number = 100) {
    this.windowMs = windowMs;
    this.sampleIntervalMs = sampleIntervalMs;
  }

  /** Call each frame with current sim time and ATP count */
  sample(simTime: number, atpCount: number): void {
    if (simTime - this.lastSampleTime < this.sampleIntervalMs) return;
    this.lastSampleTime = simTime;
    this.history.push([simTime, atpCount]);
    // Trim history to rolling window
    const cutoff = simTime - this.windowMs;
    while (this.history.length > 0 && this.history[0][0] < cutoff) {
      this.history.shift();
    }
  }

  /** Latest ATP count, or 0 if no samples yet */
  get current(): number {
    return this.history.length > 0 ? this.history[this.history.length - 1][1] : 0;
  }

  reset(): void {
    this.history.length = 0;
    this.lastSampleTime = 0;
  }
}
