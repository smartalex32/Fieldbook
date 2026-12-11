import React, { useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, LabSelect, PlotLine, SeriesKey, samples } from './LabParts.jsx';
import { blasiusSpeed, boundaryLayer, stagnationRatios } from './flow-models.js';

const fluids = { water: 1e-6, air: 1.5e-5 };
const fluidChoices = [['water', 'Teaching water'], ['air', 'Standard dry air']];

export default function WallLayerLab({ initialView = 'plate' }) {
  const [view, setView] = useState(initialView);
  return <div className="extra-lab cfd-lab">
    <LabSelect name="Regime view" value={view} onChange={setView}
      choices={ [['plate', 'Laminar boundary layer'], ['gas', 'Compressible air']] } />
    {view === 'plate' ? <PlateProfile /> : <GasRatios />}
  </div>;
}

function PlateProfile() {
  const [fluid, setFluid] = useState('water');
  const [speed, setSpeed] = useState(0.5);
  const [distance, setDistance] = useState(0.2);
  const { reynolds, scale, thickness, skinFriction } = boundaryLayer(speed, distance, fluids[fluid]);
  const maxHeight = 8 * scale * 1000;
  const thicknessMm = thickness * 1000;
  const thicknessTick = Number(thicknessMm.toPrecision(2));
  const sampleSpeed = heightMm => speed * blasiusSpeed(heightMm / (1000 * scale));
  return <>
    <div className="lab-controls">
      <LabSelect name="Reference fluid" value={fluid} onChange={setFluid} choices={fluidChoices} />
      <Slider name="Freestream speed (m/s)" min={0.25} max={4} step={0.25} value={speed}
        onChange={setSpeed} format={value => value.toFixed(2) + ' m/s'} />
      <Slider name="Plate station (m)" min={0.05} max={0.5} step={0.05} value={distance}
        onChange={setDistance} format={value => value.toFixed(2) + ' m'} />
    </div>
    <p className="lab-caption">Blasius similarity reference, integrated in the browser. This teaching profile assumes a steady laminar layer on a smooth aligned plate, with zero pressure gradient. A separated or turbulent layer requires different physics.</p>
    <p className="cfd-status" data-warning={reynolds >= 500000}>{reynolds >= 500000
      ? 'Transition screen reached · establish the flow regime before using this estimate'
      : 'Laminar reference · check surface and inlet conditions'}</p>
    <Metrics items={[
      ['Local Reynolds number', reynolds.toFixed(0)],
      ['Approximate 99% thickness', thicknessMm.toFixed(3) + ' mm'],
      ['Local skin-friction coefficient', skinFriction.toFixed(6)],
    ]} />
    <Axes label="Laminar Blasius velocity versus height and its approximate 99 percent thickness"
      xLabel="Speed fraction u/U" yLabel="Height (mm)" xDomain={[0, 1]} yDomain={[0, maxHeight]}
      xTicks={[0, 0.5, 1]} compactXTicks={[0, 0.5, 1]} yTicks={[0, thicknessTick]} responsive>
      {(x, y) => <>
        <PlotLine name="Approximate 99% thickness" x={x} y={y} tone="limit" points={[[0, thicknessMm], [1, thicknessMm]]} />
        <PlotLine name="Blasius similarity" x={x} y={y} points={samples(0, 8, 81)
          .map(eta => [blasiusSpeed(eta), eta * scale * 1000])} />
      </>}
    </Axes>
    <SeriesKey entries={ [['Blasius similarity reference', 'reference'], ['Approximate 99% thickness', 'limit']] } />
    <ExactValues label="Velocity samples in the plate model" columns={['Height (mm)', 'Speed (m/s)', 'Speed fraction u/U']}
      rows={[['Wall', 0], ['2 mm probe', 2], ['Approximate thickness', thicknessMm]].map(([name, height]) =>
        [name + ' · ' + height.toFixed(3), sampleSpeed(height).toFixed(5), (sampleSpeed(height) / speed).toFixed(5)])} />
  </>;
}

function GasRatios() {
  const [mach, setMach] = useState(0.8);
  const ratio = stagnationRatios(mach);
  return <>
    <div className="lab-controls">
      <Slider name="Mach number (dimensionless)" min={0} max={1} step={0.05} value={mach} onChange={setMach}
        format={value => value.toFixed(2)} />
    </div>
    <p className="lab-caption">Analytical teaching reference for dry air at 288.15 K. Stagnation ratios assume reversible adiabatic deceleration in a perfect gas. They cannot represent loss through shocks or heating in a real duct.</p>
    <p className="cfd-status" data-warning={mach >= 0.3}>{mach < 0.3
      ? 'Low-Mach screen · check allowable density error' : 'Compressibility screen reached · consider density changes'}</p>
    <Metrics items={[
      ['Sound speed', ratio.soundSpeed.toFixed(2) + ' m/s'],
      ['Static to stagnation density increase', ((ratio.density - 1) * 100).toFixed(2) + '%'],
    ]} />
    <Axes label="Isentropic stagnation pressure and density ratios versus Mach number" xLabel="Mach number"
      yLabel="Stagnation ratio" xDomain={[0, 1]} yDomain={[1, 2]} xTicks={[0, 0.3, 0.5, 0.8, 1]}
      compactXTicks={[0, 0.3, 0.8, 1]} yTicks={[1, 1.5, 2]} responsive>
      {(x, y) => <>
        <PlotLine tone="limit" name="Low Mach screen" x={x} y={y} points={[[0.3, 1], [0.3, 2]]} />
        {['pressure', 'density'].map(key => <PlotLine key={key} name={key} tone={key === 'pressure' ? 'reference' : 'secondary'}
          x={x} y={y} points={samples(0, 1, 51).map(value => [value, stagnationRatios(value)[key]])} />)}
        <circle data-reading="Stagnation pressure" cx={x(mach)} cy={y(ratio.pressure)} r="4" fill="var(--text)" />
      </>}
    </Axes>
    <SeriesKey entries={ [['Pressure ratio', 'reference'], ['Density ratio', 'secondary'], ['Mach 0.3 screen', 'limit']] } />
    <ExactValues label="Stagnation values at the chosen Mach number" columns={['Mach', 'Temperature ratio', 'Pressure ratio', 'Density ratio']}
      rows={[[mach.toFixed(2), ratio.temperature.toFixed(4), ratio.pressure.toFixed(4), ratio.density.toFixed(4)]]} />
  </>;
}
