# ATP Simulator

A browser-based educational simulation of cellular ATP energy dynamics — built with TypeScript and Vite.

![ATP Simulator](https://img.shields.io/badge/TypeScript-5.x-blue) ![Vite](https://img.shields.io/badge/Vite-5.x-646CFF) ![Bundle](https://img.shields.io/badge/bundle-~30KB-green)

## What It Simulates

Your cells constantly produce and consume ATP (adenosine triphosphate) — the molecule that powers almost everything a cell does. This simulator demonstrates why ATP acts as a **real-time control signal**, not stored energy.

When ATP concentration drops below a threshold, enzymes don't just slow down randomly — the cell *detects* low ATP and *actively halts* non-essential processes in a coordinated cascade. This shutdown is the signal.

## Features

- **Live particle physics** — ATP and ADP particles diffuse via Brownian motion, bounce off the cell membrane, and drift toward mitochondria
- **Enzyme hydrolysis** — enzymes capture ATP, convert it to ADP via a timed reaction, then release it
- **Starvation cascade** — when ATP falls below threshold, enzymes deactivate one by one with staggered delays
- **ADP recycling** — ADP particles returning to mitochondria are recharged, creating a true ATP cycle
- **6 biological parameter sliders** — tune glucose, oxygen, enzyme activity, ATP demand, temperature, and pH in real-time
- **Experiment mode** — 3 guided presets with auto-progression and biological narrative

## Experiments

| Experiment | What You'll See |
|---|---|
| Oxygen Depletion | O₂ drops from 100%→5%; ATP falls; enzymes cascade shut |
| Mitochondrial Disease | One mitochondrion disabled; observe reduced ATP ceiling |
| Fermentation Shift | Low O₂ forces fermentation pathway (5× less efficient) |

## Visual Indicators

| Element | Color Meaning |
|---|---|
| Cell membrane | Green = healthy ATP · Red = critical low |
| ATP particles | Bright glow on spawn, dims with age |
| Mitochondria | Pulses brighter on each ATP production event |
| Enzymes | Teal = active · Gray = starved · Amber = inhibited |

## Architecture

Uses a **hybrid Continuous + DES** (Discrete Event Simulation) architecture:

- **Game loop (60fps)** — particle physics: Brownian motion, semi-implicit Euler integration, ellipse membrane reflection
- **Min-heap event queue** — biochemical state transitions: hydrolysis completion, starvation cascade, enzyme recovery

This mirrors how computational biology handles mixed systems — continuous physics for particle movement, discrete events for molecular state changes.

## Running Locally

```bash
git clone https://github.com/dreamers1016/ATP-Simulator-Model.git
cd ATP-Simulator-Model
npm install
npm run dev
# Open http://localhost:5173
```

Build for production:
```bash
npm run build
# Output in dist/
```

## Tech Stack

- **TypeScript** (strict mode) — type-safe simulation logic
- **Vite** — dev server and bundler
- **HTML5 Canvas 2D** — rendering
- Zero runtime dependencies

## Project Structure

```
src/
├── biology/        — Cell, Mitochondria, Enzyme
├── core/           — Particle, Vector2D, EventQueue, SimulationClock, ConcentrationSensor
├── physics/        — BrownianMotion, Integrator, CollisionDetector
├── rendering/      — CellRenderer, ParticleRenderer, Renderer, UIRenderer
├── simulation/     — SimulationEngine, Experiments
├── ui/             — Controls, ParameterPanel, ExperimentPanel, InfoPanel, ConcentrationGraph
└── types.ts        — Shared types and default config
```

## License

MIT
