import React, { useMemo, useState } from 'react';
import { PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Schematic, Trace } from '../../../components/lab/Apparatus.jsx';
import { Floor, FLOOR, Key, Label, NumericLab, Shape, logError, sci, tone } from './Charts.jsx';
import { differenceErrors } from './models.js';

const style = {
  forward: { color: tone.amber, pattern: 'dashed', shape: 'square' },
  central: { color: tone.blue, pattern: 'solid', shape: 'circle' },
  truncation: { color: tone.muted, pattern: 'dotted' },
  rounding: { color: tone.rose, pattern: 'dotted' },
};
// Spacing of representable samples just above 1, and the unit roundoff of the sample format.
const formats = {
  binary64: { spacing: 2 ** -52, unit: 2 ** -53, name: 'binary64' },
  binary32: { spacing: 2 ** -23, unit: 2 ** -24, name: 'binary32' },
};

/** The three samples near t = 0 on a number line magnified around 1 V, before and after rounding. */
function SampleLine({ step, single, selected }) {
  const { spacing } = formats[single ? 'binary32' : 'binary64'];
  const exact = [-step, 0, step].map(t => Math.expm1(t));
  const stored = [selected.left - 1, 0, selected.right - 1];
  const span = Math.max(1.6 * Math.abs(exact[2]), 3.5 * spacing);
  const left = 40;
  const right = 360;
  const px = offset => 200 + offset / span * (right - left) / 2;
  const count = span / (spacing / 2);
  const grid = [];
  if (count <= 36) {
    for (let k = -Math.floor(span / (spacing / 2)); k * spacing / 2 <= 0; k++) grid.push(k * spacing / 2);
    for (let k = 1; k * spacing <= span; k++) grid.push(k * spacing);
  }
  const coincidence = selected.central === 0 ? 'All three round to 1'
    : selected.forward === 0 ? '0 and +h both give 1' : null;
  const shapes = ['circle', 'diamond', 'square'];
  const names = ['−h', '0', '+h'];
  const shift = Math.max(...stored.map((value, index) => Math.abs(value - exact[index])));
  return <Schematic height={262} label={`Samples e to the minus h, 1 and e to the h, magnified around 1 V on a ${single ? 'binary32' : 'binary64'} grid. ${coincidence ?? 'The stored samples remain distinct'}.`}>
    <Label x={12} y={22} anchor="start" size={14.5} fill={tone.muted}>Samples near 1 V, offset from 1</Label>
    {[[74, 'exact'], [148, 'stored']].map(([row, text]) => <g key={text}>
      <line x1={left} x2={right} y1={row} y2={row} stroke={tone.axis} strokeWidth="1.6" />
      <Label x={left} y={row - 12} anchor="start" size={14} weight={550} fill={tone.muted}>{text}</Label>
    </g>)}
    {grid.length
      ? grid.map(value => <line key={value} x1={px(value)} x2={px(value)} y1={140} y2={156} stroke={tone.ink} strokeWidth="1.2" strokeOpacity="0.55" />)
      : <rect x={left} y={143} width={right - left} height={10} fill={tone.muted} fillOpacity="0.14" />}
    {exact.map((value, index) => <g key={index}>
      <line x1={px(value)} x2={px(stored[index])} y1={80} y2={142} stroke={tone.muted} strokeWidth="1.1" strokeDasharray="3 3" />
      <Shape x={px(value)} y={74} shape={shapes[index]} color={tone.ink} size={5.4} hollow />
      <Shape x={px(stored[index])} y={148} shape={shapes[index]} color={tone.blue} size={5.4} />
    </g>)}
    {!coincidence && exact.map((value, index) => <Label key={index} x={px(value)} y={56} size={14} mono>{names[index]}</Label>)}
    {coincidence && <Label x={200} y={56} size={14} fill={tone.rose}>{coincidence}</Label>}
    <Label x={left} y={178} anchor="start" size={13} weight={500} fill={tone.muted} mono>{'−' + sci(span, 1)}</Label>
    <Label x={right} y={178} anchor="end" size={13} weight={500} fill={tone.muted} mono>{'+' + sci(span, 1)}</Label>
    <Label x={200} y={178} size={13} weight={500} fill={tone.muted} mono>0</Label>
    <Label x={12} y={208} anchor="start" size={14} mono>{`exact Δ = ${sci(exact[2] - exact[0])}`}</Label>
    <Label x={12} y={230} anchor="start" size={14} mono fill={coincidence ? tone.rose : tone.blue}>{`stored Δ = ${sci(stored[2] - stored[0])}`}</Label>
    <Label x={12} y={252} anchor="start" size={13.5} weight={500} fill={tone.muted}>
      {grid.length ? `grid ticks every ${sci(spacing / 2, 1)} below 1, ${sci(spacing, 1)} above` : `rounding shift ${sci(shift, 1)} too small to see here`}
    </Label>
  </Schematic>;
}

function stepLabel(exponent) {
  const step = 10 ** exponent;
  const seconds = exponent >= -3 ? Number(step.toPrecision(3))
    : Number.isInteger(exponent) ? '10⁻' + String(-exponent).replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])
      : step.toExponential(2);
  return String(exponent).replace('-', '−') + ' (' + seconds + ' s)';
}

