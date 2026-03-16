import type { SimConfig, ExperimentId } from '../types';

export interface ExperimentStep {
  simTimeMs: number;
  params: Partial<SimConfig>;
  narrative: string;
}

export interface Experiment {
  id: ExperimentId;
  name: string;
  description: string;
  initialParams: Partial<SimConfig>;
  steps: ExperimentStep[];
}

export const EXPERIMENTS: Experiment[] = [
  {
    id: 'oxygen-depletion',
    name: 'Oxygen Depletion',
    description: 'O₂ drops from 100% → 5% over 30 seconds. Watch ATP fall as aerobic respiration fails.',
    initialParams: { oxygenConcentration: 1.0, glucoseAvailability: 1.0 },
    steps: [
      { simTimeMs: 10000, params: { oxygenConcentration: 0.6 }, narrative: '<strong>O₂ dropping.</strong> Mitochondria are producing less ATP per glucose molecule. ATP stores beginning to decline.' },
      { simTimeMs: 20000, params: { oxygenConcentration: 0.2 }, narrative: '<strong>Critical O₂ shortage.</strong> Aerobic respiration failing. The cell is about to switch to fermentation — producing only 2 ATP per glucose instead of 36.' },
      { simTimeMs: 30000, params: { oxygenConcentration: 0.05 }, narrative: '<strong>Fermentation mode.</strong> ATP production is 5× slower. Enzymes are shutting down in a cascade to conserve the remaining ATP. This is why oxygen debt causes muscle fatigue.' },
    ],
  },
  {
    id: 'mitochondrial-disease',
    name: 'Mitochondrial Disease',
    description: 'One mitochondrion goes offline. Explore reduced production capacity.',
    initialParams: { glucoseAvailability: 1.0, oxygenConcentration: 1.0 },
    steps: [
      { simTimeMs: 8000, params: { glucoseAvailability: 0.5 }, narrative: '<strong>Mitochondrial dysfunction.</strong> One mitochondrion is producing at 50% capacity — simulating a mutation that impairs the electron transport chain. Notice ATP levels slowly declining.' },
      { simTimeMs: 20000, params: { glucoseAvailability: 0.2 }, narrative: '<strong>Severe dysfunction.</strong> With production at 20%, the cell cannot meet energy demands. This mirrors diseases like MELAS where ATP deficiency causes cell death, especially in high-energy tissues like brain and muscle.' },
    ],
  },
  {
    id: 'fermentation',
    name: 'Metabolic Shift to Fermentation',
    description: 'Force low O₂ with high glucose. Compare aerobic vs anaerobic efficiency.',
    initialParams: { oxygenConcentration: 1.0, glucoseAvailability: 1.0 },
    steps: [
      { simTimeMs: 5000, params: { oxygenConcentration: 0.1 }, narrative: '<strong>Switching to fermentation.</strong> Glucose is abundant but oxygen is scarce. The cell now produces only 2 ATP per glucose via glycolysis instead of 36 via oxidative phosphorylation.' },
      { simTimeMs: 15000, params: { glucoseAvailability: 1.0, atpDemandRate: 3 }, narrative: '<strong>Rising demand, low supply.</strong> Even with high glucose, fermentation cannot keep up. This is why intense exercise causes lactic acid buildup — the cell borrows ATP capacity it cannot sustainably repay.' },
    ],
  },
];

/** Apply an experiment's initial params to a config object */
export function applyExperimentParams(config: SimConfig, params: Partial<SimConfig>): void {
  Object.assign(config, params);
}
