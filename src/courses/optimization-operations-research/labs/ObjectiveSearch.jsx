import React, { useState } from 'react';
import { Axes, color, Slider } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup, Segmented } from '../../../components/lab/LabBench.jsx';
import { descend, stoppingPoint, surfaces, xDomain, yDomain } from './objective-model.js';
import { Arrow, OptLab, Tag, num, plotLabels } from './OptLab.jsx';

const columns = 36;
const rows = 24;

function heightGrid(surface, x, y) {
  const dx = (xDomain[1] - xDomain[0]) / columns;
  const dy = (yDomain[1] - yDomain[0]) / rows;
  return Array.from({ length: rows * columns }, (_, i) => {
    const left = xDomain[0] + (i % columns) * dx;
    const bottom = yDomain[0] + Math.floor(i / columns) * dy;
    const height = surface.value(left + dx / 2, bottom + dy / 2);
    const band = Math.min(8, Math.floor((height - surface.minimum[2]) / 0.65));
    return <rect key={i} x={x(left)} y={y(bottom + dy)} width={x(left + dx) - x(left) + 0.5}
      height={y(bottom) - y(bottom + dy) + 0.5} fill={color.blue} fillOpacity={0.02 + 0.03 * band} />;
  });
}

// Marching squares on a sampled grid. The contours are drawn for orientation; the oracle stays analytic.
function contourPath(surface, level, x, y) {
  const nx = 60;
  const ny = 40;
  const sx = (xDomain[1] - xDomain[0]) / nx;
  const sy = (yDomain[1] - yDomain[0]) / ny;
  const at = (i, j) => surface.value(xDomain[0] + i * sx, yDomain[0] + j * sy);
  const lerp = (a, b, va, vb) => a + (level - va) / (vb - va) * (b - a);
  let d = '';
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < ny; j++) {
      const x0 = xDomain[0] + i * sx;
      const y0 = yDomain[0] + j * sy;
      const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
      const corners = [[x0, y0], [x0 + sx, y0], [x0 + sx, y0 + sy], [x0, y0 + sy]];
      const crossings = [];
      for (let k = 0; k < 4; k++) {
        const [a, b] = [k, (k + 1) % 4];
        if ((v[a] < level) !== (v[b] < level)) {
          crossings.push([lerp(corners[a][0], corners[b][0], v[a], v[b]), lerp(corners[a][1], corners[b][1], v[a], v[b])]);
        }
      }
      for (let k = 0; k + 1 < crossings.length; k += 2) {
        const [[ax, ay], [bx, by]] = [crossings[k], crossings[k + 1]];
        d += `M${x(ax).toFixed(1)} ${y(ay).toFixed(1)}L${x(bx).toFixed(1)} ${y(by).toFixed(1)}`;
      }
    }
  }
  return d;
}

const stationaryStyle = {
  global: { label: 'global min', tone: color.teal, dy: 24, anchor: 'middle', dx: 0 },
  local: { label: 'local min', tone: 'var(--chart-violet)', dy: 24, anchor: 'end', dx: 10 },
  saddle: { label: 'saddle', tone: color.rose, dy: -12, anchor: 'start', dx: 7 },
};

function StationaryMark({ kind, cx, cy }) {
  const { tone } = stationaryStyle[kind];
  if (kind === 'global') return <rect x={cx - 6} y={cy - 6} width="12" height="12" fill="var(--plot)" stroke={tone} strokeWidth="2.5" />;
  if (kind === 'local') return <path d={`M${cx} ${cy - 7}l7 12h-14z`} fill="var(--plot)" stroke={tone} strokeWidth="2.2" strokeLinejoin="round" />;
  return <path d={`M${cx - 6} ${cy - 6}l12 12m-12 0l12 -12`} stroke={tone} strokeWidth="2.6" strokeLinecap="round" />;
}

function exitPoint([x0, y0], [x1, y1]) {
  let t = 1;
  for (const [p, q, [lo, hi]] of [[x0, x1, xDomain], [y0, y1, yDomain]]) {
    if (q > hi) t = Math.min(t, (hi - p) / (q - p));
    if (q < lo) t = Math.min(t, (lo - p) / (q - p));
  }
  return [x0 + t * (x1 - x0), y0 + t * (y1 - y0)];
}

