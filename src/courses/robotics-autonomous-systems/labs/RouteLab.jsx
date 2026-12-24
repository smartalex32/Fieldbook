import React, { useState } from 'react';
import {
  blockedCells, cellMetres, cubicRun, findGridRoute, minimumRunTime, routeState, straightRuns, surveyAccelerationLimit, surveyGrid, surveySpeedLimit,
} from './route.js';
import {
  Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, GridView, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverTop, samples,
  Segmented, Select, Slider, StagePair, tone, usePlayhead,
} from './LabParts.jsx';

const gateOptions = [['open', 'Open'], ['closed', 'Closed']];
const algorithms = [['astar', 'A*'], ['dijkstra', 'Dijkstra']];

function Grid({ grid, route, blocked, rover, label }) {
  return <Drawing height={width => Math.min(30, Math.floor((width - 4) / grid.width)) * grid.height + 4} maxWidth={440} label={label}>
    {width => {
      const size = Math.min(30, Math.floor((width - 4) / grid.width));
      const x = (width - size * grid.width) / 2;
      return <>
        <GridView grid={grid} x={x} y={2} size={size} route={route} blocked={blocked} />
        {rover && <RoverTop x={x + (rover.cell[0] + 0.5) * size} y={2 + (rover.cell[1] + 0.5) * size} heading={rover.heading} scale={size / 36} />}
      </>;
    }}
  </Drawing>;
}

/** The direct gate drawn to scale with the real round body in it. */
function GateCloseUp({ radius, allowance }) {
  const spare = 0.25 - radius - allowance;
  return <Drawing height={244} maxWidth={440} label={`Gate 0.50 m wide. ${inUnit('m')(Math.abs(spare))} ${spare > 0 ? 'to spare' : 'overlap'} on each side.`}>
    {width => {
      const s = Math.min(230, (width - 16) / 1.1);
      const x = width / 2;
      const color = spare > 0 ? tone.body : tone.fault;
      return <>
        {[-1, 1].map(side => <rect key={side} x={side < 0 ? 8 : x + 0.25 * s} y="78" width={x - 8 - 0.25 * s} height="84" fill={tone.world} fillOpacity=".45" stroke={tone.world} strokeWidth="1.8" />)}
        {allowance > 0 && <circle cx={x} cy="120" r={(radius + allowance) * s} fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="2" strokeDasharray="5 4" />}
        <circle cx={x} cy="120" r={radius * s} fill={color} fillOpacity=".25" stroke={color} strokeWidth="2.4" />
        <circle cx={x} cy="120" r="3.5" fill={color} />
        <Arrow x1={x - 0.25 * s} y1={18} x2={x + 0.25 * s} y2={18} color={c.ink} width={1.6} doubleEnded />
        <Label x={x + 0.25 * s + 8} y={23} anchor="start" size={13} mono>0.50 m</Label>
        <Label x={x} y={232} size={13} tone={spare > 0 ? tone.body : tone.fault}>{Math.abs(spare) < 0.005 ? 'just touching both sides' : `${inUnit('m')(Math.abs(spare))} ${spare > 0 ? 'to spare' : 'too wide'} each side`}</Label>
      </>;
    }}
  </Drawing>;
}

