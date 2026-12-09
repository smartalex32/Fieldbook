import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { reflectionExperiment } from './fdtd-models.js';
import { DataDisclosure, Line, fixed } from './plots.jsx';

export default function FdtdLab({ initialResolution = 20, initialCourant = 1, initialPermittivity = 4 }) {
  const [resolution, setResolution] = useState(initialResolution);
  const [courant, setCourant] = useState(initialCourant);
  const [epsilonR, setEpsilonR] = useState(initialPermittivity);
  const run = useMemo(() => reflectionExperiment({ cellsPerWavelength: resolution, courant, epsilonR }), [resolution, courant, epsilonR]);
  const { incident, reflected, incidentPeak, reflectedPeak } = run;
  const period = resolution / courant;
  const incidentScale = Math.abs(incidentPeak.field);
  const stride = Math.max(1, Math.floor(incident.length / 320));
  const pick = array => Array.from(array).filter((_, i) => i % stride === 0).map((value, i) => [i * stride / period, value / incidentScale]);
  const error = run.analyticMagnitude > 0 ? 100 * (run.simulatedMagnitude - run.analyticMagnitude) / run.analyticMagnitude : 0;
  const reading = value => (value === 0 ? '0 (no reflection)' : value < 0.0005 ? '< 0.001' : fixed(value, 4));

  return <div className="extra-lab antenna-lab">
    <div className="lab-controls">
      <Slider name="Cells per wavelength in air" min={8} max={40} step={2} value={resolution} format={v => v + ' cells'} onChange={setResolution} />
      <Slider name="Courant number S = c Δt / Δx" min={0.5} max={1} step={0.05} value={courant} format={v => fixed(v, 2)} onChange={setCourant} />
      <Slider name="Relative permittivity of the half-space εr" min={1} max={16} step={1} value={epsilonR} format={v => String(v)} onChange={setEpsilonR} />
    </div>
    <Metrics items={[
      ['Simulated peak ratio', reading(run.simulatedMagnitude)],
      ['Analytic |Γ| = |1 − √εr| / (1 + √εr)', reading(run.analyticMagnitude)],
      ['Difference from analytic', run.analyticMagnitude > 0 ? fixed(error, 1).replace('-', '−') + ' %' : 'Not defined for εr = 1'],
      ['Numerical vp / c in air', fixed(run.phaseVelocityOverC, 4)],
      ['Grid and time steps', run.cells + ' cells, ' + run.steps + ' steps'],
    ]} />
    {resolution / Math.sqrt(epsilonR) < 8 && <p className="lab-status">The grid resolves fewer than eight cells per wavelength inside the dielectric. The extracted peak ratio can be inaccurate. Increase resolution and compare the result.</p>}
    <Legend items={[['Incident pulse at the probe (solid)', color.lime], ['Reflected pulse, difference of two runs (dashed)', color.amber]]} />
    <Axes responsive label="Probe signal against time in carrier periods: the incident pulse and the pulse reflected from the dielectric half-space, both relative to the incident peak"
      xLabel="Time (carrier periods)" yLabel="Relative field" xDomain={[0, 16]} yDomain={[-1.2, 1.2]}
      xTicks={[0, 4, 8, 12, 16]} compactXTicks={[0, 8, 16]} yTicks={[-1, -0.5, 0, 0.5, 1]}>
      {(x, y) => <>
        <Line points={pick(incident)} map={([t, v]) => [x(t), y(v)]} tone={color.lime} />
        <Line points={pick(reflected)} map={([t, v]) => [x(t), y(v)]} tone={color.amber} dash="6 4" />
      </>}
    </Axes>
    <p className="lab-caption">A one-dimensional Yee grid with vacuum on the left and a lossless dielectric half-space on the right. Both ends use a first-order absorbing boundary.
      The reflection is the difference between a run with the dielectric and a run without it. Coarse grids disperse the pulse and misplace the interface, so compare the peak ratio over several resolutions before treating it as a reflection coefficient.</p>
    <DataDisclosure caption="Probe waveform peaks, selected by absolute field" columns={['Pulse', 'Time (carrier periods)', 'Signed relative field']}
      rows={[
        ['Incident', fixed(incidentPeak.timePeriods, 2), fixed(incidentPeak.field / incidentScale, 4)],
        reflectedPeak.field === 0 ? ['Reflected', 'No reflection', '0.0000']
          : ['Reflected', fixed(reflectedPeak.timePeriods, 2), fixed(reflectedPeak.field / incidentScale, 4)],
      ]} />
  </div>;
}
