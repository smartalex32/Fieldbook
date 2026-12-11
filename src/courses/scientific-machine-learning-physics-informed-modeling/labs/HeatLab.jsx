import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { exactTemperature, finiteDifference, rmsError } from './heat-model.js';
import { curve, decimal, ExactTable, kelvin, LabSelect, PhysicalPlot } from './LabParts.jsx';

export default function HeatLab() {
  const [time, setTime] = useState(0.5);
  const [alpha, setAlpha] = useState(0.1);
  const [intervals, setIntervals] = useState(10);
  const result = finiteDifference(time, alpha, intervals);
  const reference = result.x.map(x => exactTemperature(x, time, alpha));
  const centre = intervals / 2;
  const error = result.values.map((value, index) => Math.abs(value - reference[index]));

  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <Slider name="Elapsed time" value={time} min={0} max={1} step={0.05} onChange={setTime} format={value => decimal(value, 2) + ' s'} />
      <Slider name="Thermal diffusivity" value={alpha} min={0.05} max={0.2} step={0.05} onChange={setAlpha} format={value => decimal(value, 2) + ' m²/s'} />
      <LabSelect name="Grid intervals" value={intervals} choices={[[10, '10'], [20, '20'], [40, '40']]} onChange={value => setIntervals(Number(value))} />
    </div>
    <Metrics items={[
      ['Exact midpoint', kelvin(reference[centre])],
      ['Numerical midpoint', kelvin(result.values[centre])],
      ['Absolute midpoint error', kelvin(error[centre])],
      ['Profile root mean square error', kelvin(rmsError(result.values, reference))],
      ['Diffusion number', decimal(result.diffusionNumber, 3)],
      ['Interior updates', String(result.updates)],
      ['Time steps', String(result.steps)],
    ]} />
    <div className="sciml-charts">
      <PhysicalPlot title="Cooling profiles" series={[
        curve('Exact heat equation', 'exact', result.x, reference),
        curve('Centred finite difference', 'numerical', result.x, result.values),
      ]} caption="The profile lines coincide closely in this smooth case." />
      <PhysicalPlot title="Absolute profile error" yLabel="Error (mK)" minimumSpan={1}
        series={[curve('Numerical minus exact, magnitude', 'numerical', result.x, error.map(value => value * 1000))]}
        caption="The error is plotted separately in millikelvins (mK). One millikelvin is 0.001 K." />
    </div>
    <ExactTable caption="Heat comparison at every grid position, rounded to six decimal places"
      columns={['Position (m)', 'Exact (K)', 'Numerical (K)', 'Abs. error (K)']}
      rows={result.x.map((x, i) => [decimal(x, 3), kelvin(reference[i]), kelvin(result.values[i]), kelvin(error[i])])} />
    <p className="lab-caption">Synthetic one-metre strip with fixed zero excess at its ends, one sine in the starting profile and no heating or side losses. Time zero uses the starting profile without any updates. These counts describe grid work. Measure elapsed time separately.</p>
  </div>;
}
