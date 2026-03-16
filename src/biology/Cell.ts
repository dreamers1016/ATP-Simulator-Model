import { Vector2D } from '../core/Vector2D';
import { Particle } from '../core/Particle';
import type { SimConfig } from '../types';
import type { Mitochondria } from './Mitochondria';
import type { Enzyme } from './Enzyme';

export class Cell {
  readonly config: SimConfig;
  particles: Particle[] = [];
  mitochondria: Mitochondria[] = [];
  enzymes: Enzyme[] = [];

  constructor(config: SimConfig) {
    this.config = config;
  }

  /** Returns true if the point is inside the cell ellipse */
  containsPoint(p: Vector2D): boolean {
    const dx = p.x - this.config.cellCenterX;
    const dy = p.y - this.config.cellCenterY;
    return (dx * dx) / (this.config.cellA * this.config.cellA) +
           (dy * dy) / (this.config.cellB * this.config.cellB) <= 1;
  }

  /** Outward normal at a point on the ellipse surface */
  ellipseNormal(p: Vector2D): Vector2D {
    const dx = p.x - this.config.cellCenterX;
    const dy = p.y - this.config.cellCenterY;
    return new Vector2D(
      dx / (this.config.cellA * this.config.cellA),
      dy / (this.config.cellB * this.config.cellB)
    ).normalize();
  }

  /** Add a particle, respecting max cap */
  addParticle(particle: Particle): boolean {
    if (this.particles.length >= this.config.maxParticles) return false;
    this.particles.push(particle);
    return true;
  }

  removeParticle(id: number): void {
    this.particles = this.particles.filter(p => p.id !== id);
  }

  getParticleById(id: number): Particle | undefined {
    return this.particles.find(p => p.id === id);
  }

  /** Count of ATP particles currently in the cell */
  get atpCount(): number {
    return this.particles.filter(p => p.kind === 'ATP').length;
  }

  reset(): void {
    this.particles = [];
    this.mitochondria = [];
    this.enzymes = [];
  }
}
