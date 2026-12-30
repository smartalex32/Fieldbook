import React, { useMemo, useState } from 'react';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace } from '../../../components/lab/Apparatus.jsx';
import { Key, NumericLab, OffScale, Shape, logError, sci, tone } from './Charts.jsx';
import { makeInterpolants, rungeValue } from './models.js';

const Y_RANGE = [-1.25, 1.5];
const ERROR_FLOOR = -6;
const methods = [
  ['polynomial', 'Global polynomial', { color: tone.rose, pattern: 'dashdot', shape: 'triangle' }],
  ['spline', 'Natural spline', { color: tone.teal, pattern: 'dashed', shape: 'square' }],
  ['linear', 'Piecewise linear', { color: tone.blue, pattern: 'dotted', shape: 'circle' }],
];
const positions = Array.from({ length: 401 }, (_, i) => i / 200 - 1);

function worst(profile, key) {
  return profile.reduce((best, row) => {
    const value = Math.abs(row[key] - row.exact);
    return value > best.value ? { value, x: row.x, y: row[key] } : best;
  }, { value: -1, x: 0, y: 0 });
}

export default function Interpolation() {
  const [intervals, setIntervals] = useState(6);
  const { nodes, profile } = useMemo(() => {
    const { nodes: points, sample } = makeInterpolants(intervals);
    return { nodes: points, profile: positions.map(x => ({ x, exact: rungeValue(x), ...sample(x) })) };
  }, [intervals]);
  const maxima = Object.fromEntries(methods.map(([key]) => [key, worst(profile, key)]));
  const poly = maxima.polynomial;
  const edge = makeInterpolants(intervals).sample(0.9);
  const best = methods.reduce((a, b) => maxima[a[0]].value <= maxima[b[0]].value ? a : b);
  const polyOff = profile.filter(row => row.polynomial > Y_RANGE[1] || row.polynomial < Y_RANGE[0]);
  const extremes = [Math.max(...profile.map(row => row.polynomial)), Math.min(...profile.map(row => row.polynomial))];
  const takeaway = `With ${intervals} intervals the global polynomial's largest sampled error is ${poly.value.toFixed(3)} at x = ${poly.x.toFixed(2)}, `
    + `${Math.abs(poly.x) > 0.6 ? 'near the ends of the interval' : 'between central nodes'}. `
    + `The ${best[1].toLowerCase()} is most accurate here (${sci(maxima[best[0]].value)}). Every method matches the samples exactly at the nodes, so the error curves dip to the floor there.`;

  return <NumericLab
    controls={[['Sampling', <Slider name="Sample intervals" value={intervals} min={2} max={14} step={2} onChange={setIntervals} />]]}
    metrics={[['At x = 0.9 · exact / spline / polynomial', [rungeValue(0.9), edge.spline, edge.polynomial].map(v => v.toFixed(5)).join(' / ')], ...methods.map(([key, label]) => [`${label} maximum error`, maxima[key].value.toExponential(2),
      key === 'polynomial' && maxima[key].value > 1 ? 'danger' : undefined])]}
    takeaway={takeaway}
    notes="The values come from 1/(1 + 25x²) at equally spaced nodes. The natural spline has zero endpoint curvatures. Maxima are estimates from 401 evenly spaced positions. The curve view keeps a fixed amplitude scale; polynomial swings beyond it are marked at the edge with their extreme value. Pointwise errors below 10⁻⁶ sit on the floor. Actual observations may contain noise or gaps.">
    <StagePair>
      <PlotStage formula="f(x) = 1 / (1 + 25x²)" status={`${nodes.length} SAMPLES · h = ${(2 / intervals).toFixed(3)}`}
        captionLeft="Fixed scale −1.25 to 1.5" captionRight={polyOff.length ? 'Polynomial leaves the scale' : 'All curves on scale'}>
        <Trace label={`Exact Runge curve, ${nodes.length} samples and three interpolants`} xLabel="Normalized position x" yLabel="Amplitude"
          xRange={[-1, 1]} yRange={Y_RANGE} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-1, -0.5, 0, 0.5, 1, 1.5]} height={290}
          lines={[
            { data: profile.map(row => [row.x, row.exact]), tone: tone.ink, width: 3.2 },
            ...methods.map(([key, , { color, pattern }]) => ({ data: profile.map(row => [row.x, row[key]]), tone: color, pattern, width: 2.2 })),
          ]}
          limits={[{ value: 0.9, vertical: true, tone: tone.muted, pattern: 'dotted' }, { value: 0, tone: tone.axis, pattern: 'solid' }]}
          overlay={(x, y, box) => <g>
            {nodes.map(({ x: a, value }) => <Shape key={a} x={x(a)} y={y(value)} color={tone.ink} size={4} />)}
            {extremes.map((value, index) => {
              if (value <= Y_RANGE[1] && value >= Y_RANGE[0]) return null;
              const row = profile.find(item => item.polynomial === value);
              const up = index === 0;
              const px = Math.min(box.right - 6, Math.max(box.left + 6, x(row.x)));
              return <OffScale key={index} x={px} y={up ? box.top + 6 : box.bottom - 6} dir={up ? 'up' : 'down'} color={tone.rose}
                label={`${value.toFixed(2)}`} anchor={row.x < 0 ? 'start' : 'end'} dx={row.x < 0 ? 8 : -8} dy={up ? 12 : -2} />;
            })}
          </g>} />
        <Key label="Curve view key" items={[
          { label: 'Exact curve', color: tone.ink, pattern: 'solid' },
          { label: 'Samples', color: tone.ink, shape: 'circle' },
          ...methods.map(([, label, s]) => ({ label, color: s.color, pattern: s.pattern })),
        ]} />
      </PlotStage>
      <PlotStage formula="|pₙ(x) − f(x)|" status={`WORST: POLYNOMIAL ${poly.value.toFixed(2)}`}
        tone={poly.value > 1 ? 'danger' : poly.value > 0.1 ? 'signal' : 'primary'} captionLeft="Markers: largest error · ticks: nodes" captionRight="Floor 10⁻⁶">
        <Trace label="Log₁₀ pointwise interpolation error at 401 positions" xLabel="Normalized position x" yLabel="log₁₀ |error|"
          xRange={[-1, 1]} yRange={[ERROR_FLOOR, 1]} xTicks={[-1, -0.5, 0, 0.5, 1]} yTicks={[-6, -4, -2, 0]} height={290}
          lines={methods.map(([key, , { color, pattern }]) => ({
            data: profile.map(row => [row.x, logError(Math.abs(row[key] - row.exact), ERROR_FLOOR)]), tone: color, pattern, width: 2.2,
          }))}
          overlay={(x, y, box) => <g>
            {nodes.map(({ x: a }) => <line key={a} x1={x(a)} x2={x(a)} y1={box.bottom} y2={box.bottom - 7} stroke={tone.ink} strokeWidth="1.6" />)}
            {methods.map(([key, , { color, shape }]) => <Shape key={key} x={x(maxima[key].x)} y={y(logError(maxima[key].value, ERROR_FLOOR))}
              shape={shape} color={color} size={5.4} />)}
          </g>} />
        <Key label="Error view key" items={methods.map(([, label, s]) => ({ label, ...s }))} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}
