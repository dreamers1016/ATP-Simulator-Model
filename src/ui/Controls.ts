import type { SimulationEngine } from '../simulation/SimulationEngine';

export class Controls {
  private engine: SimulationEngine;
  private starvationActive: boolean = false;

  constructor(engine: SimulationEngine) {
    this.engine = engine;
    this.init();
  }

  private init(): void {
    const pauseBtn = document.getElementById('pauseBtn') as HTMLButtonElement;
    const starvationBtn = document.getElementById('starvationBtn') as HTMLButtonElement;
    const resetBtn = document.getElementById('resetBtn') as HTMLButtonElement;
    const speedSlider = document.getElementById('speedSlider') as HTMLInputElement;
    const speedDisplay = document.getElementById('speedDisplay') as HTMLSpanElement;

    pauseBtn.addEventListener('click', () => {
      this.engine.clock.toggle();
      pauseBtn.textContent = this.engine.clock.paused ? '▶ Play' : '⏸ Pause';
      pauseBtn.classList.toggle('active', this.engine.clock.paused);
    });

    starvationBtn.addEventListener('click', () => {
      this.starvationActive = !this.starvationActive;
      this.engine.setStarvationMode(this.starvationActive);
      starvationBtn.textContent = this.starvationActive ? '⚡ Starvation: ON' : '⚡ Starvation Mode';
      starvationBtn.classList.toggle('active', this.starvationActive);
    });

    resetBtn.addEventListener('click', () => {
      this.starvationActive = false;
      starvationBtn.textContent = '⚡ Starvation Mode';
      starvationBtn.classList.remove('active');
      pauseBtn.textContent = '⏸ Pause';
      pauseBtn.classList.remove('active');
      this.engine.reset();
    });

    speedSlider.addEventListener('input', () => {
      const value = parseFloat(speedSlider.value);
      this.engine.clock.speedMultiplier = value;
      speedDisplay.textContent = `${value.toFixed(1)}x`;
    });

    // Labels toggle is handled by main.ts which has reference to renderer
    return;
  }

  // Expose labels toggle for main.ts to wire up separately
  static wireLabels(renderer: import('../rendering/Renderer').Renderer): void {
    const labelsToggle = document.getElementById('labelsToggle') as HTMLInputElement;
    labelsToggle.addEventListener('change', () => {
      renderer.showLabels = labelsToggle.checked;
    });
  }

  static wireModes(paramPanel: HTMLElement, experimentPanel: HTMLElement, experimentPanelObj: import('./ExperimentPanel').ExperimentPanel, infoPanel: import('./InfoPanel').InfoPanel): void {
    document.getElementById('tabSandbox')?.addEventListener('click', () => {
      document.getElementById('tabSandbox')!.classList.add('active');
      document.getElementById('tabExperiment')!.classList.remove('active');
      paramPanel.style.display = '';
      experimentPanel.style.display = 'none';
      infoPanel.clearNarrative();
    });
    document.getElementById('tabExperiment')?.addEventListener('click', () => {
      document.getElementById('tabExperiment')!.classList.add('active');
      document.getElementById('tabSandbox')!.classList.remove('active');
      paramPanel.style.display = 'none';
      experimentPanel.style.display = '';
    });
    // Suppress unused parameter warning
    void experimentPanelObj;
  }
}
