import React, { useState } from 'react';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace, sampleCurve } from '../../../components/lab/Apparatus.jsx';
import { Key, Label, NumericLab, OffScale, Shape, sci, tone } from './Charts.jsx';
import { decayComparison, decayFactors } from './models.js';

const Y_RANGE = [-1.25, 1.25];
const Z_RANGE = [-3.25, 0];
const methods = [
  ['forward', 'Forward Euler', { color: tone.amber, pattern: 'dashed', shape: 'square' }],
  ['rk4', 'RK4', { color: tone.violet, pattern: 'dashdot', shape: 'circle' }],
  ['backward', 'Backward Euler', { color: tone.teal, pattern: 'dotted', shape: 'triangle' }],
];
const RK4_LIMIT = -2.785293563;

const short = { forward: 'FE', rk4: 'RK4', backward: 'BE' };
function offScale(trace) {
  return methods.map(([key, label, s]) => {
    const beyond = trace.filter(row => row[key] > Y_RANGE[1] || row[key] < Y_RANGE[0]);
    return beyond.length ? { key, label, ...s, beyond } : null;
  }).filter(Boolean);
}

function Trajectories({ trace, rate, steps }) {
  const stride = Math.ceil(steps / 16);
  return <Trace label={`Exact decay e to the minus ${rate} t and the step values of three integrators over four seconds`}
    xLabel="Time t (s)" yLabel="Normalised storage y" xRange={[0, 4]} yRange={Y_RANGE}
    xTicks={[0, 1, 2, 3, 4]} yTicks={[-1, -0.5, 0, 0.5, 1]} height={290}
    lines={[
      { data: sampleCurve(0, 4, t => Math.exp(-rate * t), 200), tone: tone.ink, width: 3 },
      ...methods.map(([key, , { color, pattern }]) => ({ data: trace.map(row => [row.time, row[key]]), tone: color, pattern, width: 1.6 })),
    ]}
    limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }]}
    overlay={(x, y, box) => <g>
      {methods.map(([key, , { color, shape }]) => trace
        .filter((row, index) => (index % stride === 0 || index === trace.length - 1) && row[key] <= Y_RANGE[1] && row[key] >= Y_RANGE[0])
        .map(row => <Shape key={key + row.time} x={x(row.time)} y={y(row[key])} shape={shape} color={color} size={4.2} />))}
      {offScale(trace).map(({ key, color, beyond }, index) => {
        return <g key={key}>
          {beyond.filter((_, i) => i % stride === 0 || i === beyond.length - 1).map(row => <OffScale key={row.time} x={x(row.time)}
            y={row[key] > 0 ? box.top + 5 + index * 3 : box.bottom - 5 - index * 3} dir={row[key] > 0 ? 'up' : 'down'} color={color} />)}
        </g>;
      })}
    </g>} />;
}

function Amplification({ z, result }) {
  return <Trace label="Magnitude of the one-step amplification factor against z = h times lambda, with the stability limit at 1"
    xLabel="z = −kh" yLabel="|R(z)| per step" xRange={Z_RANGE} yRange={[0, 2.25]}
    xTicks={[-3, -2, -1, 0]} yTicks={[0, 0.5, 1, 1.5, 2]} height={290} cursor={z}
    spans={[{ from: Z_RANGE[0], to: -2, tone: tone.rose }]}
    lines={[
      { data: sampleCurve(Z_RANGE[0], 0, Math.exp, 120), tone: tone.ink, width: 2.6 },
      ...methods.map(([key, , { color, pattern }]) => ({ data: sampleCurve(Z_RANGE[0], 0, value => Math.abs(decayFactors(value)[key]), 160), tone: color, pattern, width: 2.2 })),
    ]}
    limits={[{ value: 1, tone: tone.rose, pattern: 'dashdot' }]}
    overlay={(x, y, box) => <g>
      <Label x={box.right - 4} anchor="end" y={y(1) - 8} size={12} fill={tone.rose}>|R| = 1 stability limit</Label>
      <Label x={x(-2) - 4} y={box.top + 14} anchor="end" size={12} fill={tone.rose}>FE unstable</Label>
      <line x1={x(RK4_LIMIT)} x2={x(RK4_LIMIT)} y1={y(1) - 16} y2={y(1) + 8} stroke={methods[1][2].color} strokeWidth="2" />
      <Label x={box.left + 6} y={y(1) + 20} anchor="start" size={12} fill={methods[1][2].color} mono>RK4 −2.79</Label>
      {methods.map(([key, , { color, shape }]) => <Shape key={key} x={x(z)} y={y(Math.min(2.25, Math.abs(result[key])))} shape={shape}
        color={color} size={5.6} />)}
    </g>} />;
}

