import { Cell } from '../biology/Cell';
import { Mitochondria } from '../biology/Mitochondria';
import { Enzyme } from '../biology/Enzyme';
import { EventQueue } from '../core/EventQueue';
import { SimulationClock } from '../core/SimulationClock';
import { ConcentrationSensor } from '../core/ConcentrationSensor';
import { BrownianMotion } from '../physics/BrownianMotion';
import { Integrator } from '../physics/Integrator';
import { CollisionDetector } from '../physics/CollisionDetector';
import { Vector2D } from '../core/Vector2D';
import { Particle } from '../core/Particle';
import { DEFAULT_CONFIG, type SimConfig } from '../types';

export class SimulationEngine {
  readonly cell: Cell;
  readonly clock: SimulationClock;
  readonly sensor: ConcentrationSensor;

  private _eventQueue: EventQueue;
  private config: SimConfig;
  private brownian: BrownianMotion;
  private integrator: Integrator;
  private collisionDetector: CollisionDetector;

  private rafId: number | null = null;
  private starvationMode: boolean = false;
  private purgeCounter: number = 0;
  private _demandAccumulator: number = 0;

  // Callbacks for UI
  onRender?: (dt: number) => void;
  onStatsUpdate?: (atpCount: number, particleCount: number, starvation: boolean) => void;

  constructor(config: SimConfig = DEFAULT_CONFIG) {
    this.config = config;
    this.cell = new Cell(config);
    this.clock = new SimulationClock();
    this._eventQueue = new EventQueue();
    this.sensor = new ConcentrationSensor(10000, 100);

    // Physics helpers — mitochondria center for ADP drift
    const mitoCenter = { x: config.cellCenterX - 80, y: config.cellCenterY };
    this.brownian = new BrownianMotion(config, mitoCenter.x, mitoCenter.y);
    this.integrator = new Integrator(config);
    this.collisionDetector = new CollisionDetector(config);

    this.initOrganelles();
  }

  /** Public read-only access to the event queue */
  get eventQueue(): EventQueue {
    return this._eventQueue;
  }

  private initOrganelles(): void {
    // ATP production is handled continuously by Mitochondria.update(dt) — no DES scheduling needed for production
    // Two mitochondria on the left side of the cell
    const cx = this.config.cellCenterX;
    const cy = this.config.cellCenterY;
    this.cell.mitochondria = [
      new Mitochondria(0, new Vector2D(cx - 100, cy - 50), 30, 12, -0.4, this.config),
      new Mitochondria(1, new Vector2D(cx - 80, cy + 60), 25, 10, 0.3, this.config),
    ];

    // Four enzymes distributed around the cell interior
    this.cell.enzymes = [
      new Enzyme(0, new Vector2D(cx + 80, cy - 60), this.config),
      new Enzyme(1, new Vector2D(cx + 100, cy + 40), this.config),
      new Enzyme(2, new Vector2D(cx - 20, cy + 100), this.config),
      new Enzyme(3, new Vector2D(cx + 40, cy - 110), this.config),
    ];
  }

  start(): void {
    if (this.rafId !== null) return;
    this.loop(performance.now());
  }

