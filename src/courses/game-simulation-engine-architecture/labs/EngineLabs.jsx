import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Choice, LabControls, metres } from './LabControls.jsx';
import { budgetEstimate, frameCost, frameTiming, integrateMotion, queryWork, slabContact, transportTrace } from './models.js';

export function TimingLab() {
  const [elapsed, setElapsed] = useState(35);
  const [rate, setRate] = useState(1);
  const [limit, setLimit] = useState(5);
  const result = frameTiming({ elapsed, rate, limit });
  const marker = position => 25 + position * 4300;
  return <>
    <LabControls>
      <Slider name="Frame duration (ms)" value={elapsed} min={0} max={80} onChange={setElapsed} />
      <Choice label="Simulation speed" value={rate} onChange={value => setRate(Number(value))}
        options={[[0, 'Paused'], [0.5, 'Half speed'], [1, 'Normal speed'], [2, 'Double speed']]} />
      <Slider name="Tick work limit (ticks per frame)" value={limit} min={1} max={8} onChange={setLimit} />
    </LabControls>
    <Metrics items={[
      ['Ticks run', result.ticks], ['Residual', result.residual + ' ms'], ['Discarded', result.discarded + ' ms'],
      ['Draw blend', result.blend.toFixed(2)], ['Previous pose', metres(result.previous)],
      ['Current pose', metres(result.current)], ['Draw pose', metres(result.rendered)],
    ]} />
    <svg className="engine-plot" viewBox="0 0 400 106" role="img"
      aria-label="Previous, current and drawn positions on a common horizontal track">
      <path d="M25 23H369M25 52H369M25 81H369" stroke={color.muted} />
      <circle cx={marker(result.previous)} cy="23" r="6" fill={color.teal} />
      <rect x={marker(result.current) - 5} y="47" width="10" height="10" fill={color.lime} />
      <path transform={'translate(' + marker(result.rendered) + ' 81)'} d="M0 -8L8 0 0 8 -8 0Z" fill={color.amber} />
    </svg>
    <p>Tracks top to bottom show previous, current and draw pose on the same 0–0.08 m scale. One synthetic frame starts with no residual, a 10 ms tick and speed of 1 m/s for the marker. Excess whole ticks are discarded after the cap. The model does not measure display pacing.</p>
  </>;
}

const layouts = [['records', 'Object records'], ['archetype', 'Archetype columns'], ['sparse', 'Sparse membership']];

export function StorageLab() {
  const [count, setCount] = useState(128);
  const [percent, setPercent] = useState(25);
  const [layout, setLayout] = useState('records');
  const work = queryWork(count, percent, layout);
  const bar = value => 310 * value / Math.max(1, count);
  return <>
    <LabControls>
      <Slider name="Entity count" value={count} min={0} max={512} step={16} onChange={setCount} />
      <Slider name="Matching entities (%)" value={percent} min={0} max={100} step={5} onChange={setPercent} />
      <Choice label="Storage layout" value={layout} onChange={setLayout} options={layouts} />
    </LabControls>
    <Metrics items={[
      ['Outer rows visited', work.visits], ['Extra membership lookups', work.lookups],
      ['Matching entities', work.matches], ['Total movement', work.displacement + ' m'],
    ]} />
    <svg className="engine-plot" viewBox="0 0 400 105" role="img" aria-label="Rows visited, lookups and matches as fractions of the entity count">
      <path d="M39 25H349M39 52H349M39 79H349" stroke={color.muted} strokeDasharray="3 4" />
      <rect x="39" y="17" width={bar(work.visits)} height="16" fill={color.lime} />
      <rect x="39" y="44" width={bar(work.lookups)} height="16" fill={color.amber} />
      <rect x="39" y="71" width={bar(work.matches)} height="16" fill={color.teal} />
    </svg>
    <p>The bars follow the first three readouts. Each matching entity moves 2 m. The sparse case starts with a subset known to have Velocity and looks up Position for each. Every entity in that subset has Position here. The counts illustrate traversal and do not measure memory access time or represent every entity store.</p>
  </>;
}

