import type { Cell } from '../biology/Cell';
import { CellRenderer } from './CellRenderer';
import { ParticleRenderer } from './ParticleRenderer';
import { UIRenderer } from './UIRenderer';

export class Renderer {
  private cellRenderer: CellRenderer;
  private particleRenderer: ParticleRenderer;
  private uiRenderer: UIRenderer;
  private ctx: CanvasRenderingContext2D;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
    this.cellRenderer = new CellRenderer();
    this.particleRenderer = new ParticleRenderer();
    this.uiRenderer = new UIRenderer();
  }

  set showLabels(value: boolean) {
    this.cellRenderer.showLabels = value;
  }

  render(cell: Cell, atpCount: number): void {
    const ctx = this.ctx;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;

    // Clear
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, w, h);

    // Painter's algorithm (back to front):
    // 1. Cell structure (membrane, organelles)
    this.cellRenderer.render(ctx, cell);
    // 2. Particles
    this.particleRenderer.render(ctx, cell.particles);
    // 3. UI overlays
    this.uiRenderer.render(ctx, atpCount, cell.particles.length, cell.config.maxParticles);
  }
}
