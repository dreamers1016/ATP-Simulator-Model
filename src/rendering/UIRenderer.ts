export class UIRenderer {
  render(ctx: CanvasRenderingContext2D, atpCount: number, totalParticles: number, maxParticles: number): void {
    // Particle cap warning
    if (totalParticles >= maxParticles * 0.9) {
      ctx.save();
      ctx.font = 'bold 12px "Segoe UI", sans-serif';
      ctx.fillStyle = 'rgba(255, 100, 100, 0.9)';
      ctx.fillText(`⚠ Particle cap: ${totalParticles}/${maxParticles}`, 10, 20);
      ctx.restore();
    }

    // ATP count display
    ctx.save();
    ctx.font = '12px "Segoe UI", sans-serif';
    ctx.fillStyle = 'rgba(255, 215, 0, 0.8)';
    ctx.fillText(`ATP: ${atpCount}`, 10, ctx.canvas.height - 10);
    ctx.restore();
  }
}