export function CollisionLab({ initialExperiment = 'fall' }) {
  const [experiment, setExperiment] = useState(initialExperiment);
  const [method, setMethod] = useState('semi');
  const [steps, setSteps] = useState(2);
  const [speed, setSpeed] = useState(6);
  const [collision, setCollision] = useState('discrete');
  const fall = integrateMotion(steps, method);
  const slab = slabContact(speed, collision);
  return <>
    <LabControls>
      <Choice label="Experiment" value={experiment} onChange={setExperiment}
        options={[['fall', 'Integrate a falling point'], ['slab', 'Cross a slab']]} />
      {experiment === 'fall' ? <>
        <Slider name="Steps in one second" value={steps} min={1} max={12} onChange={setSteps} />
        <Choice label="Integration rule" value={method} onChange={setMethod}
          options={[['explicit', 'Explicit Euler'], ['semi', 'Semi-implicit Euler']]} />
      </> : <>
        <Slider name="Point speed (m/s)" value={speed} min={0} max={10} step={0.5} onChange={setSpeed} />
        <Choice label="Detection rule" value={collision} onChange={setCollision}
          options={[['discrete', 'Endpoint samples'], ['swept', 'Swept interval']]} />
      </>}
    </LabControls>
    {experiment === 'fall' ? <>
      <Metrics items={[
        ['Step duration', (1 / steps).toFixed(3) + ' s'], ['Numerical position', metres(fall.positions.at(-1))],
        ['Analytic position', '1.000 m'], ['Position error', metres(fall.error)], ['Final velocity', fall.velocity.toFixed(2) + ' m/s'],
      ]} />
      <Axes label="Position and exact trajectory for the falling point"
        xLabel="Time (s)" yLabel="Downward position (m)" xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1, 1.5, 2]}
        xDomain={[0, 1]} yDomain={[0, 2]} responsive>
        {(x, y) => <>
          <polyline fill="none" stroke={color.muted} strokeDasharray="5 4" strokeWidth="2"
            points={Array.from({ length: 21 }, (_, index) => index / 20).map(t => x(t) + ',' + y(t * t)).join(' ')} />
          <polyline fill="none" stroke={color.lime} strokeWidth="3"
            points={fall.positions.map((position, index) => x(index / steps) + ',' + y(position)).join(' ')} />
          {fall.positions.map((position, index) => <circle key={index} cx={x(index / steps)} cy={y(position)} r="3" fill={color.lime} />)}
        </>}
      </Axes>
      <p>From rest at 0 m with constant 2 m/s² acceleration downwards for one second. The line with points uses the chosen Euler update. The dashed reference uses the exact result for constant acceleration.</p>
    </> : <>
      <Metrics items={[
        ['Proposed end position', metres(slab.end)], ['Selected rule', slab.hit ? 'Hit' : 'Miss'],
        ['Endpoint samples', slab.discrete ? 'Overlap' : 'Clear'], ['Swept test', slab.swept ? 'Crossing' : 'Clear'],
        ['First swept impact', slab.impactSeconds === null ? 'None' : slab.impactSeconds.toFixed(3) + ' s'],
      ]} />
      <svg className="engine-plot" viewBox="0 0 400 110" role="img" aria-label="The point’s proposed movement along a track toward a slab">
        <path d="M25 58H375" stroke={color.muted} />
        <rect x="165" width="35" y="30" height="56" fill={color.amber} opacity="0.5" />
        <path d={'M25 58H' + (25 + slab.end * 70)} stroke={color.lime} strokeWidth="3" strokeDasharray="6 5" />
        <circle cx="25" cy="58" r="7" fill="var(--plot)" stroke={color.lime} strokeWidth="2" />
        <circle cx={25 + slab.end * 70} cy="58" r="5" fill={color.lime} />
        <text x="25" y="103" textAnchor="middle">0 m</text>
        <text x="182.5" y="22" textAnchor="middle">Slab</text>
        <text x="369" y="103" textAnchor="middle">5 m</text>
      </svg>
      <p>The point moves at constant speed from 0 m for 0.5 s. The slab occupies 2–2.5 m, inclusive. The drawing shows the proposed path before a response. No contact solver, body rotation or friction is simulated.</p>
    </>}
  </>;
}

