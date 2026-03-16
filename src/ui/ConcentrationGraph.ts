import type { ConcentrationSensor } from '../core/ConcentrationSensor';

export class ConcentrationGraph {
  private ctx: CanvasRenderingContext2D;
  private sensor: ConcentrationSensor;
  private threshold: number;

  constructor(canvas: HTMLCanvasElement, sensor: ConcentrationSensor, threshold: number) {
    this.ctx = canvas.getContext('2d')!;
    this.sensor = sensor;
    this.threshold = threshold;
  }

  render(): void {
    const ctx = this.ctx;
    const w = ctx.canvas.width;
    const h = ctx.canvas.height;
    const padding = { top: 20, right: 16, bottom: 28, left: 40 };

    // Clear
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#050510';
    ctx.fillRect(0, 0, w, h);

    const history = this.sensor.history;
    if (history.length < 2) {
      ctx.fillStyle = '#444';
      ctx.font = '12px "Segoe UI", sans-serif';
      ctx.fillText('Collecting data...', w / 2 - 50, h / 2);
      return;
    }

    const plotW = w - padding.left - padding.right;
    const plotH = h - padding.top - padding.bottom;

    // Find time range
    const tMin = history[0][0];
    const tMax = history[history.length - 1][0];
    const tRange = Math.max(tMax - tMin, 1000);

    // Find value range (min 20 to avoid tiny graph)
    const maxVal = Math.max(...history.map(([, v]) => v), 20);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padding.top + (plotH * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(padding.left + plotW, y);
      ctx.stroke();
      const label = Math.round(maxVal * (1 - i / 4));
      ctx.fillStyle = 'rgba(180,180,180,0.6)';
      ctx.font = '9px "Segoe UI", sans-serif';
      ctx.fillText(String(label), 2, y + 3);
    }

    // Threshold line
    const thresholdY = padding.top + plotH * (1 - this.threshold / maxVal);
    if (thresholdY > padding.top && thresholdY < padding.top + plotH) {
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = 'rgba(255, 60, 60, 0.7)';
      ctx.lineWidth = 1.5;
      ctx.moveTo(padding.left, thresholdY);
      ctx.lineTo(padding.left + plotW, thresholdY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(255, 80, 80, 0.8)';
      ctx.font = '9px "Segoe UI", sans-serif';
      ctx.fillText('starvation', padding.left + 2, thresholdY - 3);
    }

    // Line graph with gradient fill
    const toX = (t: number) => padding.left + ((t - tMin) / tRange) * plotW;
    const toY = (v: number) => padding.top + plotH * (1 - v / maxVal);

    // Gradient fill
    const grad = ctx.createLinearGradient(0, padding.top, 0, padding.top + plotH);
    grad.addColorStop(0, 'rgba(255, 215, 0, 0.25)');
    grad.addColorStop(1, 'rgba(255, 215, 0, 0.02)');

    ctx.beginPath();
    ctx.moveTo(toX(history[0][0]), toY(history[0][1]));
    for (let i = 1; i < history.length; i++) {
      ctx.lineTo(toX(history[i][0]), toY(history[i][1]));
    }
    ctx.lineTo(toX(history[history.length - 1][0]), padding.top + plotH);
    ctx.lineTo(toX(history[0][0]), padding.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Line
    ctx.beginPath();
    ctx.moveTo(toX(history[0][0]), toY(history[0][1]));
    for (let i = 1; i < history.length; i++) {
      ctx.lineTo(toX(history[i][0]), toY(history[i][1]));
    }
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Axes
    ctx.strokeStyle = 'rgba(180,180,180,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padding.left, padding.top);
    ctx.lineTo(padding.left, padding.top + plotH);
    ctx.lineTo(padding.left + plotW, padding.top + plotH);
    ctx.stroke();

    // Labels
    ctx.fillStyle = 'rgba(200,200,200,0.8)';
    ctx.font = 'bold 10px "Segoe UI", sans-serif';
    ctx.fillText('ATP Concentration', padding.left, padding.top - 6);
    ctx.fillStyle = 'rgba(150,150,150,0.6)';
    ctx.font = '9px "Segoe UI", sans-serif';
    ctx.fillText('← 10 seconds →', padding.left + plotW / 2 - 35, h - 4);
  }
}
