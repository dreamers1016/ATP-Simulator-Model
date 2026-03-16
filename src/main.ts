import { SimulationEngine } from './simulation/SimulationEngine';
import { Renderer } from './rendering/Renderer';
import { ConcentrationGraph } from './ui/ConcentrationGraph';
import { Controls } from './ui/Controls';
import { InfoPanel } from './ui/InfoPanel';
import { initParameterPanel } from './ui/ParameterPanel';
import { ExperimentPanel } from './ui/ExperimentPanel';
import { DEFAULT_CONFIG } from './types';

const cellCanvas = document.getElementById('cellCanvas') as HTMLCanvasElement;
const graphCanvas = document.getElementById('graphCanvas') as HTMLCanvasElement;

const engine = new SimulationEngine(DEFAULT_CONFIG);
const renderer = new Renderer(cellCanvas.getContext('2d')!);
const graph = new ConcentrationGraph(graphCanvas, engine.sensor, DEFAULT_CONFIG.starvationThreshold);
const infoPanel = new InfoPanel();
const experimentPanel = new ExperimentPanel(engine, infoPanel);

engine.onRender = () => {
  renderer.render(engine.cell, engine.cell.atpCount);
  graph.render();
};

engine.onStatsUpdate = (atpCount, _count, starvation) => {
  infoPanel.update(atpCount, engine.cell.enzymes.map(e => e.status), starvation);
  experimentPanel.tick();
  const el = document.getElementById('stats');
  if (el) el.textContent = `Particles: ${engine.cell.particles.length} | Sim time: ${(engine.clock.simTime / 1000).toFixed(1)}s`;
};

new Controls(engine);
Controls.wireLabels(renderer);
initParameterPanel(engine);
Controls.wireModes(
  document.getElementById('paramPanel')!,
  document.getElementById('experimentPanel')!,
  experimentPanel,
  infoPanel
);

engine.start();
