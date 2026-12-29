import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Block, Curve, Dots, Guide, inUnit, Key, Mark, samples, show, signed } from '../../../components/lab/ModelParts.jsx';
import { dash, tone } from '../figures/parts.jsx';
import { conditionCheck, costRoutes, dyeRun, keepFrequencies, routeRuns, signal } from './study-models.js';

export function FrequencyLab() {
  const [kept, setKept] = useState(3);
  const [fine, setFine] = useState(true);
  const count = fine ? 32 : 16;
  const limit = Math.min(kept, count / 2);
  const { xs, values, parts, rebuild, error } = keepFrequencies(count, limit);
  return <Lab caption="The layer keeps the first few frequencies of a repeating input and drops the rest. Detail in the dropped frequencies is lost. On the coarse grid, the fast ripple has already been mistaken for a slower one before the layer starts.">
    <PlotStage formula="Input and what is left of it" status={`off by ${show(error, 3)}`} tone={error > 0.1 ? 'warning' : 'primary'}><Drawing height={250} maxWidth={620} label={`With frequencies 0 to ${limit} kept from ${count} samples, the rebuilt signal has a root mean square error of ${show(error, 3)}.`}>{width => <FigurePlot x={48} y={34} w={width - 64} h={160} xDomain={[0, 1]} yDomain={[-1.6, 1.6]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[-1, 0, 1]} xLabel="Position along the loop" yLabel="Value">{(px, py) => <><Curve points={samples(signal, 0, 1, 160)} px={px} py={py} tone={tone.exact} width={2.6} /><Curve points={samples(rebuild, 0, 1, 160)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={2.8} /><Dots points={xs.map((x, k) => [px(x), py(values[k])])} color={tone.reading} r={3.4} /></>}</FigurePlot>}</Drawing></PlotStage>
    <PlotStage formula="Size of each frequency" status={`0 to ${limit} kept`}><Drawing height={214} maxWidth={620} label={parts.filter(({ size }) => size > 0.01).map(part => `frequency ${parts.indexOf(part)} has size ${show(part.size, 2)}`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={124} xDomain={[-0.6, 16.6]} yDomain={[0, 1.15]} xTicks={[0, 4, 8, 12, 16]} yTicks={[0, 0.5, 1]} xLabel="Frequency (cycles per loop)" yLabel="Size">{(px, py) => <>{parts.map(({ size }, k) => size > 0.01 && <Block key={k} x={px(k - 0.36)} y={py(size)} w={px(0.72) - px(0)} h={py(0) - py(size)} color={k <= limit ? tone.learned : c.muted} open={k > limit} dash={k > limit ? '4 3' : undefined} />)}<Guide d={`M${px(limit + 0.5)} ${py(1.15)}V${py(0)}`} color={tone.fault} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['input', tone.exact], ['grid sample', tone.reading, 'dot'], ['rebuilt', tone.learned, 'dotted'], ['kept', tone.learned, 'square'], ['dropped, dashed', c.muted, 'square'], ['cut-off', tone.fault, 'dashed']]} /></Key>
    <ControlGroup title="Layer"><Slider name="Highest frequency kept" min={0} max={12} value={kept} onChange={setKept} /></ControlGroup>
    <ControlGroup title="Grid"><ChipToggle label="32 samples instead of 16" checked={fine} onChange={setFine} /></ControlGroup>
    <Metrics items={[['Frequencies kept', limit === kept ? `0 to ${limit}` : `0 to ${limit}, all that 16 samples can hold`], ['Highest frequency this grid can hold', String(count / 2)], ['Root mean square error', show(error, 3)]]} />
  </Lab>;
}

const totalOf = row => row.reduce((a, b) => a + b, 0);

export function TransferLab() {
  const [share, setShare] = useState(0.5);
  const [loss, setLoss] = useState(0);
  const clock = usePlayhead({ duration: 6, rate: 1, step: 1, initial: 1 });
  const step = Math.floor(clock.time + 1e-9);
  const rows = dyeRun(share, loss / 100, 6);
  const now = rows[step];
  const total = totalOf(now);
  const negative = rows.slice(0, step + 1).some(row => row.some(mass => mass < -1e-9));
  const [low, high] = share > 1 ? [-16, 19] : [0, 8];
  return <Lab caption="One number for each face is taken from the cell on its left and given to the cell on its right. The dye can move, but its total cannot change. If the two sides use different numbers, dye disappears. A matching total does not promise sensible cells: a share above 1 takes out more than a cell holds. The axis is wider then, to show the negative cells.">
    <PlotStage formula="Dye in each cell" status={negative ? 'a cell went negative' : `total ${show(total, 2, 'g')}`} tone={negative || total < 7.995 ? 'danger' : 'primary'}><Drawing height={258} maxWidth={620} label={`After step ${step}: ${now.map(mass => show(mass, 2)).join(', ')} grams.`}>{width => <FigurePlot x={48} y={34} w={width - 64} h={168} xDomain={[0.4, 8.6]} yDomain={[low, high]} xTicks={[1, 2, 3, 4, 5, 6, 7, 8]} yTicks={share > 1 ? [-10, 0, 10] : [0, 2, 4, 6, 8]} xLabel="Cell" yLabel="Dye (g)">{(px, py) => <>{now.map((mass, k) => <Block key={k} x={px(k + 0.62)} y={py(Math.max(0, mass))} w={px(0.76) - px(0)} h={Math.abs(py(mass) - py(0))} color={mass < 0 ? tone.fault : tone.learned} />)}<Guide d={`M${px(0.4)} ${py(0)}H${px(8.6)}`} color={c.axis} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="1 step" readout={`step ${step}`} />
    <ControlGroup title="Learned rule"><Slider name="Share of a cell moved on" min={0} max={1.2} step={0.1} value={share} onChange={setShare} format={value => show(value, 1)} /><Slider name="Missing on the receiving side" min={0} max={40} step={5} value={loss} onChange={setLoss} format={value => show(value, 0, '%')} /></ControlGroup>
    <Metrics items={[['Total at the start', '8.00 g'], ['Total now', show(total, 2, 'g')], ['Change', signed(total - 8, 2, 'g')], ['Smallest cell', show(Math.min(...now), 2, 'g')]]} />
  </Lab>;
}

const gate = 0.03;

export function ConditionLab() {
  const [shifted, setShifted] = useState(2);
  const { runs, pooled, familiar, changed } = conditionCheck(shifted);
  return <Lab caption="Each dot is one whole start sent through the fitted map. One error for all starts can stay below the gate while every start with the third shape fails it. Report each kind of start separately, and state how many there were.">
    <PlotStage formula="Error of the fitted map on each start" status={`all together ${show(pooled, 3, 'K')}`} tone={pooled > gate ? 'danger' : 'primary'}><Drawing height={270} maxWidth={620} label={`${20 - shifted} familiar starts have error ${familiar === null ? 'none' : show(familiar, 4)}, ${shifted} changed starts have error ${changed === null ? 'none' : show(changed, 4)} kelvins.`}>{width => <FigurePlot x={56} y={34} w={width - 72} h={180} xDomain={[0, 21]} yDomain={[0, 0.07]} xTicks={[1, 5, 10, 15, 20]} yTicks={[[0, '0'], [0.03, '0.03'], [0.06, '0.06']]} xLabel="Start" yLabel="Error (K)">{(px, py) => <><Guide d={`M${px(0)} ${py(gate)}H${px(21)}`} color={tone.fault} dash="10 3 3 3" width={2.2} /><Guide d={`M${px(0)} ${py(pooled)}H${px(21)}`} color={tone.learned} dash="4 3" width={2.6} />{runs.map((run, k) => run.shifted ? <Block key={k} x={px(k + 1) - 5} y={py(run.error) - 5} w={10} h={10} color={tone.fault} opacity={0.8} rx={0} /> : <circle key={k} cx={px(k + 1)} cy={py(run.error)} r="5" fill={tone.learned} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['familiar start', tone.learned, 'dot'], ...(shifted ? [['third shape added', tone.fault, 'square']] : []), ['all together', tone.learned, 'dotted'], ['gate, 0.03 K', tone.fault, 'dashed']]} /></Key>
    <ControlGroup title="Test set of 20 starts"><Slider name="Starts with the third shape" min={0} max={20} value={shifted} onChange={setShifted} /></ControlGroup>
    <Metrics items={[['All together', `${show(pooled, 4, 'K')}, ${pooled <= gate ? 'passes' : 'fails'}`], [`Familiar, ${20 - shifted} starts`, familiar === null ? 'none tested' : `${show(familiar, 4, 'K')}, ${familiar <= gate ? 'passes' : 'fails'}`], [`Third shape, ${shifted} starts`, changed === null ? 'none tested' : `${show(changed, 4, 'K')}, ${changed <= gate ? 'passes' : 'fails'}`]]} />
  </Lab>;
}

const words = value => value.toLocaleString('en-GB');

export function CostLab() {
  const [setup, setSetup] = useState(200);
  const [solver, setSolver] = useState(5);
  const [fitted, setFitted] = useState(1);
  const [count, setCount] = useState(100);
  const route = costRoutes(setup, solver, fitted);
  const [a, b] = [route.solver(count), route.fitted(count)];
  const top = [500, 1000, 2000, 3000].find(limit => limit >= Math.max(a, b)) ?? 3000;
  const line = cost => { const [first, last] = [cost(0), cost(200)]; return last <= top ? [[0, first], [200, last]] : [[0, first], [200 * (top - first) / (last - first), top]]; };
  return <Lab caption="The fitted route starts high because its data and training must be paid for first. After that, its line rises more slowly. It only wins if enough fields are needed for the lines to cross. The time axis changes its range so that both totals fit.">
    <PlotStage formula="Total time against number of fields" status={a === b ? 'equal here' : a < b ? 'solver is cheaper here' : 'fitted map is cheaper here'}><Drawing height={270} maxWidth={620} label={`For ${count} fields the solver needs ${words(a)} ms and the fitted route ${words(b)} ms.`}>{width => <FigurePlot x={60} y={34} w={width - 78} h={180} xDomain={[0, 200]} yDomain={[0, top]} xTicks={[0, 50, 100, 150, 200]} yTicks={[0, top / 2, top].map(value => [value, words(value)])} xLabel="Fields" yLabel="Total time (ms)">{(px, py) => <><Curve points={line(route.solver)} px={px} py={py} tone={tone.solver} dash={dash.solver} /><Curve points={line(route.fitted)} px={px} py={py} tone={tone.learned} dash={dash.learned} width={3} /><Guide d={`M${px(count)} ${py(0)}V${py(top)}`} /><Dots points={[[px(count), py(a)]]} color={tone.solver} r={5} /><Dots points={[[px(count), py(b)]]} color={tone.learned} r={5} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['solver', tone.solver, 'dashed'], ['fitted map', tone.learned, 'dotted'], ['chosen workload', c.muted, 'dashed']]} /></Key>
    <ControlGroup title="Paid once"><Slider name="Data and training" min={50} max={800} step={50} value={setup} onChange={setSetup} format={inUnit('ms')} /></ControlGroup>
    <ControlGroup title="Paid for every field"><Slider name="Solver" min={1} max={10} value={solver} onChange={setSolver} format={inUnit('ms')} /><Slider name="Fitted map" min={1} max={10} value={fitted} onChange={setFitted} format={inUnit('ms')} /></ControlGroup>
    <ControlGroup title="Workload"><Slider name="Fields needed" min={10} max={200} step={10} value={count} onChange={setCount} /></ControlGroup>
    <Metrics items={[['Solver', words(a) + ' ms'], ['Fitted route, with its setup', words(b) + ' ms'], ['Lines cross at', route.meet === null ? 'never: the fitted map is no faster' : `${words(Math.ceil(route.meet - 1e-9))} fields`]]} />
  </Lab>;
}

export function RouteLab() {
  const [limit, setLimit] = useState(0.3);
  const { runs, accepted, failing, needless, cost } = routeRuns(limit);
  return <Lab caption="Every start is checked before the fitted map may answer. Set the limit too high and wrong fields are accepted. Set it too low and the slower solver does work that the map could have done well. The limit has to be chosen on test starts for which the true answer is known.">
    <StagePair>
      <PlotStage formula="Error of the route taken" status={failing ? `${failing} accepted above the gate` : 'every answer within the gate'} tone={failing ? 'danger' : 'primary'}><Drawing height={262} maxWidth={440} label={`${accepted} starts used the fitted map and ${50 - accepted} the solver. ${failing} accepted answers miss the gate.`}>{width => <FigurePlot x={54} y={34} w={width - 70} h={172} xDomain={[-0.03, 1.03]} yDomain={[-0.003, 0.08]} xTicks={[0, 0.5, 1]} yTicks={[[0, '0'], [0.03, '0.03'], [0.06, '0.06']]} xLabel="Third shape in the start (K)" yLabel="Error (K)">{(px, py) => <><rect x={px(-0.03)} y={py(0.08)} width={px(Math.min(1.03, limit + 0.01)) - px(-0.03)} height={py(-0.003) - py(0.08)} fill={tone.learned} fillOpacity=".1" /><Guide d={`M${px(-0.03)} ${py(gate)}H${px(1.03)}`} color={tone.fault} dash="10 3 3 3" width={2.2} />{runs.map((run, k) => run.quick ? <circle key={k} cx={px(run.third)} cy={py(run.error)} r="3.6" fill={run.error > gate ? tone.fault : tone.learned} /> : <rect key={k} x={px(run.third) - 3} y={py(run.error) - 3} width="6" height="6" fill={c.plot} stroke={tone.solver} strokeWidth="1.8" />)}</>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Cost of 50 fields" status={`${cost} units`}><Drawing height={262} maxWidth={440} label={`The chosen routes cost ${cost} units. The solver alone costs 250.`}>{width => { const scale = (width - 40) / 260; const quick = accepted; const slow = cost - accepted; return <><Mark x={16} y={48} anchor="start">chosen routes</Mark><Block x={16} y={60} w={quick * scale} h={34} color={tone.learned} dash="4 3" rx={0} /><Block x={16 + quick * scale} y={60} w={slow * scale} h={34} color={tone.solver} rx={0} /><Mark x={16} y={116} anchor="start" color={c.muted}>{`map ${quick} + solver ${slow}`}</Mark><Mark x={16} y={164} anchor="start">solver for every start</Mark><Block x={16} y={176} w={250 * scale} h={34} color={tone.solver} rx={0} /><Mark x={16} y={232} anchor="start" color={c.muted}>250</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['fitted map', tone.learned, 'dot'], ['solver', tone.solver, 'square'], ['accepted but wrong', tone.fault, 'dot'], ['gate, 0.03 K', tone.fault, 'dashed']]} /></Key>
    <ControlGroup title="Rule"><Slider name="Largest third shape the map may take" min={0} max={1} step={0.05} value={limit} onChange={setLimit} format={inUnit('K', 2)} /></ControlGroup>
    <Metrics items={[['Sent to the fitted map', `${accepted} of 50`], ['Accepted but above the gate', String(failing)], ['Sent to the solver without need', String(needless)], ['Cost', `${cost} units, solver alone 250`]]} />
  </Lab>;
}
