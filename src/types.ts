import type { Vector2D } from './core/Vector2D';

// ── Particle ──────────────────────────────────────────────────────────────────

export type ParticleKind = 'ATP' | 'ADP';

export interface ParticleState {
  id: number;
  kind: ParticleKind;
  position: Vector2D;
  velocity: Vector2D;
  /** 0 = ATP gold, 1 = ADP blue — lerped during hydrolysis animation */
  colorT: number;
  /** 0–1, for fade-in/out */
  alpha: number;
  /** Whether captured by an enzyme currently processing */
  captured: boolean;
  capturedBy: number | null; // enzyme id
}

// ── Enzyme ────────────────────────────────────────────────────────────────────

export type EnzymeStatus = 'active' | 'hydrolysing' | 'starved' | 'recovering' | 'inhibited';

export interface EnzymeState {
  id: number;
  position: Vector2D;
  status: EnzymeStatus;
  /** 0–1 for visual pulse phase */
  pulsePhase: number;
  /** ID of particle currently being hydrolysed */
  processingParticleId: number | null;
}

// ── DES Event System ──────────────────────────────────────────────────────────

export type EventType =
  | 'HYDROLYSIS_COMPLETE'
  | 'ENZYME_DEACTIVATE'
  | 'ENZYME_ACTIVATE';

export interface SimEvent {
  /** Simulation time (ms) when this event fires */
  time: number;
  type: EventType;
  payload: Record<string, unknown>;
  cancelled: boolean;
}

// ── Configuration ─────────────────────────────────────────────────────────────

export interface SimConfig {
  /** Cell ellipse semi-axes */
  cellA: number;
  cellB: number;
  cellCenterX: number;
  cellCenterY: number;

  /** ATP production interval in sim-ms */
  productionIntervalMs: number;
  /** Reduced production rate during starvation */
  starvationProductionIntervalMs: number;

  /** Max particles before warning */
  maxParticles: number;

  /** Enzyme capture radius in pixels */
  captureRadius: number;

  /** How long hydrolysis takes in sim-ms */
  hydrolysisTimeMs: number;

  /** ATP concentration threshold (count) below which starvation triggers */
  starvationThreshold: number;

  /** Starvation cascade base delay (ms before first enzyme deactivates) */
  starvationBaseDelayMs: number;
  /** Extra delay per enzyme index for cascade */
  starvationCascadeStepMs: number;

  /** Recovery threshold — ATP count above which enzymes recover */
  recoveryThreshold: number;

  /** Physics */
  brownianStrength: number;
  adpDriftStrength: number;
  /** Velocity retention per 16.67ms frame (0–1). 0.92 = keep 92% each frame. */
  damping: number;
  maxSpeed: number;
  restitution: number;

  // Biological parameters (runtime-tunable)
  glucoseAvailability: number;   // 0–1: multiplier on production rate
  oxygenConcentration: number;   // 0–1: <0.2 triggers fermentation (5× yield reduction)
  enzymeActivityLevel: number;   // 0–1: multiplier on captureRadius
  atpDemandRate: number;         // ATP particles/second drained as background demand
  temperature: number;           // °C: 37 = optimal; affects brownianStrength
  pH: number;                    // 6–8: 7.4 = optimal; affects enzyme activity
}

export const DEFAULT_CONFIG: SimConfig = {
  cellA: 280,
  cellB: 200,
  cellCenterX: 320,
  cellCenterY: 240,

  productionIntervalMs: 400,
  starvationProductionIntervalMs: 2000,

  maxParticles: 300,

  captureRadius: 18,
  hydrolysisTimeMs: 600,

  starvationThreshold: 8,
  starvationBaseDelayMs: 500,
  starvationCascadeStepMs: 200,
  recoveryThreshold: 15,

  brownianStrength: 0.8,
  adpDriftStrength: 0.15,
  damping: 0.92,
  maxSpeed: 3.5,
  restitution: 0.7,

  glucoseAvailability: 1.0,
  oxygenConcentration: 1.0,
  enzymeActivityLevel: 1.0,
  atpDemandRate: 0,
  temperature: 37,
  pH: 7.4,
};

export type SimMode = 'sandbox' | 'experiment';
export type ExperimentId = 'oxygen-depletion' | 'mitochondrial-disease' | 'fermentation';