export default function ObjectiveSearch({ initialSurface = 'wells' }) {
  const [surface, setSurface] = useState(initialSurface);
  const [startX, setStartX] = useState(-1.2);
  const [startY, setStartY] = useState(0.5);
  const [stepSize, setStepSize] = useState(0.1);
  const [budget, setBudget] = useState(20);
  const model = surfaces[surface];
  const result = descend(surface, [startX, startY], stepSize, budget);
  const [minimumX, minimumY, minimum] = result.minimum;
  const end = result.path.at(-1);
  const steps = result.path.length - 1;
  const stop = stoppingPoint(surface, result);
  const left = result.status === 'Proposed point left the plot';
  const [gx, gy] = model.gradient(...end);
  const proposal = left ? [end[0] - stepSize * gx, end[1] - stepSize * gy] : null;
  const levels = Array.from({ length: 8 }, (_, i) => minimum + 0.15 + i * 0.5);
  const at = ([a, b]) => `(${num(a)}, ${num(b)})`;
  const local = model.stationary.find(({ kind }) => kind === 'local');

  let status;
  let tone;
  let reason;
  if (stop) {
    tone = stop.kind === 'global' ? 'success' : stop.kind === 'local' ? 'signal' : 'danger';
    status = stop.kind === 'saddle' ? 'Stopped: gradient ≈ 0 at a saddle, not a minimum'
      : `Stopped: gradient ≈ 0 at the ${stop.kind === 'global' ? 'global' : 'local, not global,'} minimum`;
    reason = stop.kind === 'saddle'
      ? `The gradient vanishes at ${at(stop.point)}, but it is a saddle: the objective falls on either side in x. A zero gradient alone does not prove a minimum.`
      : stop.kind === 'local'
        ? `It settled at the local minimum ${at(stop.point)}, value ${num(local && model.value(...local.point), 3)}. The global minimum ${at([minimumX, minimumY])} is lower, ${num(minimum, 3)}, but fixed-step descent cannot climb the ridge at x = −0.25.`
        : `It reached the global minimum ${at([minimumX, minimumY])}, value ${num(minimum, 3)}.`;
  } else if (left) {
    status = 'Stopped: next step leaves the window';
    tone = 'danger';
    reason = `The next step of size ${num(stepSize, 3)} would land at ${at(proposal)}, outside the plotted window, so the run stops. A step this large overshoots rather than descends.`;
  } else {
    status = budget === 0 ? 'Not started: budget is 0' : 'Stopped: step budget used';
    tone = 'signal';
    const basin = local ? (end[0] < -0.25 ? ` It is in the left basin, whose bottom is the local minimum at x = −1.` : ` It is in the right basin, whose bottom is the global minimum at x = 1.`) : '';
    reason = `The budget ended at ${at(end)} with gradient norm ${result.gradientNorm.toExponential(1)}, so the search has not certified a stationary point.${basin}`;
  }
  const finding = `From ${at([startX, startY])}, ${steps ? `${steps} ${steps === 1 ? 'step' : 'steps'} of size ${num(stepSize, 3)}` : 'no steps were taken'}. ${reason}`;

  return <OptLab
    formula={surface === 'bowl' ? 'f = x² + 2y²' : 'f = (x² − 1)² + x³/3 − x + 2y²'}
    status={status} tone={tone}
    caption="Step: x ← x − h∇f · unequal axis scales · bands sampled"
    legend={[
      ['Contours of f (darker band is higher)', color.blue],
      ['Descent path, numbered iterates', color.lime, 'marker'],
      ['Last iterate (ringed)', color.lime, 'marker'],
      ...model.stationary.map(({ kind }) => [kind === 'global' ? 'Global minimum (square)' : kind === 'local' ? 'Local minimum (triangle)' : 'Saddle (cross)', stationaryStyle[kind].tone]),
      ...(left ? [['Rejected step (dashed)', color.rose, 'dashed']] : []),
    ]}
    finding={finding}
    controls={<>
      <ControlGroup title="Objective surface">
        <Segmented label="Surface" value={surface} onChange={setSurface}
          options={Object.entries(surfaces).map(([id, { label }]) => [id, label])} />
      </ControlGroup>
      <ControlGroup title="Start point">
        <Slider name="Start x" min={-1.5} max={1.5} step={0.05} value={startX} onChange={setStartX} />
        <Slider name="Start y" min={-1} max={1} step={0.05} value={startY} onChange={setStartY} />
      </ControlGroup>
      <ControlGroup title="Fixed-step descent">
        <Slider name="Step size" min={0.025} max={0.6} step={0.025} value={stepSize} onChange={setStepSize} />
        <Slider name="Step budget" min={0} max={40} value={budget} onChange={setBudget} />
      </ControlGroup>
    </>}
    metrics={[
      ['Search status', result.status, tone],
      ['Steps taken', steps],
      ['Final objective', result.value.toFixed(4)],
      ['Analytical minimum', minimum.toFixed(4)],
      ['Objective above minimum', Math.max(0, result.value - minimum).toFixed(4)],
      ['Final gradient norm', result.gradientNorm.toExponential(2)],
    ]}>
    <Axes square fitContainer label={`Objective contours, descent path from ${at([startX, startY])} and stationary points. ${status}.`}
      xLabel="Normalised x" yUnit="Normalised y" xDomain={xDomain} yDomain={yDomain}
      xTicks={[-1.5, -1, -0.5, 0, 0.5, 1, 1.5]} compactXTicks={[-1.5, -0.5, 0.5, 1.5]} yTicks={[-1, -0.5, 0, 0.5, 1]}>
      {(x, y, top, bottom, left, right) => {
        const pixels = result.path.map(([a, b]) => [x(a), y(b)]);
        const place = plotLabels(left, right, top, bottom);
        const stationary = model.stationary.map(({ point: [a, b], kind }) => {
          const { label, tone, dx, dy, anchor } = stationaryStyle[kind];
          const tag = place(label, [[x(a) + dx, y(b) + dy, anchor], [x(a), y(b) + dy], [x(a), y(b) - 13]]);
          return { a, b, kind, tone, label, tag };
        });
        const rejected = proposal && exitPoint(end, proposal);
        const numbered = [];
        pixels.forEach(([px, py], i) => {
          if (i !== 0 && i !== pixels.length - 1 && i % 5) return;
          if (numbered.some(mark => Math.hypot(px - mark.px, py - mark.py) < 20)) return;
          const label = i === 0 ? 'start' : i;
          const tag = place(label, [[px - 7, py - 8, 'end'], [px + 7, py - 8, 'start'],
            [px - 7, py + 18, 'end'], [px + 7, py + 18, 'start']]);
          if (tag) numbered.push({ label, tag, px, py });
        });
        return <>
          <g aria-hidden="true">{heightGrid(model, x, y)}</g>
          <g aria-hidden="true" fill="none" stroke={color.blue} strokeOpacity="0.4" strokeWidth="1">
            {levels.map(level => <path key={level} d={contourPath(model, level, x, y)} />)}
          </g>
          {stationary.map(({ a, b, kind, label, tag, tone }) => <g key={kind}>
            <StationaryMark kind={kind} cx={x(a)} cy={y(b)} />
            {tag && <Tag {...tag} tone={tone} size={11.5}>{label}</Tag>}
          </g>)}
          {rejected && <>
            <Arrow x1={x(end[0])} y1={y(end[1])} x2={x(rejected[0])} y2={y(rejected[1])} color={color.rose} width={2} dashed="5 4" />
          </>}
          <polyline points={pixels.map(p => p.join(',')).join(' ')} stroke={color.lime} strokeWidth="2.5" fill="none" strokeLinejoin="round" />
          {pixels.map(([px, py], i) => <circle key={i} cx={px} cy={py} r={i === 0 ? 4.5 : 2.5}
            fill={color.lime} stroke="var(--plot)" strokeWidth="1" />)}
          <circle cx={pixels.at(-1)[0]} cy={pixels.at(-1)[1]} r="6" fill={color.lime} stroke="var(--text)" strokeWidth="2" />
          {numbered.map(({ label, tag }) => <Tag key={label} {...tag} size={11}>{label}</Tag>)}
        </>;
      }}
    </Axes>
  </OptLab>;
}
