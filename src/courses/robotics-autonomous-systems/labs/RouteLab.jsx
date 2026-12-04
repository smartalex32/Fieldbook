import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import {
  blockedCells, cellMetres, cubicRun, findGridRoute, gridCellKey, minimumRunTime, straightRuns,
  surveyAccelerationLimit, surveyGrid, surveySpeedLimit,
} from './route.js';

const metric = (value, unit) => `${value.toFixed(2)} ${unit}`;

function RouteGrid({ grid, route, blocked }) {
  const size = 22;
  const obstacles = new Set(grid.obstacles.map(gridCellKey));
  const expanded = new Set(route.expanded.map(gridCellKey));
  const centre = value => size * (value + 0.5);
  const cells = Array.from({ length: grid.height * grid.width }, (_, index) => [
    index % grid.width, Math.floor(index / grid.width),
  ]);
  return <figure className="lab-figure extra-plot">
    <svg viewBox={`-1 -1 ${grid.width * size + 2} ${grid.height * size + 2}`} role="img"
      aria-label={`Survey grid, ${route.status}, ${route.expanded.length} cells expanded. S is start, G is goal. Solid cells are obstacles.`}>
      {cells.map(([x, y]) => {
        const id = gridCellKey([x, y]);
        const wall = obstacles.has(id);
        const buffer = blocked.has(id) && !wall;
        const visited = expanded.has(id);
        return <g key={id}>
          <rect x={x * size} y={y * size} width={size} height={size}
            fill={wall ? color.muted : buffer ? color.amber : visited ? color.teal : 'var(--plot)'}
            fillOpacity={wall || (!buffer && !visited) ? 1 : 0.18} stroke="var(--line)" strokeWidth="0.7" />
          {buffer && <path d={`M${x * size + 4} ${(y + 1) * size - 4}l14 -14`} stroke={color.amber} strokeWidth="1" />}
          {visited && <circle cx={centre(x)} cy={centre(y)} r="1.8" fill={color.teal} />}
        </g>;
      })}
      {route.path.length > 1 && <polyline points={route.path.map(([x, y]) => `${centre(x)},${centre(y)}`).join(' ')}
        fill="none" stroke={color.lime} strokeWidth="3.5" strokeLinejoin="round" />}
      {[['S', grid.start], ['G', grid.goal]].map(([label, [x, y]]) => <g key={label}>
        <circle cx={centre(x)} cy={centre(y)} r="8.5" fill="var(--plot)" stroke={color.lime} strokeWidth="1.5" />
        <text x={centre(x)} y={centre(y) + 3.5} textAnchor="middle" fill="var(--text)" fontWeight="700">{label}</text>
      </g>)}
    </svg>
  </figure>;
}

function SpeedPlot({ distance, duration }) {
  const peak = cubicRun(distance, duration, duration / 2).speed;
  const max = Math.max(1, Math.ceil(peak));
  return <Axes responsive label="Speed versus time on the longest straight run, with a dashed speed limit"
    xLabel="Time since run start (s)" yLabel="Speed (m/s)" xTicks={[0, duration / 2, duration]}
    yTicks={[0, 0.5, 1, ...(max > 1 ? [max] : [])]} xDomain={[0, duration]} yDomain={[0, max]}>
    {(x, y) => <>
      <line x1={x(0)} x2={x(duration)} y1={y(surveySpeedLimit)} y2={y(surveySpeedLimit)}
        stroke={color.amber} strokeWidth="2" strokeDasharray="5 4" />
      <polyline points={Array.from({ length: 41 }, (_, index) => {
        const time = index * duration / 40;
        return `${x(time)},${y(cubicRun(distance, duration, time).speed)}`;
      }).join(' ')} fill="none" stroke={color.lime} strokeWidth="2.5" />
    </>}
  </Axes>;
}

export default function RouteLab() {
  const [closed, setClosed] = useState(false);
  const [algorithm, setAlgorithm] = useState('astar');
  const [margin, setMargin] = useState(0);
  const [duration, setDuration] = useState(6);
  const grid = surveyGrid(closed);
  const blocked = blockedCells(grid, margin);
  const route = findGridRoute(grid, blocked, algorithm);
  const runs = straightRuns(route.path);
  const distance = route.path.length ? (route.path.length - 1) * cellMetres : 0;
  const longest = Math.max(0, ...runs) * cellMetres;
  const requiredTime = minimumRunTime(longest, surveySpeedLimit, surveyAccelerationLimit);

  return <>
    <div className="extra-controls">
      <label className="lab-control extra-control">
        <span>Search algorithm</span>
        <select value={algorithm} onChange={event => setAlgorithm(event.target.value)}>
          <option value="astar">A*</option>
          <option value="dijkstra">Dijkstra</option>
        </select>
      </label>
      <label className="lab-control extra-control">
        <span>Direct gate</span>
        <select value={closed ? 'closed' : 'open'} onChange={event => setClosed(event.target.value === 'closed')}>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </label>
      <Slider name="Footprint margin (cells)" value={margin} min={0} max={2} onChange={setMargin} />
      <Slider name="Time per straight run (s)" value={duration} min={2} max={16} step={0.5} onChange={setDuration} format={value => metric(value, 's')} />
    </div>
    <RouteGrid grid={grid} route={route} blocked={blocked} />
    <Legend items={[[ 'Barrier', color.muted ], [ 'Margin (slash)', color.amber ], [ 'Expanded cell (dot)', color.teal ], [ 'Route', color.lime ]]} />
    <Metrics items={[
      [ 'Search result', route.status ], [ 'Expanded cells', route.expanded.length ],
      [ 'Route distance', route.path.length ? metric(distance, 'm') : '—' ],
    ]} />
    {route.path.length > 0 && <p className="lab-caption">
      Route cells (column, row), with columns increasing right and rows increasing down.{' '}
      {route.path.map(([column, row]) => `(${column}, ${row})`).join(' → ')}
    </p>}
    {runs.length > 0 && <>
      <SpeedPlot distance={longest} duration={duration} />
      <Metrics items={[
        [ 'Longest straight run', metric(longest, 'm') ],
        [ 'Translation limits', duration + 1e-10 >= requiredTime ? 'Within limits' : 'Limits exceeded' ],
        [ 'Peak speed / limit', `${metric(cubicRun(longest, duration, duration / 2).speed, 'm/s')} / ${metric(surveySpeedLimit, 'm/s')}` ],
        [ 'Peak acceleration / limit', `${metric(cubicRun(longest, duration, 0).acceleration, 'm/s²')} / ${metric(surveyAccelerationLimit, 'm/s²')}` ],
        [ 'Minimum per run', metric(requiredTime, 's') ],
        [ 'Total translation time', metric(runs.length * duration, 's') ],
      ]} />
    </>}
    <p className="lab-caption">Each move is {cellMetres} m. The grid adds a Manhattan margin to the walls and map exterior. Each straight run starts and ends at rest. Turn-in-place, slip, dynamic obstacles and braking delays are outside this model.</p>
  </>;
}
