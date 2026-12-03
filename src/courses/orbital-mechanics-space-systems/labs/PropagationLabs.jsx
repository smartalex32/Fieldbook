import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { conicState, EARTH_RADIUS, integrate, keplerState, MU, nodalRate, norm, period, RAD, specificEnergy, subtract } from './orbit-model.js';

function SeparationPlot({ samples, label, children }) {
  const end = samples.at(-1).elapsed / 60;
  const maximumKm = Math.max(...samples.map(item => item.separation)) >= 2000;
  const divisor = maximumKm ? 1000 : 1;
  const max = Math.max(0.001, ...samples.map(item => item.separation / divisor));
  const topValue = Math.ceil(max / 10 ** Math.floor(Math.log10(max))) * 10 ** Math.floor(Math.log10(max));
  return <>
    <Axes label={label} xLabel="Elapsed time (min)" yLabel={maximumKm ? 'Separation (km)' : 'Separation (m)'}
      xDomain={[0, end]} yDomain={[0, topValue]}
      xTicks={[0, ...[0.25, 0.5, 0.75, 1].map(fraction => Math.floor(end * fraction))]}
      yTicks={[0, ...[0.5, 1].map(fraction => Number((topValue * fraction).toPrecision(3)))]}>
      {(x, y) => <polyline fill="none" stroke={color.lime} strokeWidth="2" points={samples.map(item =>
        [x(item.elapsed / 60), y(item.separation / divisor)].join(',')).join(' ')} />}
    </Axes>
    <Legend items={[[label, color.lime]]} />
    {children}
  </>;
}

export function PropagationLab() {
  const [maxStep, setMaxStep] = useState(120);
  const [eccentricity, setEccentricity] = useState(0.20);
  const { separation, step, energyDrift, momentumDrift } = useMemo(() => {
    const elements = { periapsis: 7e6, eccentricity };
    const initial = conicState(elements);
    const { step, samples } = integrate(initial, period(elements.periapsis / (1 - eccentricity)), maxStep);
    const energy = specificEnergy(initial);
    const end = samples.at(-1);
    return {
      step,
      energyDrift: (specificEnergy(end) - energy) / Math.abs(energy),
      // This motion stays in the equator, so h is entirely along z.
      momentumDrift: (end.position[0] * end.velocity[1] - end.position[1] * end.velocity[0]) / (initial.position[0] * initial.velocity[1]) - 1,
      separation: samples.map(sample => ({
        elapsed: sample.elapsed,
        separation: norm(subtract(sample.position, keplerState(elements, sample.elapsed).position)),
      })),
    };
  }, [eccentricity, maxStep]);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Maximum RK4 step" value={maxStep} min={10} max={180} step={5} format={value => value + ' s'} onChange={setMaxStep} />
      <Slider name="Eccentricity" value={eccentricity} min={0} max={0.55} step={0.01}
        format={value => fixed(value, 2)} onChange={setEccentricity} />
    </div>
    <SeparationPlot samples={separation} label="RK4 minus Kepler position magnitude">
      <Metrics items={[
        ['Actual RK4 step', fixed(step, 2) + ' s'],
        ['Final position separation', fixed(separation.at(-1).separation, 3) + ' m'],
        ['Relative energy drift', energyDrift.toExponential(2)],
        ['Relative angular momentum drift', momentumDrift.toExponential(2)],
      ]} />
    </SeparationPlot>
  </div>;
}

export function PerturbationLab() {
  const [j2, setJ2] = useState(true);
  const [drag, setDrag] = useState(false);
  const [radiation, setRadiation] = useState(false);
  const [inclination, setInclination] = useState(98);
  const [areaPerMass, setAreaPerMass] = useState(0.02);
  const [densityScale, setDensityScale] = useState(1);
  const [hours, setHours] = useState(4);
  const radius = EARTH_RADIUS + 500000;
  const { difference, axisDelta } = useMemo(() => {
    const initial = conicState({ periapsis: radius, eccentricity: 0, inclination: inclination * RAD });
    const { samples: baseline } = integrate(initial, hours * 3600, 20);
    const { samples } = integrate(initial, hours * 3600, 20, { j2, drag, radiation, areaPerMass, densityScale });
    return {
      difference: samples.map((sample, index) => ({
        elapsed: sample.elapsed,
        separation: norm(subtract(sample.position, baseline[index].position)),
      })),
      axisDelta: -MU / (2 * specificEnergy(samples.at(-1))) + MU / (2 * specificEnergy(baseline.at(-1))),
    };
  }, [radius, hours, inclination, j2, drag, radiation, areaPerMass, densityScale]);
  const rate = j2 ? nodalRate(radius, 0, inclination * RAD) * 86400 / RAD : 0;

  return <div className="extra-lab">
    <div className="lab-controls">
      <label><input type="checkbox" checked={j2} onChange={event => setJ2(event.target.checked)} /> Earth oblateness (J2)</label>
      <label><input type="checkbox" checked={drag} onChange={event => setDrag(event.target.checked)} /> Atmospheric drag</label>
      <label><input type="checkbox" checked={radiation} onChange={event => setRadiation(event.target.checked)} /> Solar radiation pressure</label>
      <Slider name="Inclination" value={inclination} min={10} max={170} format={value => value + '°'} onChange={setInclination} />
      <Slider name="Area per mass" value={areaPerMass} min={0.005} max={0.1} step={0.005}
        format={value => fixed(value, 3) + ' m²/kg'} onChange={setAreaPerMass} />
      <Slider name="Density multiplier" value={densityScale} min={0} max={5} step={0.5}
        format={value => fixed(value) + '×'} onChange={setDensityScale} />
      <Slider name="Propagation span" value={hours} min={1} max={6} step={0.5}
        format={value => value + ' h'} onChange={setHours} />
    </div>
    <SeparationPlot samples={difference} label="Selected forces minus central-only position magnitude">
      <Metrics items={[
        ['Final position separation', fixed(difference.at(-1).separation, 2) + ' m'],
        ['Final semimajor axis difference', fixed(axisDelta, 2) + ' m'],
        ['First-order J2 nodal rate', fixed(Math.abs(rate) < 1e-8 ? 0 : rate, 3) + ' °/day'],
      ]} />
      <p className="lab-caption">Both trajectories start at the same 500 km circular state and use RK4 with 20 s steps. The node rate is an averaged J2 estimate.</p>
    </SeparationPlot>
  </div>;
}