export default function Decay({ stability = false, initialSteps = 8, initialRate = 1 }) {
  const [steps, setSteps] = useState(initialSteps);
  const [rate, setRate] = useState(initialRate);
  const result = decayComparison(rate, steps);
  const { trace } = result;
  const last = trace.at(-1);
  const z = -rate * result.step;
  const unstable = methods.filter(([key]) => Math.abs(result[key]) > 1);
  const oscillating = methods.filter(([key]) => result[key] < 0 && Math.abs(result[key]) <= 1);
  const status = unstable.length ? [`GROWS: ${unstable.map(([, label]) => label).join(', ').toUpperCase()}`, 'danger']
    : oscillating.length ? [`${oscillating.map(([, label]) => label).join(', ').toUpperCase()} OSCILLATES`, 'signal'] : ['ALL DECAY', 'success'];
  const error = key => Math.abs(last[key] - last.exact);
  const takeaway = unstable.length
    ? `At z = ${z.toFixed(2)} ${unstable.map(([key, label]) => `${label} multiplies by ${result[key].toFixed(3)}`).join(' and ')} each step, so ${unstable.length > 1 ? 'both grow' : 'it grows'} instead of decaying (${unstable.map(([key, label]) => `${label} reaches ${last[key].toPrecision(3)}`).join(', ')} at 4 s), while Backward Euler still decays by ${result.backward.toFixed(3)} per step.`
    : result.forward === -1
      ? 'At z = −2, Forward Euler alternates between +1 and −1 without decaying. RK4 and Backward Euler both decay.'
      : `At z = ${z.toFixed(2)} all three methods decay. At 4 s the absolute error is ${sci(error('rk4'))} for RK4 after ${4 * steps} rate evaluations and ${sci(error('forward'))} for Forward Euler after ${steps}.`
        + (oscillating.length ? ` Forward Euler changes sign each step because its factor is ${result.forward.toFixed(3)}.` : '');
  const endpointErrors = Array.from({length:57},(_,i)=>decayComparison(rate,i+8).trace.at(-1));
  return <NumericLab
    controls={[
      ['Time step', <Slider name="Steps over 4 s" value={steps} min={8} max={64} onChange={setSteps} />],
      ['Problem', <Slider name="Decay rate (s⁻¹)" value={rate} min={0.25} max={6} step={0.25}
        format={value => `${value.toFixed(2)} s⁻¹`} onChange={setRate} />],
    ]}
    metrics={[
      ['Time step', `${result.step.toPrecision(3)} s`],
      ['Exact / Euler / RK4 at 4 s', [last.exact,last.forward,last.rk4].map(n => n.toPrecision(5)).join(' / ')],
      ...methods.map(([key, label]) => [`${label} endpoint error`, error(key).toExponential(2)]),
      ...methods.map(([key, label]) => [`${label} amplification`, result[key].toFixed(4), Math.abs(result[key]) > 1 ? 'danger' : undefined]),
      ['Explicit rate evaluations (Euler / RK4)', `${steps} / ${4 * steps}`],
    ]}
    takeaway={takeaway}
    notes="The linear decay starts at 1 and has constant decay rate. Part of a general implicit step is a solve. Backward Euler has a closed-form scalar update here, so the work counts compare the two explicit methods only. The trajectory view keeps a fixed scale so stable curves stay readable; values beyond it are marked at the edge and their endpoint values are listed.">
    <StagePair>
      <PlotStage formula="y′ = −ky,  yₙ₊₁ = R(z) yₙ" status={status[0]} tone={status[1]}
        captionLeft={offScale(trace).length
          ? `▲▼ off scale: ${offScale(trace).map(({ key }) => `${short[key]} y(4) = ${last[key].toPrecision(3)}`).join(' · ')}`
          : 'Line: exact · markers: steps'} captionRight={`h = ${result.step.toPrecision(3)} s`}>
        <Trajectories trace={trace} rate={rate} steps={steps} />
        <Key label="Trajectory key" items={[
          { label: 'Exact e^(−kt)', color: tone.ink, pattern: 'solid' },
          ...methods.map(([, label, s]) => ({ label, ...s })),
        ]} />
      </PlotStage>
      {stability ? <PlotStage formula={`z = −kh = ${z.toFixed(2)}`} status={`|R| FE ${Math.abs(result.forward).toFixed(2)} · RK4 ${Math.abs(result.rk4).toFixed(2)} · BE ${result.backward.toFixed(2)}`}
        tone={unstable.length ? 'danger' : 'primary'} captionLeft="Shaded: Forward Euler grows" captionRight="Cursor: current z">
        <Amplification z={z} result={result} />
        <Key label="Amplification key" items={[
          { label: 'Exact factor e^z', color: tone.ink, pattern: 'solid' },
          ...methods.map(([, label, s]) => ({ label, ...s })),
        ]} />
      </PlotStage>
      : <PlotStage formula="Error after four seconds" status={steps + ' / ' + (4*steps) + ' slopes'}>
        <Trace label="Absolute endpoint error on a common logarithmic scale" xLabel="Steps over 4 s" yLabel="log₁₀ absolute error" xRange={[8,64]} yRange={[-16,4]} xTicks={[8,16,32,48,64]} yTicks={[-16,-12,-8,-4,0,4]} cursor={steps}
          lines={methods.map(([key,,s])=>({tone:s.color,pattern:s.pattern,data:endpointErrors.map((row,i)=>{return [i+8,Math.log10(Math.max(1e-16,Math.abs(row[key]-row.exact)))];})}))}/>
        <Key label="Endpoint errors" items={methods.map(([,label,s])=>({label,...s}))}/>
        <p className="lab-caption">The cursor marks the chosen step count. Errors below 10⁻¹⁶ sit on the bottom line.</p>
      </PlotStage>}
    </StagePair>
  </NumericLab>;
}
