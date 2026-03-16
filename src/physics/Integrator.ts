import { Particle } from '../core/Particle';
import type { SimConfig } from '../types';

export class Integrator {
  private config: SimConfig;

  constructor(config: SimConfig) {
    this.config = config;
  }

  /**
   * Integrate one particle for dt milliseconds.
   * Uses semi-implicit Euler: velocity updated first, then position.
   */
  integrate(particle: Particle, dt: number): void {
    if (particle.captured) return;

    const dtSeconds = dt / 1000;

    // Semi-implicit Euler: update velocity with acceleration first
    particle.velocity = particle.velocity.add(particle.acceleration.scale(dtSeconds));

    // config.damping is the velocity retention factor (0.92 = keep 92% per 16.67ms frame)
    // Frame-rate-independent: same energy dissipation at any fps
    const dampingPerFrame = Math.pow(this.config.damping, dt / 16.67);
    particle.velocity = particle.velocity.scale(dampingPerFrame);

    // Clamp to max speed (prevents tunnel-through)
    const speed = particle.velocity.length();
    if (speed > this.config.maxSpeed) {
      particle.velocity = particle.velocity.scale(this.config.maxSpeed / speed);
    }

    // Update position
    // Note: multiply by a pixel-per-ms scale factor.
    // velocity is in pixels/frame-unit, we scale by dt to get pixel displacement
    particle.position = particle.position.add(particle.velocity.scale(dt / 16.67));

    // Reset acceleration for next frame
    particle.acceleration = particle.acceleration.scale(0);
  }
}
