import type { Particle } from '../core/Particle';

// ATP: gold glow
const ATP_RADIUS = 4;
const ATP_GLOW_COLOR = 'rgba(255, 215, 0, 0.6)';
const ATP_SHADOW_BLUR = 15;

// ADP: muted blue, no glow
const ADP_RADIUS = 3;

// Intermediate color lerp (used during hydrolysis)
function lerpColor(t: number): string {
  // t=0: ATP gold (255,215,0), t=1: ADP blue (74,144,217)
  const r = Math.round(255 + (74 - 255) * t);
  const g = Math.round(215 + (144 - 215) * t);
  const b = Math.round(0 + (217 - 0) * t);
  return `rgb(${r},${g},${b})`;
}

export class ParticleRenderer {
  render(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    for (const p of particles) {
      if (p.alpha <= 0) continue;
      ctx.save();
      ctx.globalAlpha = p.alpha;

      const color = lerpColor(p.colorT);
      const radius = ATP_RADIUS + (ADP_RADIUS - ATP_RADIUS) * p.colorT;

      // Glow only for ATP-ish particles (colorT < 0.5)
      if (p.colorT < 0.5) {
        const glowIntensity = (1 - p.colorT * 2) * (0.4 + 0.6 * p.spawnIntensity);
        ctx.shadowBlur = ATP_SHADOW_BLUR * glowIntensity;
        ctx.shadowColor = ATP_GLOW_COLOR;
      } else {
        ctx.shadowBlur = 0;
      }

      ctx.beginPath();
      ctx.arc(p.position.x, p.position.y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      // Small white highlight for depth
      if (p.colorT < 0.8) {
        ctx.beginPath();
        ctx.arc(p.position.x - radius * 0.3, p.position.y - radius * 0.3, radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.4)';
        ctx.fill();
      }

      ctx.restore();
    }
  }
}
