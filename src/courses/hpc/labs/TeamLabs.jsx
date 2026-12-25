import React, { useState } from 'react';
import { c, ChipToggle, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Segmented, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Arrow, Block, Curve, Dots, Guide, inUnit, Key, Line, Mark, show } from '../../../components/lab/ModelParts.jsx';
import { teamTone, tone } from '../figures/parts.jsx';
import { haloBudget, haloRun, offloadTime, rowWork, scheduleRows } from './models.js';

export function ScheduleLab() {
  const [threads, setThreads] = useState(4);
  const [kind, setKind] = useState('static');
  const [chunk, setChunk] = useState(2);
  const [dispatch, setDispatch] = useState(1);
  const plan = scheduleRows(threads, kind, chunk, dispatch);
  const horizon = 95;
  const dynamic = kind === 'dynamic';
  return <Lab caption="Each row of a sparse matrix costs one unit of time for every stored value. Four rows are much longer than the rest. A static split gives them to whoever owns that part. A dynamic split lets each free thread take the next chunk, but every hand-over costs a little.">
    <PlotStage formula="Work in each row" status={`${plan.total} units in all`}><Drawing height={134} maxWidth={620} label={`Stored values in 16 rows: ${rowWork.join(', ')}.`}>{width => { const w = (width - 48) / 16; return <>{rowWork.map((value, row) => { const part = plan.chunks.find(({ rows }) => rows.includes(row)); return <g key={row}><Block x={34 + row * w} y={100 - value * 4} w={w - 2} h={value * 4} color={teamTone[part.thread]} />{w > 17 || row % 3 === 0 ? <Mark x={34 + row * w + w / 2 - 1} y={118} color={c.muted} mono>{row}</Mark> : null}</g>; })}<Mark x={26} y={24} anchor="end" color={c.muted} mono>20</Mark><Mark x={26} y={104} anchor="end" color={c.muted} mono>0</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="What each thread does" status={`done at ${show(plan.finish, 0)}`} tone={plan.speedup / threads < 0.6 ? 'warning' : 'primary'}><Drawing height={62 + threads * 26} maxWidth={620} label={`The last of ${threads} threads finishes after ${show(plan.finish, 0)} units.`}>{width => { const x = time => 34 + time * (width - 50) / horizon; const base = 14 + threads * 26; return <>{plan.ready.map((ready, thread) => <g key={thread}><Mark x={26} y={27 + thread * 26} anchor="end" mono>{thread}</Mark>{ready < plan.finish && <rect x={x(ready)} y={10 + thread * 26} width={x(plan.finish) - x(ready)} height="22" fill="none" stroke={tone.wait} strokeWidth="1.5" strokeDasharray="4 3" />}</g>)}{plan.chunks.map(({ thread, from, cost, work, rows }) => <g key={rows[0]}>{cost > 0 && <rect x={x(from)} y={10 + thread * 26} width={x(cost) - x(0)} height="22" fill={tone.wait} fillOpacity=".7" />}<Block x={x(from + cost)} y={10 + thread * 26} w={x(work) - x(0) - 1} h={22} color={teamTone[thread]} rx={0} /></g>)}<Guide d={`M${x(plan.finish)} 4V${base}`} color={c.ink} width={2} /><Line d={`M${x(0)} ${base}H${x(horizon)}`} width={1.5} />{[0, 20, 40, 60, 80].map(time => <Mark key={time} x={x(time)} y={base + 19} color={c.muted} mono>{time}</Mark>)}<Mark x={x(40)} y={base + 40} color={c.muted}>Time units. Left: thread number.</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['work, one colour per thread', teamTone[0], 'square'], ['handing out a chunk', tone.wait, 'square'], ['idle, dashed', tone.wait, 'dashed']]} /></Key>
    <ControlGroup title="Team and schedule"><Slider name="Threads" min={2} max={8} value={threads} onChange={setThreads} /><Segmented label="Schedule" value={kind} onChange={setKind} options={[['static', 'Static'], ['dynamic', 'Dynamic']]} />{dynamic && <><Slider name="Rows in a chunk" min={1} max={8} value={chunk} onChange={setChunk} /><Slider name="Cost of handing out a chunk" min={0} max={4} value={dispatch} onChange={setDispatch} format={inUnit('units')} /></>}</ControlGroup>
    <Metrics items={[['Finished after', inUnit('units')(plan.finish)], ['Speed-up', `${show(plan.speedup, 2)} on ${threads} ${threads === 1 ? 'thread' : 'threads'}`], ['Idle time, all threads together', inUnit('units')(plan.idle)]]} />
  </Lab>;
}

export function ExchangeLab() {
  const [exchange, setExchange] = useState(true);
  const rows = haloRun(24, exchange);
  const clock = usePlayhead({ duration: 24, rate: 4, step: 1, initial: 8 });
  const step = Math.floor(clock.time + 1e-9);
  const { split, whole, error } = rows[step];
  return <Lab caption="Four ranks share 32 cells, and each one updates only its own eight. At the edge of its part, a rank needs one value from its neighbour. With an exchange before every step, the result is the same as one computer would give. Without it, each rank goes on using the first values it was given.">
    <PlotStage formula={`After ${step} steps`} status={error < 1e-9 ? 'same as one computer' : `differs by ${show(error, 2)} in all`} tone={error < 1e-9 ? 'primary' : 'danger'}><Drawing height={282} maxWidth={620} label={`The absolute differences from the single-computer result add up to ${show(error, 2)}.`}>{width => { const w = (width - 52) / 32; const x = cell => 38 + cell * w; const y = value => 190 - value * 18; return <>
      {[0, 1, 2, 3].map(rank => <g key={rank}><rect x={x(rank * 8)} y="30" width={8 * w} height="160" fill={teamTone[rank]} fillOpacity=".07" /><Mark x={x(rank * 8 + 4)} y={22} color={teamTone[rank]}>{width > 380 ? `rank ${rank}` : `r${rank}`}</Mark><Line d={`M${x(rank * 8)} 30V190`} color={tone.wait} width={1.6} dash="4 3" /></g>)}
      {split.map((value, cell) => <Block key={cell} x={x(cell) + 0.8} y={y(value)} w={w - 1.6} h={190 - y(value)} color={teamTone[Math.floor(cell / 8)]} rx={0} width={1.2} />)}<path d={'M' + whole.map((value, cell) => `${x(cell + 0.5).toFixed(1)} ${y(value).toFixed(1)}`).join('L')} fill="none" stroke={tone.truth} strokeWidth="2.6" /><Line d={`M${x(0)} 190H${x(32)}`} width={1.6} />{[0, 4, 8].map(value => <Mark key={value} x={30} y={y(value) + 5} anchor="end" color={c.muted} mono>{value}</Mark>)}
      {[1, 2, 3].map(cut => exchange ? <g key={cut}><Arrow x1={x(cut * 8) - 12} y1={208} x2={x(cut * 8) + 12} y2={208} color={tone.wait} /><Arrow x1={x(cut * 8) + 12} y1={218} x2={x(cut * 8) - 12} y2={218} color={tone.wait} /></g> : <path key={cut} d={`M${x(cut * 8) - 5} 208l10 10m0 -10l-10 10`} stroke={tone.fault} strokeWidth="2.6" />)}<Mark x={width / 2} y={242}>{exchange ? 'Edge values cross every cut' : 'No values cross the cuts'}</Mark><Mark x={width / 2} y={264} color={c.muted}>Cell, 0 to 31. The last one meets the first.</Mark></>; }}</Drawing></PlotStage>
    <Playback clock={clock} stepLabel="One step" readout={`step ${step}`} />
    <Key><Legend items={[['four ranks, bars', teamTone[0], 'square'], ['one computer, line', tone.truth]]} /></Key>
    <ControlGroup title="Messages"><ChipToggle label="Exchange edge values before every step" checked={exchange} onChange={setExchange} /></ControlGroup>
    <Metrics items={[['Sum of all cells, four ranks', show(split.reduce((a, b) => a + b, 0), 2)], ['Sum of all cells, one computer', show(whole.reduce((a, b) => a + b, 0), 2)], ['Sum of absolute differences', show(error, 2)]]} />
  </Lab>;
}

const number = value => value.toLocaleString('en-GB');
export function HaloLab() {
  const [side, setSide] = useState('1024');
  const [ranks, setRanks] = useState('16');
  const [layout, setLayout] = useState('slab');
  const [width, setWidth] = useState(1);
  const [boundary, setBoundary] = useState('fixed');
  const periodic = boundary === 'periodic';
  const budget = kind => haloBudget(Number(side), Number(ranks), kind, width, periodic);
  const pair = [['Slabs', budget('slab')], ['Blocks', budget('block')]];
  const now = pair[layout === 'slab' ? 0 : 1][1];
  const largest = Math.max(...pair.map(([, { bytes }]) => bytes));
  const size = bytes => bytes < 1e6 ? show(bytes / 1000, 1, 'kB') : show(bytes / 1e6, 2, 'MB');
  return <Lab caption="Every dashed line is a cut between two ranks. Edge values cross each cut in both directions at every step. Blocks have shorter cuts than slabs, so fewer values travel. They also have more neighbours, so there can be more separate messages.">
    <StagePair>
      <PlotStage formula={`${now.columns} × ${now.rows} ranks`} status={`${Number(side) / now.columns} × ${Number(side) / now.rows} cells each`}><Drawing height={250} maxWidth={440} label={`${now.columns} by ${now.rows} grid of ranks with ${now.xCuts} vertical and ${now.yCuts} horizontal cuts.`}>{w => { const s = Math.min(218, w - 24); const x0 = (w - s) / 2; return <><rect x={x0} y="16" width={s} height={s} fill={tone.read} fillOpacity=".12" stroke={tone.frame} strokeWidth="2" />{Array.from({ length: now.columns - 1 }, (_, k) => <Line key={'c' + k} d={`M${x0 + s * (k + 1) / now.columns} 16v${s}`} color={tone.wait} width={now.columns > 32 ? 1.2 : 1 + 0.6 * width} dash="4 2" />)}{Array.from({ length: now.rows - 1 }, (_, k) => <Line key={'r' + k} d={`M${x0} ${16 + s * (k + 1) / now.rows}h${s}`} color={tone.wait} width={1 + 0.6 * width} dash="4 2" />)}{periodic && <Line d={`M${x0} 16v${s}M${x0 + s} 16v${s}${now.rows > 1 ? `M${x0} 16h${s}M${x0} ${16 + s}h${s}` : ''}`} color={tone.fault} width={4} />}</>; }}</Drawing></PlotStage>
      <PlotStage formula="Data sent in each step" status={size(now.bytes)}><Drawing height={250} maxWidth={440} label={pair.map(([name, { bytes, messages }]) => `${name}: ${size(bytes)} in ${messages} messages`).join('. ')}>{w => <>{pair.map(([name, { bytes, messages }], k) => { const chosen = (layout === 'slab') === (k === 0); return <g key={name}><Mark x={14} y={36 + k * 104} anchor="start">{`${name}: ${size(bytes)}`}</Mark><Block x={14} y={46 + k * 104} w={(w - 28) * bytes / largest} h={26} color={chosen ? tone.wait : tone.frame} opacity={chosen ? 0.45 : 0.15} /><Mark x={14} y={92 + k * 104} anchor="start">{`in ${number(messages)} messages`}</Mark></g>; })}<Mark x={14} y={236} anchor="start" color={c.muted}>Bars start at zero</Mark></>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['cut between ranks, dashed', tone.wait, 'dashed'], ...(periodic ? [['outer edge that wraps round', tone.fault]] : [])]} /></Key>
    <ControlGroup title="Grid and ranks"><Select name="Grid side (cells)" value={side} onChange={setSide} options={['256', '512', '1024', '2048'].map(value => [value, number(Number(value))])} /><Select name="MPI ranks" value={ranks} onChange={setRanks} options={['4', '16', '64'].map(value => [value, value])} /><Select name="Decomposition" value={layout} onChange={setLayout} options={[['slab', 'Slabs'], ['block', 'Square blocks']]} /><Select name="Exterior boundary" value={boundary} onChange={setBoundary} options={[['fixed', 'Fixed'], ['periodic', 'Periodic']]} /><Slider name="Halo width (cells)" value={width} min={1} max={4} onChange={setWidth} /></ControlGroup>
    <Metrics items={[['Values sent per exchange', number(now.elements)], ['Payload sent', `${number(now.bytes)} B`], ['Directed messages', number(now.messages)], ['Cell updates per sent value', show(now.updatesPerValue, 2)]]} />
  </Lab>;
}

const fields = [1, 4, 12, 24, 48, 96];
export function OffloadLab() {
  const [fieldIndex, setField] = useState(3);
  const [passes, setPasses] = useState(10);
  const [resident, setResident] = useState(false);
  const megabytes = fields[fieldIndex];
  const { copy, launch, kernel, gpu, cpu } = offloadTime(megabytes, passes, resident);
  const horizon = Math.max(cpu, offloadTime(megabytes, passes, false).gpu);
  const digits = horizon < 20 ? 2 : 1;
  const ms = value => show(value, digits, 'ms');
  const faster = cpu > gpu;
  return <Lab caption="The accelerator does each pass much faster, but the field has to reach it first. If it is copied over and back for every pass, copying takes nearly all the time. If it stays on the device, two copies are shared by all the passes.">
    <PlotStage formula="Total time" status={faster ? `GPU ${show(cpu / gpu, 1)} times faster` : `CPU ${show(gpu / cpu, 1)} times faster`} tone={faster ? 'primary' : 'warning'}><Drawing height={196} maxWidth={620} label={`CPU ${ms(cpu)}. GPU ${ms(gpu)}, of which copying is ${ms(copy)}.`}>{width => { const w = value => value * (width - 28) / horizon; return <>
      <Mark x={14} y={24} anchor="start">{`CPU: ${ms(cpu)}`}</Mark><Block x={14} y={34} w={w(cpu)} h={28} color={tone.read} /><Mark x={14} y={96} anchor="start">{`GPU: ${ms(gpu)}`}</Mark><Block x={14} y={106} w={w(copy)} h={28} color={tone.wait} dash="5 3" rx={0} /><Block x={14 + w(copy)} y={106} w={w(launch)} h={28} color={tone.fault} rx={0} opacity={0.7} /><Block x={14 + w(copy + launch)} y={106} w={w(kernel)} h={28} color={tone.made} rx={0} /><Line d={`M14 148H${width - 14}`} width={1.5} />{[0, 0.5, 1].map(part => <Mark key={part} x={14 + part * (width - 28)} y={168} anchor={part === 0 ? 'start' : part === 1 ? 'end' : 'middle'} color={c.muted} mono>{show(part * horizon, horizon < 20 ? 1 : 0)}</Mark>)}<Mark x={width / 2} y={188} color={c.muted}>Time (ms). The axis can change.</Mark></>; }}</Drawing></PlotStage>
    <PlotStage formula="Time against the number of passes" status={`${megabytes} MB field`}><Drawing height={236} maxWidth={620} label={`At ${passes} passes the CPU takes ${ms(cpu)} and the GPU ${ms(gpu)}.`}>{width => { const top = megabytes * 0.1 * 50 * 1.04; const at = count => offloadTime(megabytes, count, resident); const range = Array.from({ length: 50 }, (_, k) => k + 1); return <FigurePlot x={52} y={34} w={width - 68} h={148} xDomain={[0, 51]} yDomain={[0, top]} xTicks={[1, 10, 20, 30, 40, 50]} yTicks={[0, 0.5, 1].map(part => [part * top / 1.04, show(part * top / 1.04, top < 20 ? 1 : 0)])} xLabel="Passes over the field" yLabel="Total time (ms)">{(px, py) => <><Curve points={range.map(count => [count, at(count).cpu])} px={px} py={py} tone={tone.read} /><Curve points={range.filter(count => at(count).gpu <= top).map(count => [count, at(count).gpu])} px={px} py={py} tone={tone.made} dash="7 4" />{[[cpu, tone.read], [gpu, tone.made]].map(([value, color]) => value <= top && <Dots key={color} points={[[px(passes), py(value)]]} color={color} r={5} />)}<Guide d={`M${px(passes)} ${py(top)}V${py(0)}`} color={c.ink} /></>}</FigurePlot>; }}</Drawing></PlotStage>
    <Key><Legend items={[['CPU', tone.read], ['GPU, dashed line', tone.made, 'dashed'], ['copying', tone.wait, 'square'], ['launching', tone.fault, 'square']]} /></Key>
    <ControlGroup title="Workload"><Slider name="Field size" min={0} max={5} value={fieldIndex} onChange={setField} format={index => `${fields[index]} MB`} /><Slider name="Passes" min={1} max={50} value={passes} onChange={setPasses} /><ChipToggle label="Keep the field on the device" checked={resident} onChange={setResident} /></ControlGroup>
    <Metrics items={[['Copying', ms(copy)], ['Launching', ms(launch)], ['Calculating on the GPU', ms(kernel)], ['CPU total', ms(cpu)]]} />
  </Lab>;
}
