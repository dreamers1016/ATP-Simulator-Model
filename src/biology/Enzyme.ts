import { Vector2D } from '../core/Vector2D';
import type { EnzymeStatus, SimConfig } from '../types';

export class Enzyme {
  readonly id: number;
  readonly position: Vector2D;
  status: EnzymeStatus;
  pulsePhase: number = 0;
  processingParticleId: number | null = null;
  activityLevel: number = 1.0; // 0–1 multiplier from bio params
  constructor(id: number, position: Vector2D, _config: SimConfig) {
    this.id = id;
    this.position = position.clone();
    this.status = 'active';
  }

  update(dt: number): void {
    this.pulsePhase = (this.pulsePhase + dt * 0.004) % (2 * Math.PI);
  }

  /** Begin hydrolysis: capture the particle */
  startHydrolysis(particleId: number): void {
    this.processingParticleId = particleId;
    this.status = 'hydrolysing';
  }

  /** Hydrolysis complete: release particle as ADP */
  completeHydrolysis(): void {
    this.processingParticleId = null;
    this.status = 'active';
  }

  deactivate(): void {
    this.status = 'starved';
    // Cancel any in-progress hydrolysis
    this.processingParticleId = null;
  }

  /** Set status to active directly; caller handles timing via the DES event queue */
  activate(): void {
    this.status = 'active';
  }

  inhibit(): void { this.status = 'inhibited'; }
  restore(): void { if (this.status === 'inhibited') this.status = 'active'; }

  get isAvailable(): boolean {
    return this.status === 'active' && this.processingParticleId === null;
  }
}
