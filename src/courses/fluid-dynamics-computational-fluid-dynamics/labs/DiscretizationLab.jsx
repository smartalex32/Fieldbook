import React, { useMemo, useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import {
  CfdLab, Chart, Controls, DualStage, ExactValues, LabSelect, PlotLine, PlotStage, Schematic, SeriesKey, Tag, Takeaway, ink, samples,
} from './LabParts.jsx';
import { diffusionProfile, exactVelocity, methods } from './discrete-models.js';

const grids = [4, 8, 16, 32];
const positions = samples(0, 1, 65);
const reference = positions.map(position => [position, exactVelocity(position)]);
const tones = { difference: 'model', volume: 'secondary', element: 'alternate' };
const colours = { difference: 'var(--chart-primary)', volume: 'var(--chart-violet)', element: 'var(--chart-blue)' };

/** Where each method stores its unknowns across the same 1 m gap. */
function GridBench({ intervals }) {
  const left = 28;
  const right = 372;
  const px = value => left + (right - left) * value;
  const h = 1 / intervals;
  const rows = [['difference', 'Nodes', 70], ['volume', 'Cells', 136], ['element', 'Elements', 202]];
  const dot = intervals > 16 ? 2.6 : 4;
  return <Schematic height={236} label={'The same gap split into ' + intervals + ' intervals: finite-difference nodes, finite-volume cells with centre values and finite-element hat functions'}>
    {[left, right].map(x => <g key={x}>
      <rect x={x === left ? x - 10 : x} y="30" width="10" height="190" fill={ink.wall} fillOpacity="0.55" />
    </g>)}
    <Tag x={left - 5} y={22} size={13} fill={ink.muted}>Wall</Tag>
    <Tag x={right + 5} y={22} size={13} fill={ink.muted}>Wall</Tag>
    {rows.map(([id, name, y]) => <g key={id}>
      <Tag x={left + 4} y={y - 30} anchor="start" size={14} fill={colours[id]}>{methods[id] + ' · ' + name}</Tag>
      <path d={`M${left} ${y}H${right}`} stroke={ink.wall} strokeWidth="1.4" />
      {id === 'difference' && Array.from({ length: intervals + 1 }, (_, i) => <circle key={i} cx={px(i * h)} cy={y} r={dot}
        fill={i === 0 || i === intervals ? ink.surface : colours[id]} stroke={colours[id]} strokeWidth="1.5" />)}
      {id === 'volume' && <>
        {Array.from({ length: intervals + 1 }, (_, i) => <path key={'f' + i} d={`M${px(i * h)} ${y - 12}v24`} stroke={colours[id]} strokeWidth="1.5" />)}
        {Array.from({ length: intervals }, (_, i) => <rect key={'c' + i} x={px((i + 0.5) * h) - dot} y={y - dot} width={dot * 2} height={dot * 2}
          fill={colours[id]} />)}
      </>}
      {id === 'element' && <>
        {Array.from({ length: intervals + 1 }, (_, i) => <circle key={i} cx={px(i * h)} cy={y} r={dot}
          fill={i === 0 || i === intervals ? ink.surface : colours[id]} stroke={colours[id]} strokeWidth="1.5" />)}
        <path d={`M${px(0.5 - h)} ${y}L${px(0.5)} ${y - 22}L${px(0.5 + h)} ${y}`} fill={colours[id]} fillOpacity="0.16"
          stroke={colours[id]} strokeWidth="1.8" strokeDasharray="10 3" />
      </>}
    </g>)}
    <Tag x={(left + right) / 2} y={230} size={13} fill={ink.muted}>{'h = ' + h.toFixed(4) + ' m · open circles: wall value 0'}</Tag>
  </Schematic>;
}

export default function DiscretizationLab() {
  const [intervals, setIntervals] = useState(4);
  const profiles = useMemo(() => Object.entries(methods).map(([id, label]) =>
    ({ id, label, ...diffusionProfile(id, intervals) })), [intervals]);
  return <CfdLab>
    <DualStage>
      <PlotStage formula="ν d²u/dy² + f = 0 · u(0) = u(1) = 0" status={intervals + ' INTERVALS'}>
        <GridBench intervals={intervals} />
      </PlotStage>
      <PlotStage formula="u_exact = sin(π y)" status="THREE PROFILES">
        <Chart label="Exact sine velocity and three discrete profiles" xLabel="Across gap (m)" yLabel="Velocity (m/s)"
          xDomain={[0, 1]} yDomain={[0, 1.15]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 0.5, 1]}>
          {(x, y) => <>
            <PlotLine name="Exact sine" points={reference} x={x} y={y} width={3.4} />
            {profiles.map(({ id, label, points }) => <PlotLine key={id} name={label} points={points} x={x} y={y} tone={tones[id]} />)}
            {profiles.map(({ id, points }) => points.slice(1, -1).map(([px, py], index) => intervals <= 8 &&
              <circle key={id + index} cx={x(px)} cy={y(py)} r="3.2" fill={colours[id]} stroke={ink.plot} strokeWidth="1" />))}
          </>}
        </Chart>
        <SeriesKey entries={[['Exact manufactured profile', 'reference'], ...profiles.map(({ label, id }) => [label, tones[id]])]} />
      </PlotStage>
    </DualStage>
    <Controls>
      <LabSelect name="Intervals or cells" value={intervals} onChange={value => setIntervals(Number(value))}
        choices={grids.map(value => [value, value + ' across the gap'])} />
    </Controls>
    <Metrics items={profiles.flatMap(({ id, label, rmsError, maxPointError }) => [
      [label + ' RMS profile error', rmsError.toFixed(6) + ' m/s'],
      [label + (id === 'volume' ? ' largest error at a cell centre' : ' largest error at a node'), maxPointError.toFixed(7) + ' m/s'],
    ])} />
    <Takeaway>Doubling the number of intervals halves the spacing. Here each RMS profile error falls to about a quarter of its previous value. The largest error at a stored point can fall faster. The finite element nodes are nearly exact here, but the straight lines between them cut below the curve.</Takeaway>
    <p className="lab-caption">The reference uses a 1 m gap, stationary walls, kinematic viscosity 0.01 m²/s and a sine velocity with 1 m/s amplitude. The applied acceleration makes that exact solution possible. The three 1D discretisations solve only the steady diffusion balance. Root mean square (RMS) profile error measures the typical size of the speed difference across the gap.</p>
    <ExactValues label="Profile samples after linear reconstruction" columns={['Position (m)', 'Exact speed (m/s)', ...profiles.map(({ label }) => label + ' (m/s)')]}
      rows={[0, 0.125, 0.25, 0.5, 0.75, 1].map(position => [position.toFixed(3), exactVelocity(position).toFixed(6),
        ...profiles.map(({ velocity }) => velocity(position).toFixed(6))])} />
  </CfdLab>;
}