  stop(): void {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private loop(realTime: number): void {
    this.rafId = requestAnimationFrame(t => this.loop(t));
    const dt = this.clock.tick(realTime);
    if (dt === 0) {
      // Paused — still render
      this.onRender?.(0);
      return;
    }
    this.step(dt);
  }

  step(dt: number): void {
    const simTime = this.clock.simTime;

    // 1. Process all due DES events
    this._eventQueue.processUpTo(simTime, event => this.handleEvent(event));

    // 2. Update mitochondria (spawn ATP via accumulated time)
    for (const mito of this.cell.mitochondria) {
      const newParticles = mito.update(dt);
      for (const p of newParticles) {
        if (!this.cell.addParticle(p)) {
          console.warn('ATP particle cap reached!');
        }
      }
    }

    // Sync mitochondria production interval with current bio params
    const interval = this.effectiveProductionInterval;
    for (const mito of this.cell.mitochondria) {
      mito.setProductionInterval(interval);
    }

    // 3. Update enzyme pulse phases
    for (const enzyme of this.cell.enzymes) {
      enzyme.update(dt);
    }

    // Sync enzyme activity from bio params; inhibit if pH or temp out of range
    const inhibited = this.config.pH < 6.5 || this.config.pH > 7.5 ||
                      this.config.temperature < 25 || this.config.temperature > 42;
    for (const enzyme of this.cell.enzymes) {
      enzyme.activityLevel = this.config.enzymeActivityLevel;
      if (inhibited && enzyme.status === 'active') enzyme.inhibit();
      else if (!inhibited && enzyme.status === 'inhibited') enzyme.restore();
    }

    // 4. Apply Brownian motion + integrate all particles
    for (const particle of this.cell.particles) {
      this.brownian.apply(particle);
      this.integrator.integrate(particle, dt);
      // Smooth colorT transition: captured particles gradually shift toward ADP color
      if (particle.captured && particle.colorT < 1.0) {
        particle.colorT = Math.min(1.0, particle.colorT + dt * 0.003);
      }
      if (particle.spawnIntensity > 0) {
        particle.spawnIntensity = Math.max(0, particle.spawnIntensity - dt * 0.0008);
      }
    }

    // 5. Collision detection: enzyme captures + membrane reflection
    const captures = this.collisionDetector.findCaptures(this.cell);
    for (const [particle, enzyme] of captures) {
      particle.captured = true;
      particle.capturedBy = enzyme.id;
      enzyme.startHydrolysis(particle.id);
      // Schedule hydrolysis completion
      this._eventQueue.schedule(
        simTime + this.config.hydrolysisTimeMs,
        'HYDROLYSIS_COMPLETE',
        { particleId: particle.id, enzymeId: enzyme.id }
      );
    }

    this.collisionDetector.reflectMembranes(this.cell);

    // 5b. ADP recycling — remove ADP particles that reach mitochondria (frees cap for new ATP)
    this.cell.particles = this.cell.particles.filter(p => {
      if (p.kind !== 'ADP' || p.captured) return true;
      return !this.cell.mitochondria.some(m => p.position.distanceTo(m.position) < m.radiusA + 12);
    });

    // 6. ConcentrationSensor sample + starvation feedback
    const atpCount = this.cell.atpCount;
    this.sensor.sample(simTime, atpCount);
    this.checkStarvationFeedback(atpCount, simTime);

    // 7. Render
    this.onRender?.(dt);
    this.onStatsUpdate?.(atpCount, this.cell.particles.length, this.starvationMode);

    // Background ATP demand drain
    if (this.config.atpDemandRate > 0) {
      this._demandAccumulator = (this._demandAccumulator || 0) + this.config.atpDemandRate * dt / 1000;
      while (this._demandAccumulator >= 1) {
        this._demandAccumulator -= 1;
        const atp = this.cell.particles.find(p => p.kind === 'ATP' && !p.captured);
        if (atp) this.cell.removeParticle(atp.id);
      }
    }

    // 8. Periodic event queue purge (every ~300 frames)
    this.purgeCounter++;
    if (this.purgeCounter >= 300) {
      this.purgeCounter = 0;
      this._eventQueue.purge();
    }
  }

  private get effectiveProductionInterval(): number {
    const base = this.starvationMode ? this.config.starvationProductionIntervalMs : this.config.productionIntervalMs;
    // Low O2 (<0.2) switches to fermentation: 5x less ATP
    const o2Factor = this.config.oxygenConcentration < 0.2 ? 5 : 1;
    return base / (this.config.glucoseAvailability * o2Factor || 0.001);
  }

  private handleEvent(event: import('../types').SimEvent): void {
    switch (event.type) {
      case 'HYDROLYSIS_COMPLETE': {
        const { particleId, enzymeId } = event.payload as { particleId: number; enzymeId: number };
        const particle = this.cell.getParticleById(particleId);
        const enzyme = this.cell.enzymes.find(e => e.id === enzymeId);
        if (particle && enzyme) {
          // Convert ATP → ADP
          particle.kind = 'ADP';
          particle.colorT = 1;
          particle.captured = false;
          particle.capturedBy = null;
          enzyme.completeHydrolysis();
          // Give ADP a random eject velocity
          particle.velocity = Vector2D.randomUnit().scale(1.0 + Math.random());
        }
        break;
      }

      case 'ENZYME_DEACTIVATE': {
        const { enzymeId } = event.payload as { enzymeId: number };
        const enzyme = this.cell.enzymes.find(e => e.id === enzymeId);
        if (enzyme && enzyme.status !== 'starved') {
          enzyme.deactivate();
          // Cancel any in-progress particle
          if (enzyme.processingParticleId !== null) {
            const p = this.cell.getParticleById(enzyme.processingParticleId);
            if (p) {
              p.captured = false;
              p.capturedBy = null;
            }
            enzyme.processingParticleId = null;
          }
        }
        break;
      }

      case 'ENZYME_ACTIVATE': {
        const { enzymeId } = event.payload as { enzymeId: number };
        const enzyme = this.cell.enzymes.find(e => e.id === enzymeId);
        if (enzyme) enzyme.activate();
        break;
      }
    }
  }

  private checkStarvationFeedback(atpCount: number, simTime: number): void {
    if (this.starvationMode) return; // Manual starvation — don't auto-recover yet

    const allEnzymesActive = this.cell.enzymes.every(e => e.status === 'active' || e.status === 'hydrolysing');
    const anyEnzymeStarved = this.cell.enzymes.some(e => e.status === 'starved' || e.status === 'recovering');

    if (atpCount < this.config.starvationThreshold && allEnzymesActive) {
      // Trigger starvation cascade
      this.triggerStarvationCascade(simTime);
    } else if (atpCount > this.config.recoveryThreshold && anyEnzymeStarved) {
      // Schedule enzyme recovery
      this.cell.enzymes.forEach((enzyme, index) => {
        if (enzyme.status === 'starved') {
          this._eventQueue.schedule(
            simTime + index * 300,
            'ENZYME_ACTIVATE',
            { enzymeId: enzyme.id }
          );
        }
      });
    }
  }

  triggerStarvationCascade(simTime: number): void {
    this.cell.enzymes.forEach((enzyme, index) => {
      if (enzyme.status === 'active' || enzyme.status === 'hydrolysing') {
        this._eventQueue.schedule(
          simTime + this.config.starvationBaseDelayMs + index * this.config.starvationCascadeStepMs,
          'ENZYME_DEACTIVATE',
          { enzymeId: enzyme.id }
        );
      }
    });
  }

  setStarvationMode(active: boolean): void {
    this.starvationMode = active;
    // Production interval is now synced each frame via effectiveProductionInterval
    if (active) {
      this.triggerStarvationCascade(this.clock.simTime);
    } else {
      // Recover all enzymes
      this.cell.enzymes.forEach((enzyme, index) => {
        if (enzyme.status === 'starved' || enzyme.status === 'recovering') {
          this._eventQueue.schedule(
            this.clock.simTime + index * 300,
            'ENZYME_ACTIVATE',
            { enzymeId: enzyme.id }
          );
        }
      });
    }
  }

  updateBioParam<K extends keyof SimConfig>(key: K, value: SimConfig[K]): void {
    (this.config as SimConfig)[key] = value;
  }

  reset(): void {
    this.stop();
    this.cell.reset();
    this.clock.reset();
    // Clear event queue using the dedicated clear() method
    this._eventQueue.clear();
    this.sensor.reset();
    this.starvationMode = false;
    this._demandAccumulator = 0;
    Particle.resetIdCounter();
    this.initOrganelles();
    this.start();
  }
}
