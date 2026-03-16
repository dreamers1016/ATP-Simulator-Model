import type { Cell } from '../biology/Cell';

export class CellRenderer {
  showLabels: boolean = true;
  private phase: number = 0;

  private membraneColor(fraction: number, opacity: number): string {
    // fraction 0–1: 0 = critical (red), 1 = healthy (green)
    const r = Math.round(220 - 100 * fraction);
    const g = Math.round(80 + 140 * fraction);
    return `rgba(${r}, ${g}, 80, ${opacity})`;
  }

  render(ctx: CanvasRenderingContext2D, cell: Cell): void {
    this.phase += 0.02;
    this.renderMembrane(ctx, cell);
    this.renderMitochondria(ctx, cell);
    this.renderEnzymes(ctx, cell);
  }

  private renderMembrane(ctx: CanvasRenderingContext2D, cell: Cell): void {
    const { cellCenterX: cx, cellCenterY: cy, cellA: a, cellB: b } = cell.config;
    const f = Math.min(1, cell.atpCount / Math.max(1, cell.config.maxParticles * 0.3));

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, b / a);

    // Outer glow
    const gradient = ctx.createRadialGradient(0, 0, a * 0.85, 0, 0, a);
    gradient.addColorStop(0, this.membraneColor(f, 0));
    gradient.addColorStop(1, this.membraneColor(f, 0.08));
    ctx.beginPath();
    ctx.arc(0, 0, a, 0, Math.PI * 2);
    ctx.fillStyle = gradient;
    ctx.fill();

    // Membrane border — subtle heartbeat pulse on opacity
    ctx.beginPath();
    ctx.arc(0, 0, a, 0, Math.PI * 2);
    ctx.strokeStyle = this.membraneColor(f, 0.4 + 0.1 * Math.sin(this.phase));
    ctx.lineWidth = 2 / (b / a);
    ctx.stroke();

    ctx.restore();

    if (this.showLabels) {
      ctx.save();
      ctx.font = '11px "Segoe UI", sans-serif';
      ctx.fillStyle = this.membraneColor(f, 0.6);
      ctx.fillText('Cell membrane', cx - a + 8, cy - b + 18);
      ctx.restore();
    }
  }

  private renderMitochondria(ctx: CanvasRenderingContext2D, cell: Cell): void {
    for (const mito of cell.mitochondria) {
      ctx.save();
      ctx.translate(mito.position.x, mito.position.y);
      ctx.rotate(mito.rotation);

      // Pulsing glow
      const basePulse = 0.5 + 0.5 * mito.productionIntensity;
      const pulse = basePulse * (0.7 + 0.3 * Math.sin(mito.pulsePhase));
      const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, mito.radiusA);
      gradient.addColorStop(0, `rgba(255, 160, 60, ${0.7 * pulse})`);
      gradient.addColorStop(1, `rgba(200, 80, 20, 0)`);

      ctx.beginPath();
      ctx.ellipse(0, 0, mito.radiusA, mito.radiusB, 0, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();

      // Border
      ctx.strokeStyle = `rgba(255, 180, 80, ${0.8 * pulse})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Inner membrane fold lines (cristae)
      ctx.strokeStyle = `rgba(255, 200, 100, ${0.3 * pulse})`;
      ctx.lineWidth = 0.8;
      for (let i = -1; i <= 1; i++) {
        const x = i * (mito.radiusA * 0.3);
        ctx.beginPath();
        ctx.moveTo(x, -mito.radiusB * 0.7);
        ctx.lineTo(x, mito.radiusB * 0.7);
        ctx.stroke();
      }

      ctx.restore();

      if (this.showLabels) {
        ctx.save();
        ctx.font = '10px "Segoe UI", sans-serif';
        ctx.fillStyle = 'rgba(255, 180, 80, 0.8)';
        ctx.fillText('Mitochondria', mito.position.x - 35, mito.position.y + mito.radiusB + 14);
        ctx.restore();
      }
    }
  }

  private renderEnzymes(ctx: CanvasRenderingContext2D, cell: Cell): void {
    for (const enzyme of cell.enzymes) {
      ctx.save();
      ctx.translate(enzyme.position.x, enzyme.position.y);

      const isStarved = enzyme.status === 'starved' || enzyme.status === 'recovering';
      const isInhibited = enzyme.status === 'inhibited';
      const isHydrolysing = enzyme.status === 'hydrolysing';
      const pulse = 0.5 + 0.5 * Math.sin(enzyme.pulsePhase);

      // Hexagon path
      const size = 14;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3 - Math.PI / 6;
        const x = size * Math.cos(angle);
        const y = size * Math.sin(angle);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath();

      if (isStarved) {
        ctx.fillStyle = 'rgba(80, 80, 90, 0.7)';
        ctx.strokeStyle = 'rgba(100, 100, 120, 0.5)';
      } else if (isInhibited) {
        ctx.fillStyle = `rgba(180, 100, 20, ${0.5 + 0.2 * pulse})`;
        ctx.strokeStyle = `rgba(245, 158, 11, ${0.7 + 0.3 * pulse})`;
      } else if (isHydrolysing) {
        ctx.fillStyle = `rgba(40, 180, 160, ${0.6 + 0.4 * pulse})`;
        ctx.strokeStyle = `rgba(80, 220, 200, ${0.8 + 0.2 * pulse})`;
      } else {
        ctx.fillStyle = `rgba(30, 160, 140, ${0.5 + 0.2 * pulse})`;
        ctx.strokeStyle = `rgba(60, 200, 180, ${0.7 + 0.3 * pulse})`;
      }

      ctx.lineWidth = isHydrolysing ? 2.5 : 1.5;
      ctx.fill();
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, Math.PI * 2);
      ctx.fillStyle = (isStarved || isInhibited) ? 'rgba(100,100,120,0.6)' : `rgba(120, 240, 220, ${0.8 * pulse})`;
      ctx.fill();

      ctx.restore();

      if (this.showLabels) {
        ctx.save();
        ctx.font = '10px "Segoe UI", sans-serif';
        ctx.fillStyle = isStarved ? 'rgba(150, 150, 170, 0.7)' : isInhibited ? 'rgba(245, 158, 11, 0.8)' : 'rgba(80, 200, 180, 0.8)';
        const label = isStarved ? 'Enzyme (starved)' : isInhibited ? 'Enzyme (inhibited)' : 'Enzyme';
        ctx.fillText(label, enzyme.position.x - 28, enzyme.position.y + 26);
        ctx.restore();
      }
    }
  }
}
