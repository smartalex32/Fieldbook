import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { inverseEstimate, maxAlpha, minAlpha } from './inverse-model.js';
import { decimal, ExactTable, kelvin, LabSelect, PhysicalPlot } from './LabParts.jsx';

export default function InverseLab() {
  const [time, setTime] = useState(0.7);
  const [noise, setNoise] = useState(0);
  const [fitAmplitude, setFitAmplitude] = useState(false);
  const [secondSample, setSecondSample] = useState(false);
  const result = inverseEstimate(time, noise, fitAmplitude, secondSample);
  const fittedAmplitude = result.amplitude === undefined ? 'Unavailable' : kelvin(result.amplitude);
  const losses = {
    label: 'Mean squared observation error',
    tone: 'numerical',
    points: result.losses.map(({ x, y }) => [x, 1000 * y]),
  };

  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <Slider name="Observation time" min={0} max={1.1} step={0.05} value={time} onChange={setTime} format={value => decimal(value, 2) + ' s'} />
      <Slider name="Noise bound" min={0} max={0.08} step={0.01} value={noise} onChange={setNoise} format={value => decimal(value, 2) + ' K'} />
      <LabSelect name="Starting amplitude" value={fitAmplitude ? 'fit' : 'known'} choices={[['known', 'Known, 1 K'], ['fit', 'Fit amplitude']]}
        onChange={value => setFitAmplitude(value === 'fit')} />
      <LabSelect name="Number of samples" value={secondSample ? 'two' : 'one'} choices={[['one', 'One sample'], ['two', 'Two samples']]}
        onChange={value => setSecondSample(value === 'two')} />
    </div>
    <p className="sciml-state" role="status">{result.status}</p>
    <Metrics items={[
      ['First synthetic midpoint reading', kelvin(result.observation)],
      ...(secondSample ? [['Second synthetic midpoint reading', kelvin(result.observations[1]) + ' at ' + decimal(result.times[1], 2) + ' s']] : []),
      ['First-reading sensitivity at true diffusivity', decimal(result.sensitivity, 3) + ' K per (m²/s)'],
      ['Estimated diffusivity', result.estimate === null ? 'Unavailable' : decimal(result.estimate) + ' m²/s'],
      ['Starting amplitude', fitAmplitude ? fittedAmplitude : '1.000000 K (known)'],
      ...(result.tied ? [['Equal fits on this grid', String(result.tied.length)]] : []),
    ]} />
    <PhysicalPlot title="Observation mismatch across diffusivity" xLabel="Diffusivity (m²/s)" xDomain={[minAlpha, maxAlpha]}
      xTicks={[0.02, 0.07, 0.12, 0.17, 0.22]} yLabel="Error (10⁻³ K²)" series={[losses]} minimumSpan={0.5}
      caption="A flat curve or a flat bottom leaves multiple parameter values consistent with the samples. At positive elapsed times, a second sample at twice the elapsed time can narrow the range when the starting amplitude is unknown." />
    <ExactTable caption="Inverse trial values for all plotted diffusivities"
      columns={['Diffusivity (m²/s)', 'Starting excess (K)', 'Mean squared error (K²)']}
      rows={result.losses.map(({ x, y, amplitude }) => [decimal(x, 3), kelvin(amplitude), y.toExponential(5)])} />
    <p className="lab-caption">One-mode synthetic readings use true diffusivity 0.10 m²/s and a fixed seed-42 fraction of the selected noise bound. A known initial amplitude with one reading uses an analytic inverse restricted to the displayed range. For other fits the displayed grid supplies the trial diffusivities. At each trial, a free initial amplitude is fitted within 0.2–2 K. At time zero it comes from the first reading alone or from the mean of two readings when both are used.</p>
  </div>;
}
