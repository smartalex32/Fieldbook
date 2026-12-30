import { StableError } from './MethodViews.jsx';
import React, { useMemo, useState } from 'react';
import { PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Trace, sampleCurve } from '../../../components/lab/Apparatus.jsx';
import { Key, Label, NumericLab, OffScale, Shape, sci, tone } from './Charts.jsx';
import { diffuseRod } from './models.js';

const Y_RANGE = [-0.5, 1];
const GRIDS = [8, 16, 32];
const style = {
  exact: { color: tone.ink, pattern: 'solid' },
  nodes: { color: tone.blue, pattern: 'dashed', shape: 'circle' },
  initial: { color: tone.muted, pattern: 'dotted' },
  stable: { color: tone.blue, pattern: 'solid', shape: 'circle' },
  large: { color: tone.rose, pattern: 'dashed', shape: 'triangle' },
  slope: { color: tone.muted, pattern: 'dotted' },
};

function Profile({ result, intervals }) {
  const reference = sampleCurve(0, 1, result.exactAt, 240);
  return <Trace label={`Rod temperature anomaly at ${result.duration} seconds: dense exact profile and ${intervals + 1} finite-difference nodes`}
    xLabel="Position x (m)" yLabel="Temperature anomaly (K)" xRange={[0, 1]} yRange={Y_RANGE}
    xTicks={[0, 0.25, 0.5, 0.75, 1]} compactXTicks={[0, 0.5, 1]} yTicks={[-0.5, 0, 0.5, 1]} height={290}
    lines={[
      { data: sampleCurve(0, 1, result.initialAt, 240), tone: style.initial.color, pattern: 'dotted', width: 1.6 },
      { data: reference, tone: style.exact.color, width: 3 },
      { data: result.profile.map(({ x, value }) => [x, value]), tone: style.nodes.color, pattern: 'dashed', width: 1.4 },
    ]}
    limits={[{ value: 0, tone: tone.axis, pattern: 'solid' }]}
    overlay={(x, y, box) => <g>
      {result.profile.map(({ x: position, value }) => value <= Y_RANGE[1] && value >= Y_RANGE[0]
        ? <Shape key={position} x={x(position)} y={y(value)} color={style.nodes.color} size={intervals > 16 ? 3.4 : 4.4} />
        : <OffScale key={position} x={x(position)} y={value > 0 ? box.top + 5 : box.bottom - 5} dir={value > 0 ? 'up' : 'down'} color={tone.rose} />)}
    </g>} />;
}

function Refinement({ runs, intervals, largeStep }) {
  const log2 = Math.log2;
  return <Trace label="Log₁₀ maximum final error against spatial intervals for stable refinement and the large time step"
    xLabel="Spatial intervals N (doubling)" yLabel="log₁₀ max error (K)" xRange={[2.6, 5.4]} yRange={[-4.5, 1.5]}
    xTicks={[]} yTicks={[-4, -3, -2, -1, 0, 1]} height={290} cursor={log2(intervals)}
    lines={[
      { data: GRIDS.map(n => [log2(n), Math.log10(runs.stable[0].error) - 0.5 - 2 * Math.log10(n / 8)]), tone: style.slope.color, pattern: 'dotted', width: 1.6 },
      { data: runs.stable.map(run => [log2(run.n), Math.log10(run.error)]), tone: style.stable.color, width: 2.4 },
      { data: runs.large.map(run => [log2(run.n), Math.log10(run.error)]), tone: style.large.color, pattern: 'dashed', width: 2.2 },
    ]}
    overlay={(x, y, box) => <g>
      {GRIDS.map(n => <g key={n}>
        <line className="gridline" x1={x(log2(n))} x2={x(log2(n))} y1={box.top} y2={box.bottom} />
        <text x={x(log2(n))} y={box.bottom + 18} textAnchor="middle">{n}</text>
      </g>)}
      <Label x={x(4.4)} y={y(Math.log10(runs.stable[0].error) - 0.5 - 1.5 * Math.log10(2)) + 22} anchor="start" size={12} fill={tone.muted} mono>slope 2</Label>
      {['stable', 'large'].map(key => runs[key].map(run => {
        const current = run.n === intervals && (key === 'large') === largeStep;
        return <Shape key={key + run.n} x={x(log2(run.n))} y={y(Math.log10(run.error))} shape={style[key].shape}
          color={style[key].color} size={current ? 6.4 : 4.2} hollow={!current} />;
      }))}
      <Label x={x(log2(32)) - 10} y={y(Math.log10(runs.large[2].error)) + 4} anchor="end" size={12} fill={tone.rose} mono>μ 0.55 grows</Label>
    </g>} />;
}

