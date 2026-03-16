import { EXPERIMENTS } from '../simulation/Experiments';
import type { SimulationEngine } from '../simulation/SimulationEngine';
import type { SimConfig } from '../types';
import type { InfoPanel } from './InfoPanel';

export class ExperimentPanel {
  private engine: SimulationEngine;
  private infoPanel: InfoPanel;
  private activeId: string | null = null;
  private stepIndex: number = 0;
  private startSimTime: number = 0;

  constructor(engine: SimulationEngine, infoPanel: InfoPanel) {
    this.engine = engine;
    this.infoPanel = infoPanel;
    this.render();
  }

  private render(): void {
    const list = document.getElementById('experimentList')!;
    list.innerHTML = EXPERIMENTS.map(exp =>
      `<div class="exp-card" data-id="${exp.id}">
        <div class="exp-card-title">${exp.name}</div>
        <div class="exp-card-desc">${exp.description}</div>
      </div>`
    ).join('');
    list.addEventListener('click', e => {
      const card = (e.target as HTMLElement).closest('[data-id]') as HTMLElement | null;
      if (!card) return;
      this.start(card.dataset.id!);
      list.querySelectorAll('.exp-card').forEach(c => c.classList.toggle('active', c === card));
    });
  }

  private start(id: string): void {
    const exp = EXPERIMENTS.find(e => e.id === id);
    if (!exp) return;
    this.activeId = id;
    this.stepIndex = 0;
    this.startSimTime = this.engine.clock.simTime;
    this.engine.reset();
    for (const [k, v] of Object.entries(exp.initialParams)) {
      this.engine.updateBioParam(k as keyof SimConfig, v as never);
    }
    this.infoPanel.setNarrative(`<strong>${exp.name}</strong> — ${exp.description}`);
  }

  /** Call from main.ts onStatsUpdate to advance experiment steps */
  tick(): void {
    if (!this.activeId) return;
    const exp = EXPERIMENTS.find(e => e.id === this.activeId)!;
    if (this.stepIndex >= exp.steps.length) return;
    const elapsed = this.engine.clock.simTime - this.startSimTime;
    const step = exp.steps[this.stepIndex];
    if (elapsed >= step.simTimeMs) {
      for (const [k, v] of Object.entries(step.params)) {
        this.engine.updateBioParam(k as keyof SimConfig, v as never);
      }
      this.infoPanel.setNarrative(step.narrative);
      this.stepIndex++;
    }
  }
}
