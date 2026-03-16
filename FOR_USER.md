# ATP Simulator — How It Works

## What This Simulates

Your cells constantly produce and consume ATP (adenosine triphosphate) — the molecule that powers almost everything a cell does. This simulator shows why ATP acts as a *real-time control signal* rather than stored energy.

## What You're Seeing

**Gold particles (ATP):** Produced by mitochondria, diffusing randomly through the cell, captured by enzymes.

**Blue particles (ADP):** ATP after it's been "used" by an enzyme. Drifts slowly back toward mitochondria to be recharged.

**Orange oval shapes (Mitochondria):** The cell's power plants. They continuously eject ATP particles from their surfaces.

**Teal hexagons (Enzymes):** Proteins that do work (signal, build, transport). They grab ATP and convert it to ADP.

**The concentration graph:** Shows ATP count over time. The red dashed line is the starvation threshold — below it, enzymes shut down.

## The Key Insight: Why ATP is a Control Signal

Try pressing **Starvation Mode**. Watch what happens:
1. ATP production drops dramatically
2. The ATP count falls
3. Enzymes start shutting down — one by one in a cascade wave
4. The cell enters a low-energy state

This shutdown is *intelligent*. The cell doesn't just run out of fuel and stop randomly — it *detects* low ATP and *actively halts non-essential processes*. The very absence of ATP is the signal that triggers conservation.

When starvation ends, enzymes recover gradually as ATP rebuilds.

## Architecture: Why Hybrid Continuous + DES?

The simulator uses two timing systems:

**Game loop (60fps):** Handles particle physics — position, velocity, Brownian motion, collision detection. Particles need to move smoothly every frame.

**Event queue (DES):** Handles biochemical state transitions — hydrolysis completion, enzyme deactivation, starvation cascades. These are discrete events with specific timing (e.g., "enzyme 2 deactivates 600ms after starvation detected").

This matches how computational biology handles mixed systems. Pure physics simulation can't express "this transition happens in exactly 600ms." Pure event simulation can't express "particle moves randomly each frame."

## Physics Details

**Brownian Motion:** Uses the Box-Muller transform to generate Gaussian (bell-curve) random forces rather than uniform noise. This produces more natural-looking thermal motion — most particles have moderate random kicks, with rare large ones.

**ADP Drift:** ADP particles have a small bias pulling them back toward mitochondria. This creates the biological reality of a continuous ATP cycle without teleporting particles.

**Ellipse Reflection:** When a particle reaches the cell membrane, the code computes the ellipse normal (the perpendicular direction at that point) and reflects the velocity. This keeps particles bouncing inside realistically.

**Frame-rate Independent Damping:** Uses `(1 - coeff)^(dt/16.67)` so energy dissipation is identical whether the simulation runs at 30fps or 144fps.

## New Features (Enhancement Session)

### Biological Parameter Sliders

The simulator now has 6 runtime-tunable sliders in a panel below the controls:

| Slider | Range | What It Does |
|--------|-------|--------------|
| Glucose | 0–100% | Multiplies ATP production rate (low glucose = slow production) |
| Oxygen | 0–100% | <20% triggers fermentation: 5× less ATP yield |
| Enzyme Activity | 0–100% | Scales capture radius (less active = harder to grab ATP) |
| ATP Demand | 0–20/s | Background drain — simulates work the cell is doing |
| Temperature | 20–45°C | Affects Brownian motion intensity; extremes inhibit enzymes |
| pH | 6.0–8.0 | Outside 6.5–7.5 range inhibits enzymes (turns them orange) |

### Sandbox vs. Experiment Modes

**Sandbox mode** (default): Full control, all sliders enabled, free exploration.

**Experiment mode**: Three guided presets with auto-progression:
1. **Oxygen Depletion** — Watch O₂ drop from 100%→5% over 30 simulated seconds; see ATP fall and enzymes cascade
2. **Mitochondrial Disease** — One of two mitochondria disabled; observe reduced ATP capacity
3. **Fermentation Shift** — Low O₂, high glucose; system switches to inefficient fermentation pathway

Each experiment shows a narrative text panel explaining what's happening biologically in real-time.

### Enhanced Visuals

**ATP particle glow:** Freshly spawned ATP particles glow brightly, then dim over ~3 seconds. This shows you where new ATP is being generated at a glance.

**Mitochondria pulse:** Each time a mitochondrion spawns an ATP particle, it pulses brighter. When glucose is low and production slows, the pulse dims — visual heartbeat of production rate.