export default function Diffusion({ verify = false }) {
  const [level, setLevel] = useState(0);
  const [largeStep, setLargeStep] = useState(false);
  const runs = useMemo(() => ({
    stable: GRIDS.map(n => ({ n, ...diffuseRod(n) })),
    large: GRIDS.map(n => ({ n, ...diffuseRod(n, true) })),
  }), []);
  const policy = largeStep ? runs.large : runs.stable;
  const result = policy[level];
  const { n: intervals, error, mu, steps, spacing, updates } = result;
  const matched = diffuseRod(intervals, false, largeStep);
  const coarse = policy[level - 1];
  const coarseError = !largeStep && coarse?.error;
  const unstable = mu > 0.5;
  const beyond = result.profile.filter(({ value }) => value > Y_RANGE[1] || value < Y_RANGE[0]).length;
  const peak = Math.max(...result.profile.map(({ value }) => Math.abs(value)));
  const order = coarseError ? Math.log2(coarseError / error) : null;
  const work = coarse ? updates / coarse.updates : null;
  const takeaway = unstable
    ? `With μ = ${mu.toFixed(3)} above the 0.5 limit the shortest grid wave is amplified each step. ${error > 0.1
      ? `At ${intervals} intervals the 0.0001 K seed grows to a ${error.toFixed(2)} K error and the nodes no longer follow the exact profile.`
      : `After only ${steps} steps at ${intervals} intervals it has not yet grown far (error ${sci(error)} K), but it would keep growing with more steps.`}`
    : `At μ = ${mu.toFixed(3)} the explicit update is stable. ${order
      ? `Halving Δx and quartering Δt cut the maximum error from ${sci(coarseError)} to ${sci(error)} K, an observed order of ${order.toFixed(2)}, for ${work.toFixed(1)} times the interior updates.`
      : `The nodes sit on the dense exact profile with maximum error ${sci(error)} K; refine to 16 and 32 intervals to measure the order.`}`;
  return <NumericLab
    controls={[
      ['Grid', <Slider name="Spatial intervals" value={level} min={0} max={2} format={value => String(GRIDS[value])} onChange={setLevel} />],
      ['Time step', <Segmented label="Time-step policy" value={largeStep ? 'large' : 'stable'} onChange={value => setLargeStep(value === 'large')}
        options={[['stable', 'Stable refinement'], ['large', 'Large time step']]} />],
    ]}
    metrics={[
      ['Spatial spacing', `${spacing} m`],
      ['Diffusion number μ', mu.toFixed(3), unstable ? 'danger' : 'success'],
      ['Time steps', steps],
      ['Maximum final error', `${error.toExponential(3)} K`, unstable && error > 0.1 ? 'danger' : undefined],
      ['Interior updates', updates],
      ['Stable error with this seed', sci(matched.error) + ' K'],
      ['Order against coarser grid', order ? order.toFixed(2) : '—'],
    ]}
    takeaway={verify && !largeStep ? updates + ' interior updates leave a largest nodal miss of ' + sci(error) + ' K. ' + (work ? 'This is ' + work.toFixed(2) + ' times the work of the previous run. Both space and time steps changed.' : 'Refine once to measure a work ratio.') : takeaway}
    notes="Diffusivity is 0.01 m²/s and both ends stay at 0 K anomaly. The stable policy follows a sine initial condition. The large-step policy adds a 0.0001 K short-wave seed to both the numerical and exact problems, exposing growth above μ = 0.5. The maximum error compares grid nodes only. Stable refinement changes space and time together. The profile keeps a fixed scale; nodes beyond it are marked at the edge.">
    <StagePair>
      <PlotStage formula="μ = αΔt / Δx²" status={unstable ? `μ ${mu.toFixed(3)} > 0.5 · UNSTABLE` : `μ ${mu.toFixed(3)} ≤ 0.5 · STABLE`}
        tone={unstable ? 'danger' : 'success'} captionLeft={beyond ? `▲▼ ${beyond} nodes off scale · max |u| ${peak.toFixed(2)} K` : `t = ${result.duration} s`} captionRight={`Δx ${spacing} m · ${steps} steps`}>
        <Profile result={result} intervals={intervals} />
        <Key label="Profile key" items={[
          { label: 'Exact profile (dense)', ...style.exact },
          { label: 'Finite-difference nodes', ...style.nodes },
          { label: 'Initial condition', ...style.initial },
        ]} />
      </PlotStage>
      {verify ? <PlotStage formula="p = log₂(E₂ₕ / Eₕ)" status={order ? `OBSERVED ORDER ${order.toFixed(2)}` : unstable ? 'NO CONVERGENCE EVIDENCE' : 'BASELINE GRID'}
        tone={order ? 'success' : unstable ? 'danger' : 'primary'} captionLeft="Filled: current run" captionRight={`${updates} updates`}>
        <Refinement runs={runs} intervals={intervals} largeStep={largeStep} />
        <Key label="Refinement key" items={[
          { label: 'Stable refinement, μ 0.275', ...style.stable },
          { label: 'Large time step, μ 0.55', ...style.large },
          { label: 'Second-order slope', ...style.slope },
        ]} />
      </PlotStage>
      : <StableError run={matched} />}
    </StagePair>
  </NumericLab>;
}
