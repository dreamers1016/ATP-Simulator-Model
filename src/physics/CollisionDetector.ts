import { Vector2D } from '../core/Vector2D';
import { Particle } from '../core/Particle';
import { Cell } from '../biology/Cell';
import type { Enzyme } from '../biology/Enzyme';
import type { SimConfig } from '../types';

export class CollisionDetector {
  private config: SimConfig;

  constructor(config: SimConfig) {
    this.config = config;
  }

  /**
   * Check all ATP particles against all active enzymes for capture.
   * O(n x m) where n = particles, m = enzymes.
   * Returns array of [particle, enzyme] pairs that should trigger capture.
   */
  findCaptures(cell: Cell): Array<[Particle, Enzyme]> {
    const captures: Array<[Particle, Enzyme]> = [];
    const activeEnzymes = cell.enzymes.filter(e => e.status === 'active');

    for (const particle of cell.particles) {
      if (particle.kind !== 'ATP' || particle.captured) continue;
      for (const enzyme of activeEnzymes) {
        if (enzyme.processingParticleId !== null) continue; // already busy
        const dist = particle.position.distanceTo(enzyme.position);
        if (dist <= this.config.captureRadius) {
          captures.push([particle, enzyme]);
          break; // one enzyme per particle
        }
      }
    }

    return captures;
  }

  /**
   * Reflect any particle that has escaped the cell ellipse back inside.
   * Uses the ellipse normal at the escape point.
   */
  reflectMembranes(cell: Cell): void {
    const { cellA, cellB, cellCenterX, cellCenterY, restitution } = this.config;

    for (const particle of cell.particles) {
      if (particle.captured) continue;

      const dx = particle.position.x - cellCenterX;
      const dy = particle.position.y - cellCenterY;
      const ellipseVal = (dx * dx) / (cellA * cellA) + (dy * dy) / (cellB * cellB);

      if (ellipseVal > 1) {
        // Push particle back to the ellipse surface
        const scale = 1 / Math.sqrt(ellipseVal);
        particle.position = new Vector2D(
          cellCenterX + dx * scale * 0.98, // slight inset to avoid repeated reflection
          cellCenterY + dy * scale * 0.98
        );

        // Reflect velocity using ellipse normal
        const normal = cell.ellipseNormal(particle.position);
        const dot = particle.velocity.dot(normal);
        particle.velocity = particle.velocity.sub(normal.scale(2 * dot * restitution));
      }
    }
  }
}
