import React, { useState } from 'react';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Bench, Trace, tone } from '../../../components/lab/Apparatus.jsx';
import { sensorFit } from './models.js';

const axis = { xLabel: 'Reference depth (m)', xRange: [-0.15, 2.15], xTicks: [0, 1, 2] };
const zero = value => Math.abs(value) < 1e-9 ? 0 : value;

export default function SensorFitLab() {
  const [highOffset, setHighOffset] = useState(30);
  const { gain, offset, points, predict } = sensorFit(highOffset);
  const readings = points.map(({ depth, reading }) => [depth, reading - 1000 * depth]);
  const sum = points.reduce((value, p) => value + p.residual, 0);
  const moment = points.reduce((value, p) => value + p.depth * p.residual, 0);

  return <Bench controls={<Slider name="High-depth reading offset (mm)" value={highOffset} min={-60} max={60} step={5}
    format={value => value + ' mm'} onChange={setHighOffset} />}
    metrics={[
      ['Gain', gain.toFixed(1) + ' mm/m'], ['Intercept', offset.toFixed(1) + ' mm'],
      ...points.map(({ depth, residual }) => ['Residual at ' + depth + ' m', zero(residual).toFixed(1) + ' mm']),
      ['Sum of residuals', zero(sum).toFixed(1) + ' mm'], ['Sum of depth × residual', zero(moment).toFixed(1) + ' m·mm'],
    ]}
    takeaway={highOffset === 0 ? 'All three readings lie on the ideal line. Every residual is zero.' :
      'Changing one reading tilts the fit. The middle residual cancels both end residuals together, so their sum stays zero.'}
    notes="Subtracting the ideal 1000 mm/m response makes small deviations visible. The fit gives all three readings equal weight and assumes exact reference depths. Use it within the tested range.">
    <StagePair>
      <PlotStage formula="Reading − ideal" status={highOffset + ' mm at 2 m'}>
        <Trace {...axis} label="Sensor calibration, showing deviations from the ideal reading and residuals from the fitted line"
          yLabel="Deviation (mm)" yRange={[-65, 65]} yTicks={[-60, -30, 0, 30, 60]}
          lines={[{ name: 'Fit', data: [[0, offset], [2, predict(2) - 2000]] }]}
          markers={readings.map((at, i) => ({ at, name: i === 0 ? 'Readings' : null, tone: tone.lime }))}
          extraLegend={[['Residuals', tone.ink, 'dashed']]}
          overlay={(x, y) => readings.map(([d, v], i) => <line key={d} x1={x(d)} y1={y(v)} x2={x(d)}
            y2={y(v - points[i].residual)} stroke={tone.ink} strokeWidth="2" strokeDasharray="4 3" />)} />
      </PlotStage>
      <PlotStage formula="Residual = reading − fit" status={highOffset ? 'Balanced' : 'Exact fit'}
        captionLeft="Above zero means the sensor reads higher than the fit.">
        <Trace {...axis} label="Signed residual at each depth" yLabel="Residual (mm)" yRange={[-22, 22]}
          yTicks={[-20, -10, 0, 10, 20]} limits={[{ value: 0, tone: tone.ink, pattern: 'solid' }]}
          overlay={(x, y) => points.map(({ depth, residual }) =>
            <rect key={depth} x={x(depth) - 11} width="22" y={y(Math.max(0, residual))}
              height={Math.abs(y(residual) - y(0))} fill={tone.teal} />)}
          markers={points.map(p => ({ at: [p.depth, p.residual], tone: tone.teal }))} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
