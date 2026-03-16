import { Vector2D } from '../core/Vector2D';
import { Particle } from '../core/Particle';
import type { SimConfig } from '../types';

/** Box-Muller transform: generates two independent standard-normal samples */
function gaussianPair(): [number, number] {
  let u1: number, u2: number;
  // Avoid log(0)
  do { u1 = Math.random(); } while (u1 === 0);
  u2 = Math.random();
  const mag = Math.sqrt(-2 * Math.log(u1));
  return [
    mag * Math.cos(2 * Math.PI * u2),
    mag * Math.sin(2 * Math.PI * u2),
  ];
}

export class BrownianMotion {
  private config: SimConfig;
  private mitoCenterX: number;
  private mitoCenterY: number;

  constructor(config: SimConfig, mitoCenterX: number, mitoCenterY: number) {
    this.config = config;
    this.mitoCenterX = mitoCenterX;
    this.mitoCenterY = mitoCenterY;
  }

  /** Apply Brownian (and optional drift) force to a particle's acceleration */
  apply(particle: Particle): void {
    if (particle.captured) return;

    const [z0, z1] = gaussianPair();
    // Temperature effect: 37°C = 1.0; scale linearly ±4% per degree
    const tempFactor = 1 + (this.config.temperature - 37) * 0.04;
    const strength = this.config.brownianStrength * Math.max(0.1, tempFactor);
    let fx = z0 * strength;
    let fy = z1 * strength;

    // ADP particles drift back toward mitochondria
    if (particle.kind === 'ADP') {
      const dx = this.mitoCenterX - particle.position.x;
      const dy = this.mitoCenterY - particle.position.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      fx += (dx / dist) * this.config.adpDriftStrength;
      fy += (dy / dist) * this.config.adpDriftStrength;
    }

    particle.acceleration = particle.acceleration.add(new Vector2D(fx, fy));
  }
}