function Clearance() {
  const [margin, setMargin] = useState(0);
  const [radius, setRadius] = useState(0.2);
  const [allowance, setAllowance] = useState(0);
  const grid = surveyGrid(false);
  const blocked = blockedCells(grid, margin);
  const route = findGridRoute(grid, blocked, 'astar');
  const spare = 0.25 - radius - allowance;
  return <Lab caption="The grid treats the rover as a point that moves from one cell centre to the next. Its margin grows only in whole 0.50 m cells. The close-up measures the same gate with the real body, so the two views can disagree.">
    <StagePair>
      <PlotStage formula="what the grid says" status={route.path.length ? 'route found' : 'no route'} tone={route.path.length ? 'success' : 'danger'}>
        <Grid grid={grid} route={{ ...route, expanded: [] }} blocked={blocked} label={`Survey grid with a ${margin}-cell margin: ${route.status}.`} />
      </PlotStage>
      <PlotStage formula="the gate to scale" status={spare > 0.005 ? 'fits' : 'does not fit'} tone={spare > 0.005 ? 'success' : 'danger'}><GateCloseUp radius={radius} allowance={allowance} /></PlotStage>
    </StagePair>
    <Legend items={[['Barrier', tone.world, 'band'], ['Margin', tone.limit, 'band'], ['Route', tone.wanted]]} />
    <ControlGroup title="Grid and body">
      <Slider name="Grid margin" value={margin} min={0} max={2} onChange={setMargin} format={value => `${value} ${value === 1 ? 'cell' : 'cells'}`} />
      <Slider name="Rover radius" value={radius} min={0.1} max={0.3} step={0.01} onChange={setRadius} format={inUnit('m')} />
      <Slider name="Extra allowance" value={allowance} min={0} max={0.1} step={0.01} onChange={setAllowance} format={inUnit('m')} />
    </ControlGroup>
    <Metrics items={[['Grid route', route.path.length ? `${route.path.length - 1} moves` : 'none'], ['Room on each side', inUnit('m')(spare)]]} />
  </Lab>;
}

function Search() {
  const [algorithm, setAlgorithm] = useState('astar');
  const [gate, setGate] = useState('open');
  const grid = surveyGrid(gate === 'closed');
  const route = findGridRoute(grid, blockedCells(grid, 0), algorithm);
  const clock = usePlayhead({ duration: route.expanded.length, rate: 12, step: 1, initial: 1 });
  const shown = Math.floor(clock.time + 1e-6);
  const done = shown >= route.expanded.length;
  return <Lab caption="Green cells have been examined, in order. The route appears when the goal is taken from the waiting list. Compare how many cells each method examines and how long the route is.">
    <PlotStage formula={algorithm === 'astar' ? 'A*: spent + at least left' : 'Dijkstra: spent so far'} status={done ? 'goal reached' : 'searching'} tone={done ? 'success' : 'primary'}>
      <Grid grid={grid} route={{ path: done ? route.path : [], expanded: route.expanded.slice(0, shown) }}
        label={`${shown} of ${route.expanded.length} cells examined. ${done ? `Route of ${route.path.length - 1} moves.` : ''}`} />
    </PlotStage>
    <Playback clock={clock} stepLabel="Next cell" readout={`Cell ${shown} of ${route.expanded.length}`} />
    <Legend items={[['Barrier', tone.world, 'band'], ['Examined', tone.sensed, 'band'], ['Route', tone.wanted]]} />
    <Segmented label="Search method" value={algorithm} onChange={setAlgorithm} options={algorithms} />
    <Select name="Direct gate" value={gate} onChange={setGate} options={gateOptions} />
    <Metrics items={[['Cells examined so far', shown], ['Cells examined in all', route.expanded.length], ['Route cost', `${route.path.length - 1} moves`]]} />
  </Lab>;
}

