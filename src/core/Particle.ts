import { Vector2D } from './Vector2D';
import type { ParticleKind } from '../types';

let nextId = 0;

export class Particle {
  readonly id: number;
  kind: ParticleKind;
  position: Vector2D;
  velocity: Vector2D;
  acceleration: Vector2D;
  /** 0 = ATP (gold), 1 = ADP (blue) — lerped during hydrolysis */
  colorT: number;
  /** 0–1 for fade effects */
  alpha: number;
  captured: boolean;
  capturedBy: number | null;
  /** 1.0 on spawn, decays each frame — drives glow intensity */
  spawnIntensity: number;

  constructor(kind: ParticleKind, position: Vector2D, velocity?: Vector2D) {
    this.id = nextId++;
    this.kind = kind;
    this.position = position.clone();
    this.velocity = velocity ? velocity.clone() : Vector2D.zero();
    this.acceleration = Vector2D.zero();
    this.colorT = kind === 'ATP' ? 0 : 1;
    this.alpha = 1;
    this.captured = false;
    this.capturedBy = null;
    this.spawnIntensity = kind === 'ATP' ? 1.0 : 0;
  }

  /** Reset the ID counter (useful for simulation reset) */
  static resetIdCounter(): void {
    nextId = 0;
  }
}
