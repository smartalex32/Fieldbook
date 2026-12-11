import React, { useMemo, useState } from 'react';
import { Axes, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactValues, LabSelect, PlotLine, SeriesKey } from './LabParts.jsx';
import { cellCounts, domainLength, schemes, stepLimit, transportPulse } from './transport-model.js';

const concentration = value => Math.abs(value) >= 100 ? value.toExponential(3) : value.toFixed(5);

function cellSteps(values, width, scale) {
  return values.flatMap((value, i) => [[i * width, value / scale], [(i + 1) * width, value / scale]]);
}

export default function TransportLab() {
  const [scheme, setScheme] = useState('upwind');
  const [cells, setCells] = useState(40);
  const [courant, setCourant] = useState(0.5);
  const [requestedSteps, setSteps] = useState(20);
  const result = useMemo(() => transportPulse(scheme, cells, courant, requestedSteps),
    [scheme, cells, courant, requestedSteps]);
  const { min, max, width, timeStep, time, steps, haltedAt, stable, computed, exact, mass,
    rmsError, numericalDiffusivity } = result;
  const peak = Math.max(Math.abs(min), max);
  const scale = peak > 10 ? 10 ** Math.floor(Math.log10(peak)) : 1;
  const range = Math.max(1.2, Math.ceil(peak / scale));
  const hasUndershoot = min < -1e-12;
  const status = haltedAt ? 'Amplitude limit reached at step ' + haltedAt + ' · showing completed step ' + steps
    : !stable ? 'Unstable update · inspect extrema and signed mass'
      : hasUndershoot ? 'Stable Lax–Wendroff update with dispersive undershoot'
        : 'Stable update under these assumptions';

  return <div className="extra-lab cfd-lab">
    <div className="lab-controls">
      <LabSelect name="Transport scheme" choices={Object.entries(schemes)} value={scheme} onChange={setScheme} />
      <LabSelect name="Transport grid" choices={cellCounts.map(count => [count, count + ' cells'])}
        value={cells} onChange={value => setCells(Number(value))} />
      <Slider name="Courant number (cell widths travelled per step)" min={0} max={1.2} step={0.05} value={courant}
        onChange={setCourant} format={value => value.toFixed(2)} />
      <Slider name="Requested time steps" min={0} max={stepLimit} value={requestedSteps}
        onChange={setSteps} format={value => value + ' steps'} />
    </div>
    <div className="cfd-step-buttons">
      <button type="button" className="button" aria-disabled={requestedSteps === 0}
        onClick={() => setSteps(value => Math.max(0, value - 1))}>Previous step</button>
      <button type="button" className="button" aria-disabled={requestedSteps === stepLimit}
        onClick={() => setSteps(value => Math.min(stepLimit, value + 1))}>Next step</button>
    </div>
    <p className="lab-caption">Exact translated pulse and discretized teaching model. The periodic 4 m channel has 1 m/s speed, a 1 m² section and zero physical diffusivity. The concentration is a cell average. This model has no measured plume or field boundary.</p>
    <p className="cfd-status" data-warning={!stable || hasUndershoot}>{status}</p>
    <Metrics items={[
      ['Completed time', time.toFixed(3) + ' s'],
      ['Time step', timeStep.toFixed(3) + ' s'],
      ['Cell spacing', width.toFixed(3) + ' m'],
      ['Signed mass', mass.toFixed(6) + ' kg'],
      ['Minimum concentration', concentration(min) + ' kg/m³'],
      ['Maximum concentration', concentration(max) + ' kg/m³'],
      ['RMS error', concentration(rmsError) + ' kg/m³'],
      ...(numericalDiffusivity === null ? [] : [['Upwind numerical diffusivity', numericalDiffusivity.toFixed(4) + ' m²/s']]),
    ]} />
    <Axes label="Exact and computed tracer concentration in the periodic channel" xLabel="Distance (m)"
      yLabel={scale === 1 ? 'Concentration (kg/m³)' : 'c ÷ ' + scale + ' (kg/m³)'}
      xDomain={[0, domainLength]} yDomain={[hasUndershoot ? -range : -0.06, range]}
      xTicks={[0, 1, 2, 3, 4]} compactXTicks={[0, 1, 2, 3, 4]} yTicks={hasUndershoot ? [-range, 0, range] : [0, 1]} responsive>
      {(x, y) => <>
        <PlotLine name="Exact cell averages" points={cellSteps(exact, width, scale)} x={x} y={y} />
        <PlotLine name="Computed cell averages" tone="model" points={cellSteps(computed, width, scale)} x={x} y={y} />
      </>}
    </Axes>
    <SeriesKey entries={ [['Exact transported cell averages', 'reference'], ['Numerical update', 'model']] } />
    <ExactValues label="Concentration and signed error by cell" columns={['Centre (m)', 'Exact (kg/m³)', 'Computed (kg/m³)', 'Error (kg/m³)']}
      rows={computed.map((value, i) => [(width * (i + 0.5)).toFixed(3), concentration(exact[i]), concentration(value),
        concentration(value - exact[i])])} />
  </div>;
}
