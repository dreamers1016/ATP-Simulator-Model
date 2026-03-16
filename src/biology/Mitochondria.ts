import { Vector2D } from '../core/Vector2D';
import { Particle } from '../core/Particle';
import type { SimConfig } from '../types';

export class Mitochondria {
  readonly id: number;
  readonly position: Vector2D;
  /** Semi-major and semi-minor axes for the elongated oval shape */
  readonly radiusA: number;
  readonly radiusB: number;
  readonly rotation: number; // radians

  private accumulatedTime: number = 0;
  private productionInterval: number;

  /** Visual pulse phase 0–2π */
  pulsePhase: number = 0;
  /** Spikes to 1.0 on each spawn, decays each frame — drives visual glow intensity */
  productionIntensity: number = 0;

  constructor(
    id: number,
    position: Vector2D,
    radiusA: number,
    radiusB: number,
    rotation: number,
    config: SimConfig
  ) {
    this.id = id;
    this.position = position;
    this.radiusA = radiusA;
    this.radiusB = radiusB;
    this.rotation = rotation;
    this.productionInterval = config.productionIntervalMs;
  }

  setProductionInterval(intervalMs: number): void {
    this.productionInterval = intervalMs;
  }

  /**
   * Update accumulated time, spawn ATP particles when interval reached.
   * Returns array of newly spawned particles (may be empty).
   */
  update(dt: number): Particle[] {
    this.accumulatedTime += dt;
    this.pulsePhase = (this.pulsePhase + dt * 0.003) % (2 * Math.PI);

    const spawned: Particle[] = [];
    while (this.accumulatedTime >= this.productionInterval) {
      this.accumulatedTime -= this.productionInterval;
      spawned.push(this.spawnATP());
      this.productionIntensity = 1.0; // spike on spawn
    }
    this.productionIntensity *= 0.97; // decay
    return spawned;
  }

  private spawnATP(): Particle {
    // Eject from a random point on the mitochondria surface
    const ejectionPoint = this.randomSurfacePoint();
    // Initial velocity: outward from center + small random component
    const outward = ejectionPoint.sub(this.position).normalize();
    const speed = 1.5 + Math.random() * 1.0;
    const velocity = outward.scale(speed).add(
      Vector2D.randomUnit().scale(0.5)
    );
    return new Particle('ATP', ejectionPoint, velocity);
  }

  private randomSurfacePoint(): Vector2D {
    // Random angle on the ellipse surface, then rotate by this.rotation
    const t = Math.random() * 2 * Math.PI;
    const localX = this.radiusA * Math.cos(t);
    const localY = this.radiusB * Math.sin(t);
    // Rotate
    const cos = Math.cos(this.rotation);
    const sin = Math.sin(this.rotation);
    return new Vector2D(
      this.position.x + localX * cos - localY * sin,
      this.position.y + localX * sin + localY * cos
    );
  }
}