export default function Differences() {
  const [exponent, setExponent] = useState(-2);
  const [precision, setPrecision] = useState('binary64');
  const single = precision === 'binary32';
  const { unit } = formats[precision];
  const step = 10 ** exponent;
  const selected = differenceErrors(step, single);
  const trace = useMemo(() => Array.from({ length: 65 }, (_, index) => {
    const power = index / 4 - 16;
    return { power, ...differenceErrors(10 ** power, single) };
  }), [single]);
  const crossover = Math.log10(Math.cbrt(6 * unit));
  const erased = selected.central === 0;
  const roundingLimited = exponent < crossover;
  const truncation = step * step / 6;
  const rounding = unit / step;
  const series = [['forward', 'forwardError'], ['central', 'centralError']]
    .map(([key, field]) => ({ key, ...style[key], data: trace.map(row => [row.power, logError(row[field])]) }));
  const guides = [
    { ...style.truncation, data: trace.map(({ power }) => [power, Math.log10(10 ** (2 * power) / 6)]) },
    { ...style.rounding, data: trace.map(({ power }) => [power, Math.log10(unit / 10 ** power)]) },
  ];
  const status = erased ? ['SAMPLES IDENTICAL · SLOPE ERASED', 'danger']
    : roundingLimited ? ['ROUNDING-LIMITED', 'signal'] : ['TRUNCATION-LIMITED', 'primary'];
  const takeaway = erased
    ? `At h = ${sci(step)} s the ${precision} samples e^±h round to exactly 1 V, so both differences return 0 V/s and the error is the whole 1 V/s slope.`
    : selected.forward === 0
      ? `At this step the sample at +h rounds to 1 V, so the forward difference is zero. The sample at −h is still below 1 V, giving a central difference of ${selected.central.toFixed(3)} V/s.`
      : `At h = ${sci(step)} s the central error is ${sci(selected.centralError)} V/s. Truncation alone predicts h²/6 ≈ ${sci(truncation)} and sample rounding about u/h ≈ ${sci(rounding)}, so ${roundingLimited ? 'rounding in the samples' : 'truncation'} dominates. With ${precision} samples the central difference stops improving near h ≈ ${sci(10 ** crossover, 1)} s.`;
  return <NumericLab
    controls={[
      ['Step', <Slider name="Selected log₁₀ step (s)" value={exponent} min={-16} max={0} step={0.25}
        format={stepLabel} onChange={setExponent} />],
      ['Sample rounding', <Segmented label="Sample precision" value={precision} onChange={setPrecision}
        options={[['binary64', 'Binary64'], ['binary32', 'Binary32']]} />],
    ]}
    metrics={[
      ['Step', `${step.toExponential(2)} s`],
      ['Forward error', `${selected.forwardError.toExponential(2)} V/s`],
      ['Central error', `${selected.centralError.toExponential(2)} V/s`, erased ? 'danger' : undefined],
      ['Central derivative', `${selected.central.toPrecision(5)} V/s`],
    ]}
    takeaway={takeaway}
    notes="A noiseless exponential with 1 s time constant has exact slope 1 V/s at t = 0. Binary32 mode rounds the samples only, and the differences still use binary64 arithmetic. The dotted guides are estimates: truncation h²/6 for the central difference and sample rounding u/h with unit roundoff u of the sample format. Plot floor is 10⁻¹⁶ V/s.">
    <StagePair>
      <PlotStage formula="D₀ = (f(h) − f(−h)) / 2h" status={`${precision.toUpperCase()} SAMPLES`} tone={single ? 'signal' : 'primary'}
        captionLeft="Hollow: exact · filled: stored" captionRight={`h = ${sci(step)} s`}>
        <SampleLine step={step} single={single} selected={selected} />
      </PlotStage>
      <PlotStage formula="error ≈ h²/6 + u/h" status={status[0]} tone={status[1]}
        captionLeft={`Crossover h ≈ ${sci(10 ** crossover, 1)} s`} captionRight="Cursor: selected step">
        <Trace label="Log₁₀ absolute derivative error against log₁₀ step for forward and central differences, with truncation and rounding guides"
          xLabel="log₁₀ step h (s)" yLabel="log₁₀ |error| (V/s)" xRange={[-16, 0]} yRange={[FLOOR, 1]}
          xTicks={[-16, -12, -8, -4, 0]} yTicks={[-16, -12, -8, -4, 0]} height={300} cursor={exponent}
          spans={[{ from: -16, to: crossover, tone: tone.rose }]}
          lines={[
            ...guides.map(({ data, color, pattern }) => ({ data, tone: color, pattern, width: 1.6 })),
            ...series.map(({ data, color, pattern }) => ({ data, tone: color, pattern, width: 2.4 })),
          ]}
          overlay={(x, y, box) => <g>
            <Floor x={x} y={y} left={box.left} right={box.right} />
            {series.map(({ key, shape, color }) => <Shape key={key} x={x(exponent)} y={y(logError(selected[key + 'Error']))}
              shape={shape} color={color} size={5.6} hollow={selected[key + 'Error'] <= 1e-16} />)}
          </g>} />
        <Key label="Error curve key" items={[
          { label: 'Forward difference', ...style.forward },
          { label: 'Central difference', ...style.central },
          { label: 'Truncation h²/6', ...style.truncation },
          { label: 'Sample rounding u/h', ...style.rounding },
          { label: 'Rounding-limited steps', color: tone.rose, band: true },
        ]} />
      </PlotStage>
    </StagePair>
  </NumericLab>;
}