function ProfilePlots({ runs, duration, time }) {
  const total = runs.length * duration;
  const at = key => value => {
    const index = Math.min(runs.length - 1, Math.floor(value / duration));
    return cubicRun(runs[index] * cellMetres, duration, value - index * duration)[key];
  };
  const longest = Math.max(...runs) * cellMetres;
  const speedTop = Math.max(0.8, 1.5 * longest / duration * 1.05);
  const pushTop = Math.max(0.6, 6 * longest / duration ** 2 * 1.05);
  const rows = [['speed', 'Speed (m/s)', [0, speedTop], [surveySpeedLimit], tone.body], ['acceleration', 'Acceleration (m/s²)', [-pushTop, pushTop], [surveyAccelerationLimit, -surveyAccelerationLimit], tone.shoulder]];
  return <Drawing height={330} maxWidth={440} label="Speed and acceleration over the route, with dashed limits.">
    {width => rows.map(([key, name, domain, limits, color], row) => <FigurePlot key={key} x={52} y={32 + row * 138} w={width - 72} h={92} xDomain={[0, total]} yDomain={domain}
      xTicks={row ? [0, total / 2, total].map(value => [value, String(Number(value.toFixed(1)))]) : []} yTicks={row ? (pushTop > 1.5 ? [[-pushTop, String(-pushTop.toFixed(1)).replace('-', '−')], 0, [pushTop, pushTop.toFixed(1)]] : [-0.5, 0, 0.5]) : speedTop > 3 ? [0, 1, 2, 3] : [0, 0.6]} yLabel={name} xLabel={row ? 'Time (s)' : undefined}>
      {(px, py) => <>
        {limits.map(limit => <line key={limit} x1={px(0)} x2={px(total)} y1={py(limit)} y2={py(limit)} stroke={tone.limit} strokeWidth="2" strokeDasharray="6 4" />)}
        <Curve points={samples(at(key), 0, total, 40 * runs.length)} px={px} py={py} tone={color} />
        <line x1={px(time)} x2={px(time)} y1={py(domain[0])} y2={py(domain[1])} stroke={c.ink} strokeWidth="1.4" />
        <circle cx={px(time)} cy={py(at(key)(time))} r="5.5" fill={color} stroke={c.plot} strokeWidth="2" />
      </>}
    </FigurePlot>)}
  </Drawing>;
}

function Timing() {
  const [gate, setGate] = useState('open');
  const [duration, setDuration] = useState(6);
  const grid = surveyGrid(gate === 'closed');
  const { path } = findGridRoute(grid, blockedCells(grid, 0), 'astar');
  const runs = straightRuns(path);
  const total = runs.length * duration;
  const clock = usePlayhead({ duration: 1, rate: 1 / 8, step: 0.05, initial: 0.5 / runs.length });
  const time = clock.time * total;
  const rover = routeState(path, duration, time);
  const longest = Math.max(...runs) * cellMetres;
  const required = minimumRunTime(longest, surveySpeedLimit, surveyAccelerationLimit);
  const ok = duration + 1e-10 >= required;
  return <Lab caption="Every straight run starts and ends at rest and gets the same time. The longest run is therefore the hardest. Give it more time until both curves stay inside the dashed limits.">
    <StagePair>
      <PlotStage formula="the path" status={inUnit('m')((path.length - 1) * cellMetres)}><Grid grid={grid} route={{ path, expanded: [] }} rover={rover} label={`Route in ${runs.length} straight runs, rover on run ${rover.run + 1}.`} /></PlotStage>
      <PlotStage formula="the timing" status={ok ? 'within limits' : 'too fast'} tone={ok ? 'success' : 'danger'}><ProfilePlots runs={runs} duration={duration} time={time} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(time)} of ${inUnit('s', 1)(total)}`} />
    <Legend items={[['Route', tone.wanted], ['Rover speed', tone.body], ['Acceleration', tone.shoulder], ['Limit', tone.limit, 'dashed']]} />
    <ControlGroup title="Route and time">
      <Select name="Direct gate" value={gate} onChange={setGate} options={gateOptions} />
      <Slider name="Time per straight run" value={duration} min={2} max={16} step={0.5} onChange={setDuration} format={inUnit('s', 1)} />
    </ControlGroup>
    <Metrics items={[
      ['Route distance', inUnit('m')((path.length - 1) * cellMetres)], ['Longest straight run', inUnit('m')(longest)],
      ['Translation limits', ok ? 'Within limits' : 'Limits exceeded'],
      ['Peak speed / limit', `${inUnit('m/s')(1.5 * longest / duration)} / ${inUnit('m/s')(surveySpeedLimit)}`],
      ['Peak acceleration / limit', `${inUnit('m/s²')(6 * longest / duration ** 2)} / ${inUnit('m/s²')(surveyAccelerationLimit)}`],
      ['Least time per run', inUnit('s')(required)],
    ]} />
  </Lab>;
}

const views = { clearance: Clearance, search: Search, timing: Timing };
export default function RouteLab({ view = 'search' }) {
  const View = views[view];
  return <View />;
}
