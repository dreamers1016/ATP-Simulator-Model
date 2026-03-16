export class InfoPanel {
  private el: HTMLElement;
  private lastState: string = '';
  private narrative: string = '';

  setNarrative(html: string): void {
    this.narrative = html;
    this.lastState = ''; // force re-render
  }

  clearNarrative(): void {
    this.narrative = '';
    this.lastState = '';
  }

  constructor() {
    this.el = document.getElementById('infoPanel')!;
  }

  update(atpCount: number, enzymeStatuses: string[], starvationMode: boolean): void {
    const activeCount = enzymeStatuses.filter(s => s === 'active' || s === 'hydrolysing').length;
    const starvedCount = enzymeStatuses.filter(s => s === 'starved').length;
    const total = enzymeStatuses.length;

    let state: string;
    let message: string;

    if (starvationMode && atpCount < 5) {
      state = 'critical';
      message = `<strong>⚠ Critical ATP shortage!</strong> Only ${atpCount} ATP molecules remain.
        ${starvedCount}/${total} enzymes have shut down to conserve energy.
        This is the cell's emergency brake — without it, enzymes would consume the last ATP and leave none for survival.`;
    } else if (starvationMode) {
      state = 'starvation';
      message = `<strong>⚡ Starvation mode active.</strong> ATP production is severely reduced.
        ${starvedCount > 0 ? `${starvedCount}/${total} enzymes are shutting down in a cascade` : 'Enzymes are still running but will soon feel the shortage'}.
        Watch the concentration graph — the ATP line will fall toward the red threshold.`;
    } else if (atpCount < 10) {
      state = 'low';
      message = `<strong>ATP levels dropping.</strong> Only ${atpCount} ATP molecules in the cell.
        ${starvedCount > 0 ? `${starvedCount} enzyme(s) have deactivated` : 'Enzymes are about to enter starvation response'}.
        The cell senses this automatically — this is why ATP is a control signal, not just fuel.`;
    } else if (atpCount > 40) {
      state = 'high';
      message = `<strong>Healthy ATP surplus.</strong> ${atpCount} ATP molecules circulating.
        All ${activeCount} enzymes are running at full capacity.
        The gold particles you see are ATP — each one carries chemical energy from the mitochondria to wherever it's needed.`;
    } else {
      state = 'normal';
      message = `<strong>Normal cellular operation.</strong> ${atpCount} ATP molecules available.
        ${activeCount}/${total} enzymes active.
        ATP (gold) is produced by mitochondria (orange), consumed by enzymes (teal), and recycled as ADP (blue) which drifts back to be recharged.`;
    }

    if (state !== this.lastState || this.narrative) {
      this.lastState = state;
      this.el.innerHTML = this.narrative
        ? `${this.narrative}<br><small style="opacity:0.7">${message}</small>`
        : message;
    }
  }
}