**Cell membrane color:** Green = healthy ATP levels. Yellow = moderate. Red = critical low. The membrane tells you the cell's energy state without reading numbers.

**Enzyme inhibition:** When pH or temperature is out of the optimal range, enzymes turn amber/orange ("inhibited") rather than gray ("starved"). The color tells you *why* they're inactive.

---

## Common Bugs Encountered (and Fixed)

1. **readonly vs mutable EventQueue:** The engine's `reset()` needed to clear the event queue. Initial design made it `readonly` and tried to reassign via unsafe cast — fixed by using a `clear()` method instead.

2. **Unused variables with strict TypeScript:** `noUnusedLocals: true` caught several declared-but-not-read constants and imports. Lesson: TypeScript strict mode is your friend — it catches dead code.

3. **Enzyme stubs needed for type resolution:** Even `import type` statements require the module file to exist. Creating stubs first, then replacing with real implementations, is the right pattern.

4. **dt explosion on tab refocus:** Without the 50ms dt cap, if you switch tabs and return, the simulation gets a 5-second dt and particles explode through the membrane. Always cap dt.

5. **ATP count never fell during starvation (root cause: particle cap deadlock):**
   - Starvation mode cuts production but enzymes still consume ATP → ADP
   - Problem: ADP particles were **never removed** from `cell.particles`
   - ADP accumulated until 300-particle cap was hit (all ADP, no ATP)
   - New ATP couldn't spawn → count stuck at ~295 forever
   - Fix: Each frame, filter out ADP particles within `radiusA + 12px` of a mitochondrion — this represents the biological ADP→ATP recharging cycle, frees cap slots, and lets starvation actually cause ATP to fall
   - **Lesson:** In simulations, missing a removal step can cause hidden deadlocks. The symptom (ATP not falling) was far from the cause (ADP never recycled).

6. **Graph panel compressed at 320×200:**
   - `graphCanvas` was hardcoded 200px tall vs. the cell canvas's 480px
   - Fix: Change `height="200"` → `height="480"` in HTML; add `align-items: stretch` to the flex container
   - The graph code already used `ctx.canvas.width/height` at runtime, so it adapted automatically
   - **Lesson:** Canvas elements don't auto-fill their containers — you must set the `width`/`height` attributes to match the layout.

7. **Private field access across module boundary:** An experiment panel subagent tried `engine['config']` to mutate private state. The correct pattern is to expose a public `updateBioParam<K extends keyof SimConfig>(key, value)` method. **Lesson:** Never reach into private fields via bracket notation — it bypasses encapsulation and breaks if the implementation changes.

8. **`_demandAccumulator` not reset:** When `engine.reset()` was called, the demand counter wasn't cleared. New ATP demand would appear to start non-zero. Fix: add `this._demandAccumulator = 0` to `reset()`. **Lesson:** Every piece of mutable state must be explicitly reset — forgetting one creates subtle state leakage between runs.

---

## How Good Engineers Think: Lessons from This Build

**Design for the cycle, not just the flow.**
The original design thought about ATP production and consumption but not about where ADP goes. Real biological systems are *cycles*, not one-way flows. In code, every resource you create (particles, events, connections) eventually needs a cleanup path.

**Use the simplest data structure that works.**
The event queue is a min-heap priority queue. For a list that always needs the next-smallest time, a sorted array or linked list would be O(n) insert. A min-heap is O(log n). Pick the right tool, not the fanciest one.

**State machines beat conditionals at scale.**
Enzyme status (`active → hydrolysing → starved → recovering → inhibited`) is a state machine. Trying to handle this with if/else chains would become unmaintainable. Each status has clear entry conditions, visual representation, and allowed transitions. This is why you see the `EnzymeStatus` type in the code.

**Separate what changes from what doesn't.**
Configuration (`SimConfig`) is data. Physics (`BrownianMotion`, `Integrator`) is pure functions. Biology (`Enzyme`, `Mitochondria`) is stateful objects. Rendering is side effects. Keeping these layers separate means you can change the renderer without touching physics, or add bio params without rewriting the engine.

**Generic methods over repeated code.**
`updateBioParam<K extends keyof SimConfig>(key, value)` uses TypeScript generics to type-safely update any config field. Without this, you'd need 20 individual setter methods. The type system ensures you can only pass valid keys and correctly typed values.

---

## How to Run

```bash
cd atp-simulator
npm install
npm run dev
# Open http://localhost:5173
```

Build for production:
```bash
npm run build
# Static files in dist/
```
