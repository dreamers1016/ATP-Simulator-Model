import type { SimulationEngine } from '../simulation/SimulationEngine';

function wire(id: string, valId: string, transform: (v: number) => number, format: (v: number) => string,
              apply: (v: number) => void): void {
  const slider = document.getElementById(id) as HTMLInputElement;
  const display = document.getElementById(valId) as HTMLSpanElement;
  slider.addEventListener('input', () => {
    const v = transform(parseFloat(slider.value));
    display.textContent = format(v);
    apply(v);
  });
}

export function initParameterPanel(engine: SimulationEngine): void {
  wire('glucoseSlider', 'glucoseVal', v => v / 100, v => `${Math.round(v * 100)}%`,
    v => engine.updateBioParam('glucoseAvailability', v));
  wire('oxygenSlider', 'oxygenVal', v => v / 100, v => `${Math.round(v * 100)}%`,
    v => engine.updateBioParam('oxygenConcentration', v));
  wire('enzymeActSlider', 'enzymeActVal', v => v / 100, v => `${Math.round(v * 100)}%`,
    v => engine.updateBioParam('enzymeActivityLevel', v));
  wire('demandSlider', 'demandVal', v => v, v => `${v}/s`,
    v => engine.updateBioParam('atpDemandRate', v));
  wire('tempSlider', 'tempVal', v => v, v => `${v}°C`,
    v => engine.updateBioParam('temperature', v));
  wire('phSlider', 'phVal', v => v / 10, v => v.toFixed(1),
    v => engine.updateBioParam('pH', v));
}