export function NetworkLab() {
  const [now, setNow] = useState(8);
  const [delay, setDelay] = useState(2);
  const [buffer, setBuffer] = useState(3);
  const [effectPolicy, setEffectPolicy] = useState('deduplicate');
  const trace = transportTrace(now, delay, buffer, effectPolicy === 'deduplicate');
  const hasBracket = trace.before !== null && trace.after !== null;
  const x = tick => 24 + (tick + 6) * 19;
  return <>
    <LabControls>
      <Slider name="Observation (tick)" value={now} min={0} max={12} onChange={setNow} />
      <Slider name="One-way delay (ticks)" value={delay} min={0} max={8} onChange={setDelay} />
      <Slider name="Render buffer (ticks)" value={buffer} min={0} max={6} onChange={setBuffer} />
      <Choice label="Repeated effects" value={effectPolicy} onChange={setEffectPolicy}
        options={ [['deduplicate', 'Suppress by event ID'], ['repeat', 'Play on every delivery']] } />
    </LabControls>
    <Metrics items={[
      ['View target tick', trace.target], ['Earlier snapshot', trace.before ?? 'None'],
      ['Later snapshot', trace.after ?? 'None'], ['View result', hasBracket ? 'Bracketed' : 'No bracket'],
      ['Correction', trace.correction], ['Ticks replayed', trace.replayTicks ?? 'None'],
      ['Client cell / reference authority cell', trace.position + ' / ' + trace.authorityPosition],
      ['Arrival correction', trace.correctionDistance === null ? 'Pending' : trace.correctionDistance + ' cells'],
      ['State comparison', trace.converged === null ? 'Pending confirmation' : trace.converged ? 'Agrees' : 'Diverged'],
      ['Stop effects played', trace.effectCount], ['Repeated stops suppressed', trace.duplicateEffects],
      ['Speculative moves cancelled', trace.cancelledMoves],
    ]} />
    <svg className="engine-plot" viewBox="0 0 400 90" role="img"
      aria-label="View target diamond and snapshot bracket circles on a tick timeline">
      <path d="M24 43H366" stroke={color.muted} />
      {Array.from({ length: 10 }, (_, index) => 2 * index - 6).map(tick => <g key={tick}>
        <path d={'M' + x(tick) + ' 38v10'} stroke={color.muted} />
        <text x={x(tick)} y="67" textAnchor="middle">{tick}</text>
      </g>)}
      {[...new Set([trace.before, trace.after])].filter(tick => tick !== null).map(tick =>
        <circle key={tick} cx={x(tick)} cy="43" r="8" fill="var(--plot)" stroke={color.teal} strokeWidth="2" />)}
      <path transform={'translate(' + x(trace.target) + ' 43)'} d="M0 -5L5 0 0 5 -5 0Z" fill={color.lime} />
    </svg>
    <p>Snapshots are sent every two ticks. The stop applies at tick 3 and the client learns of it after the selected delay. The authority cell is shown for comparison even before that delivery. Rewind uses the state after tick 2. Outside the six-tick window the client receives a complete state and the retained stop event. Compare the effects from the correction with the event from authority. Each delivery plays an effect unless an earlier effect with the same ID is suppressed.</p>
  </>;
}

export function BudgetLab() {
  const [cpu, setCpu] = useState(64);
  const [gpu, setGpu] = useState(64);
  const [chunks, setChunks] = useState(8);
  const budget = budgetEstimate(cpu, gpu, chunks);
  const comparison = frameCost(6, 10);
  const x = index => 22 + index * 47;
  const y = milliseconds => 122 - milliseconds * 5;
  return <>
    <LabControls>
      <Slider name="CPU workload (synthetic objects)" value={cpu} min={0} max={128} step={4} onChange={setCpu} />
      <Slider name="GPU workload (synthetic draw units)" value={gpu} min={0} max={128} step={4} onChange={setGpu} />
      <Slider name="Resident chunks" value={chunks} min={0} max={12} onChange={setChunks} />
    </LabControls>
    <Metrics items={[
      ['Slowest predicted period', budget.peak.frame.toFixed(2) + ' ms'], ['Stage in that sample', budget.peak.cpu >= budget.peak.gpu ? 'CPU' : 'GPU'],
      ['Misses above 16.67 ms', budget.misses + ' of 8'], ['All unordered CPU pairs', budget.allPairs],
      ['Pairs across eight isolated bins', budget.balancedPairs], ['Resident memory', budget.memory + ' MiB'],
      ['Memory against 64 MiB', budget.memory > 64 ? budget.memory - 64 + ' MiB over' : 64 - budget.memory + ' MiB available'],
      ['Predicted sample periods (ms)', budget.samples.map(sample => sample.frame.toFixed(2)).join(', ')],
    ]} />
    <svg className="engine-plot" viewBox="0 0 400 144" role="img"
      aria-label="Eight synthetic frame periods with a dashed line at the 60 hertz budget">
      <path d={'M15 ' + y(1000 / 60) + 'H386'} stroke={color.muted} strokeDasharray="6 4" />
      {budget.samples.map((sample, index) => <rect key={index} x={x(index)} y={y(sample.frame)} width="24"
        height={sample.frame * 5} fill={sample.frame > 1000 / 60 ? color.amber : color.teal} />)}
    </svg>
    <p>Eight synthetic samples use the slower stage as the steady period under ideal overlap. At 6 ms CPU and 10 ms GPU the serial time is {comparison.serial} ms and the ideal period is {comparison.idealPeriod} ms. Residency uses a 16 MiB baseline and 6 MiB per chunk. These are estimates without measurements, staging, queue waits or overlap costs.</p>
  </>;
}
