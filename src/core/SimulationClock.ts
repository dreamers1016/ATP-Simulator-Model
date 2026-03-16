export class SimulationClock {
  /** Simulation time in ms */
  private _simTime: number = 0;
  private _speedMultiplier: number = 1;
  private _paused: boolean = false;
  private _lastRealTime: number | null = null;

  /** Call at the start of each animation frame with performance.now() */
  tick(realTime: number): number {
    if (this._lastRealTime === null) {
      this._lastRealTime = realTime;
      return 0;
    }

    let realDt = realTime - this._lastRealTime;
    this._lastRealTime = realTime;

    // Cap dt to prevent explosion when tab is backgrounded
    realDt = Math.min(realDt, 50);

    if (this._paused) return 0;

    const simDt = realDt * this._speedMultiplier;
    this._simTime += simDt;
    return simDt;
  }

  get simTime(): number {
    return this._simTime;
  }

  get speedMultiplier(): number {
    return this._speedMultiplier;
  }

  set speedMultiplier(value: number) {
    this._speedMultiplier = Math.max(0.1, Math.min(5, value));
  }

  get paused(): boolean {
    return this._paused;
  }

  pause(): void {
    this._paused = true;
  }

  resume(): void {
    this._paused = false;
    // Reset last real time so we don't get a huge dt spike on resume
    this._lastRealTime = null;
  }

  toggle(): void {
    if (this._paused) this.resume();
    else this.pause();
  }

  reset(): void {
    this._simTime = 0;
    this._lastRealTime = null;
    this._paused = false;
  }
}
