import React, { useMemo, useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, PlotStage, Segmented, Select, Slider, StagePair } from '../../../components/lab/LabParts.jsx';
import { Block, Curve, Dots, Guide, Key, Mark, show } from '../../../components/lab/ModelParts.jsx';
import { teamTone, tone } from '../figures/parts.jsx';
import { chunkCost, logPoint, placeJob, rooflinePoint, scalingTime, waveError } from './models.js';

const teams = [1, 4, 16, 64, 256];
export function ScalingLab() {
  const [mode, setMode] = useState('strong');
  const [serialStep, setSerial] = useState(1);
  const [teamIndex, setTeam] = useState(3);
  const serial = serialStep / 100;
  const runs = teams.map(ranks => scalingTime(ranks, mode, serial));
  const now = runs[teamIndex];
  const ranks = teams[teamIndex];
  const strong = mode === 'strong';
  const speedup = runs[0].time / now.time;
  const efficiency = strong ? speedup / ranks : speedup;
  const parts = [['shared work', 'work', tone.made], ['work that cannot be shared', 'fixed', tone.fault], ['edge messages', 'halo', tone.wait], ['global sum', 'reduce', tone.store]];
  return <Lab caption="In a strong test the field stays the same, so more ranks each have less to do. The work that cannot be shared and the messages do not shrink with it. In a weak test the field grows with the ranks. The best result is then a flat line, not a falling one.">
    <StagePair>
      <PlotStage formula={`Where the time goes on ${ranks} ${ranks === 1 ? 'rank' : 'ranks'}`} status={show(now.time, 2, 's')}><Drawing height={238} maxWidth={440} label={parts.map(([name, key]) => `${name} ${show(now[key], 2)} seconds`).join(', ')}>{width => <>{parts.map(([name, key, color], k) => <g key={key}><Mark x={14} y={24 + k * 48} anchor="start">{`${name}: ${show(now[key], 2)} s`}</Mark><Block x={14} y={31 + k * 48} w={(width - 28) * now[key] / now.time} h={20} color={color} /></g>)}<Mark x={14} y={226} anchor="start" color={c.muted}>Full width: the whole run</Mark></>}</Drawing></PlotStage>
      <PlotStage formula="Wall time" status={`${show(100 * efficiency, 0, '%')} efficient`} tone={efficiency < 0.5 ? 'warning' : 'primary'}><Drawing height={238} maxWidth={440} label={runs.map((run, k) => `${teams[k]} ranks: ${show(run.time, 2)} seconds`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={148} xDomain={[-0.3, 8.4]} yDomain={[-2.3, 6.6]} xTicks={teams.map((value, k) => [2 * k, `${value}`])} yTicks={[[-2, '¼'], [0, '1'], [2, '4'], [4, '16'], [6, '64']]} xLabel="Ranks" yLabel="Seconds, 4 times each tick">{(px, py) => <><Curve points={strong ? [[0, 6], [8, -2]] : [[0, 6], [8, 6]]} px={px} py={py} tone={tone.truth} dash="6 4" /><Curve points={runs.map(({ time }, k) => [2 * k, Math.log2(time)])} px={px} py={py} tone={tone.made} width={2.8} /><Dots points={runs.map(({ time }, k) => [px(2 * k), py(Math.log2(time))])} color={tone.made} /><Dots points={[[px(2 * teamIndex), py(Math.log2(now.time))]]} open color={c.ink} r={8} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['this run', tone.made, 'dot'], ['ideal, dashed', tone.truth, 'dashed']]} /></Key>
    <ControlGroup title="Experiment"><Segmented label="What stays the same" value={mode} onChange={setMode} options={[['strong', 'Whole field'], ['weak', 'Cells per rank']]} /><Slider name="Ranks" min={0} max={4} value={teamIndex} onChange={setTeam} format={index => `${teams[index]}`} /><Slider name="Work that cannot be shared" min={0} max={10} value={serialStep} onChange={setSerial} format={value => `${value}%`} /></ControlGroup>
    <Metrics items={[['Speed-up', strong ? `${show(speedup, 1)} times` : 'not used in a weak test'], ['Efficiency', show(100 * efficiency, 0, '%')], ['Largest part of the time', parts.reduce((a, b) => now[b[1]] > now[a[1]] ? b : a)[0]]]} />
  </Lab>;
}

const presets = { sparse: { operations: 80, bytes: 500, milliseconds: 10 }, stencil: { operations: 320, bytes: 400, milliseconds: 10 }, dense: { operations: 10000, bytes: 200, milliseconds: 15 } };
const hardware = { cpu: { compute: 1000, bandwidth: 100 }, gpu: { compute: 8000, bandwidth: 1600 } };
const powers = (from, to) => Array.from({ length: to - from + 1 }, (_, k) => [from + k, from + k < 0 ? show(10 ** (from + k), -(from + k)) : from + k < 4 ? `${10 ** (from + k)}` : `${10 ** (from + k - 3)}k`]);
export function RooflineLab() {
  const [device, setDevice] = useState('cpu');
  const [kernel, setKernel] = useState('sparse');
  const [workload, setWorkload] = useState(presets.sparse);
  const { compute, bandwidth } = hardware[device];
  const { intensity, ridge, ceiling, observed, regime } = rooflinePoint({ compute, bandwidth, ...workload });
  const [pointX, pointY] = logPoint(intensity, observed);
  const [ridgeX, ridgeY] = logPoint(ridge, compute);
  const adjust = quantity => value => { setWorkload({ ...workload, [quantity]: value }); setKernel('custom'); };
  const over = observed > ceiling * 1.0001;
  const precise = value => Number(value.toPrecision(3)) >= 1000 ? Math.round(Number(value.toPrecision(3))).toString() : value.toPrecision(3);
  return <Lab caption="The slope is the fastest that memory can feed the program. The flat part is the fastest that it can calculate. The dot shows what this run achieved. Moving fewer bytes for the same work moves the dot to a place where the roof is higher, until it passes the ridge.">
    <PlotStage formula="Speed against work for each byte" status={over ? 'above the roof: check the inputs' : `${show(100 * observed / ceiling, 0, '%')} of the limit`} tone={over ? 'danger' : 'primary'}><Drawing height={306} maxWidth={620} label={`Roofline on logarithmic axes. ${regime} at ${intensity.toPrecision(3)} operations per byte.`}>{width => <FigurePlot x={56} y={34} w={width - 70} h={214} xDomain={[-2.1, 3.5]} yDomain={[-1.1, 5]} xTicks={powers(-2, 3)} yTicks={powers(-1, 4)} xLabel="Operations for each byte (FLOP/B)" yLabel="Speed (GFLOP/s), 10 times each line">{(px, py) => <>
      <Curve points={[[-2.1, -2.1 + Math.log10(bandwidth)], [ridgeX, ridgeY], [3.5, ridgeY]]} px={px} py={py} tone={tone.truth} width={3.2} /><Guide d={`M${px(ridgeX)} ${py(ridgeY)}V${py(-1.1)}`} color={tone.truth} /><Guide d={`M${px(pointX)} ${py(pointY)}V${py(Math.log10(ceiling))}`} color={over ? tone.fault : c.ink} width={2} dash="2 3" /><Dots points={[[px(pointX), py(pointY)]]} color={over ? tone.fault : tone.made} r={7} /></>}</FigurePlot>}</Drawing></PlotStage>
    <Key><Legend items={[['roof', tone.truth], ['ridge, dashed', tone.truth, 'dashed'], ['this run', over ? tone.fault : tone.made, 'dot']]} /></Key>
    <ControlGroup title="Hardware and kernel"><Select name="Hardware preset" value={device} onChange={setDevice} options={[['cpu', 'Dual-socket CPU'], ['gpu', 'Data-centre GPU']]} /><Select name="Kernel preset" value={kernel} onChange={value => { setKernel(value); if (value !== 'custom') setWorkload(presets[value]); }} options={[['sparse', 'Sparse matrix × vector'], ['stencil', 'Stencil'], ['dense', 'Dense matrix product'], ['custom', 'Custom']]} /><Slider name="Work (MFLOP)" value={workload.operations} min={10} max={20000} step={10} onChange={adjust('operations')} /><Slider name="DRAM traffic (MB)" value={workload.bytes} min={10} max={1000} step={10} onChange={adjust('bytes')} /><Slider name="Elapsed time (ms)" value={workload.milliseconds} min={1} max={100} onChange={adjust('milliseconds')} /></ControlGroup>
    <p aria-live="polite" className="lab-caption"><strong>{regime}.</strong> {over ? 'The observed rate exceeds the selected bound. No real run can do that, so the work, bytes or time must be wrong.' : regime === 'Bandwidth ceiling' ? 'To go faster past the roof, move fewer bytes.' : regime === 'Ridge' ? 'Both limits apply at once.' : 'To go faster past the roof, calculate faster.'}</p>
    <Metrics items={[['Ridge', `${ridge} FLOP/B`], ['Intensity', `${precise(intensity)} FLOP/B`], ['Model bound', `${precise(ceiling)} GFLOP/s`], ['Observed rate input', `${precise(observed)} GFLOP/s`]]} />
  </Lab>;
}

const lengths = [1, 2, 4, 8, 16, 32, 64];
const extents = [4, 8, 16, 32, 64];
const byteText = bytes => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${show(bytes / 1024, 0)} KiB` : `${show(bytes / 1048576, 1)} MiB`;
const plainBytes = value => value.toLocaleString('en-GB') + (value === 1 ? ' byte' : ' bytes');
export function ChunkLab() {
  const [timeIndex, setTime] = useState(0);
  const [spaceIndex, setSpace] = useState(4);
  const [query, setQuery] = useState('point');
  const [timeLength, spatial] = [lengths[timeIndex], extents[spaceIndex]];
  const cost = chunkCost(timeLength, spatial, query);
  const other = chunkCost(timeLength, spatial, query === 'map' ? 'point' : 'map');
  const across = 64 / spatial;
  const along = 64 / timeLength;
  return <Lab caption="The archive holds 64 frames of 64 × 64 temperatures. It can only be read in whole chunks. A map needs every chunk of one moment. A history of one place needs one chunk column through all the frames. A shape that suits one of them makes the other slow.">
    <StagePair>
      <PlotStage formula="One frame, cut into chunks" status={`${spatial} × ${spatial} cells each`}><Drawing height={226} maxWidth={440} label={`Each frame has ${across ** 2} chunks.`}>{width => { const s = Math.min(168, width - 40); const x0 = (width - s) / 2; const size = s / across; const target = Math.floor(across / 2); return <>{query === 'map' ? <rect x={x0} y="14" width={s} height={s} fill={tone.read} fillOpacity=".35" /> : <rect x={x0 + target * size} y={14 + target * size} width={size} height={size} fill={tone.read} fillOpacity=".35" />}<path d={Array.from({ length: across + 1 }, (_, k) => `M${x0 + k * size} 14v${s}M${x0} ${14 + k * size}h${s}`).join('')} fill="none" stroke={tone.frame} strokeWidth="1.3" />{query === 'point' && <Dots points={[[x0 + (target + 0.5) * size, 14 + (target + 0.5) * size]]} color={tone.fault} r={3.5} />}<Mark x={width / 2} y={210}>{query === 'map' ? 'every chunk of this frame' : 'dot: the place you want'}</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula="The 64 frames, cut into chunks" status={`${timeLength} ${timeLength === 1 ? 'frame' : 'frames'} each`}><Drawing height={226} maxWidth={440} label={`${cost.chunks} chunks are read. ${byteText(cost.decoded)} unpacked to return ${byteText(cost.wanted)}.`}>{width => { const w = (width - 28) / along; const share = Math.max(0.004, cost.wanted / cost.decoded); return <>{Array.from({ length: along }, (_, k) => { const used = query === 'point' || k === 0; return <rect key={k} x={14 + k * w} y="30" width={Math.max(1.5, w - (along > 32 ? 1 : 2))} height="30" fill={used ? tone.read : c.plot} fillOpacity={used ? 0.4 : 1} stroke={used ? tone.read : tone.frame} strokeWidth={along > 32 ? 0.8 : 1.5} />; })}<Mark x={14} y={20} anchor="start">time runs this way</Mark><Mark x={14} y={100} anchor="start">{`unpacked: ${byteText(cost.decoded)}`}</Mark><Block x={14} y={108} w={width - 28} h={22} color={tone.wait} /><Mark x={14} y={158} anchor="start">{`wanted: ${byteText(cost.wanted)}`}</Mark><Block x={14} y={166} w={(width - 28) * share} h={22} color={tone.made} /><Mark x={14} y={212} anchor="start" color={c.muted}>Lower bars share one scale</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['chunk that must be read', tone.read, 'square'], ['unpacked', tone.wait, 'square'], ['wanted', tone.made, 'square']]} /></Key>
    <ControlGroup title="Chunk shape and question"><Slider name="Frames in a chunk" min={0} max={6} value={timeIndex} onChange={setTime} format={index => `${lengths[index]}`} /><Slider name="Cells along a chunk side" min={0} max={4} value={spaceIndex} onChange={setSpace} format={index => `${extents[index]}`} /><Segmented label="Read" value={query} onChange={setQuery} options={[['point', 'One place, all times'], ['map', 'One whole map']]} /></ControlGroup>
    <Metrics items={[['Chunks read', `${cost.chunks}`], [query === 'map' ? 'Chunks read for one place' : 'Chunks read for one map', `${other.chunks}`], ['Unpacked for each byte wanted', plainBytes(cost.amplification)], [query === 'map' ? 'The same for one place' : 'The same for one map', plainBytes(other.amplification)], ['Chunks in the archive', cost.stored.toLocaleString('en-GB')]]} />
  </Lab>;
}

export function JobLab() {
  const [nodes, setNodes] = useState(2);
  const [tasks, setTasks] = useState(2);
  const [cpus, setCpus] = useState(4);
  const [threads, setThreads] = useState(4);
  const job = placeJob({ nodes, tasks, cpus, threads });
  const status = !job.fits ? 'node is too small' : job.busiest > 1 ? 'threads share cores' : job.idle ? `${job.idle} cores idle on each node` : 'one thread on each core';
  return <Lab caption="Each node here has eight cores. A task is one MPI rank. The scheduler gives each rank its own cores, and the program decides how many threads to start. Too few threads leave cores idle. Too many have to take turns.">
    <PlotStage formula="One node of the job" status={status} tone={!job.fits || job.busiest > 1 ? 'warning' : 'primary'}><Drawing height={250} maxWidth={620} label={job.fits ? `Threads on the eight cores: ${job.load.join(', ')}.` : `${tasks} tasks with ${cpus} CPUs each need ${tasks * cpus} cores, and the node has 8.`}>{width => { const w = Math.min(64, (width - 24) / 8); const x0 = (width - 8 * w) / 2; return <>{job.load.map((count, core) => { const owned = job.fits && core < tasks * cpus; const owner = Math.floor(core / cpus); return <g key={core}><rect x={x0 + core * w + 2} y="156" width={w - 4} height="34" rx="4" fill={owned ? teamTone[owner % 8] : c.plot} fillOpacity={owned ? 0.25 : 1} stroke={owned ? teamTone[owner % 8] : tone.frame} strokeWidth="2" strokeDasharray={owned ? undefined : '4 3'} /><Mark x={x0 + (core + 0.5) * w} y={178} mono>{core}</Mark>{job.fits && Array.from({ length: Math.min(count, 8) }, (_, k) => <circle key={k} cx={x0 + (core + 0.5) * w} cy={144 - k * 16} r="6.5" fill={k ? tone.fault : tone.made} fillOpacity=".5" stroke={k ? tone.fault : tone.made} strokeWidth="1.8" />)}</g>; })}{!job.fits && <Mark x={width / 2} y={100} color={tone.fault}>{`asks for ${tasks * cpus} cores, has 8`}</Mark>}{job.fits && Array.from({ length: tasks }, (_, task) => cpus * w > 46 && <Mark key={task} x={x0 + (task + 0.5) * cpus * w} y={210} color={teamTone[task]}>{`rank ${task}`}</Mark>)}<Mark x={width / 2} y={236} color={c.muted}>Boxes: cores. Circles: threads.</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['thread', tone.made, 'dot'], ['has to take turns', tone.fault, 'dot']]} /></Key>
    <ControlGroup title="Job script"><Slider name="Nodes" min={1} max={8} value={nodes} onChange={setNodes} /><Slider name="Tasks per node" min={1} max={8} value={tasks} onChange={setTasks} /><Slider name="CPUs per task" min={1} max={8} value={cpus} onChange={setCpus} /><Slider name="OpenMP threads" min={1} max={8} value={threads} onChange={setThreads} /></ControlGroup>
    <Metrics items={[['MPI ranks in the job', `${job.ranks}`], ['Threads in the job', `${job.workers}`], ['Cores requested', `${nodes * tasks * cpus}`], ['Cores on these nodes', `${nodes * 8}`], ['Most threads on one core', job.fits ? `${job.busiest}` : 'job cannot start']]} />
  </Lab>;
}

const grids = [8, 16, 32, 64];
const faults = { none: 'Correct program', upwind: 'One-sided slope', halo: 'One stale neighbour' };
export function RefineLab() {
  const [gridIndex, setGrid] = useState(1);
  const [fault, setFault] = useState('none');
  const runs = useMemo(() => grids.map(count => waveError(count, fault)), [fault]);
  const now = runs[gridIndex];
  const order = gridIndex ? Math.log2(runs[gridIndex - 1].error / now.error) : null;
  const last = Math.log2(runs[2].error / runs[3].error);
  const change = gridIndex ? runs[gridIndex - 1].error / now.error : null;
  const verdict = last > 1.8 ? 'second order, as designed' : last > 0.7 ? 'only first order' : 'error does not shrink';
  return <Lab caption="Every point is a real run of a small solver, compared with the exact travelling wave at 0.25 s. One picture on one grid can look fine. The slope over several grids shows whether the program solves the right equation.">
    <StagePair>
      <PlotStage formula={`The wave on ${grids[gridIndex]} cells`} status={`error ${show(now.error, 4)}`}><Drawing height={246} maxWidth={440} label={`Root mean square error ${show(now.error, 5)} on ${grids[gridIndex]} cells.`}>{width => <FigurePlot x={44} y={34} w={width - 60} h={156} xDomain={[0, 1]} yDomain={[-1.1, 1.1]} xTicks={[[0, '0'], [0.5, '0.5'], [1, '1']]} yTicks={[-1, 0, 1]} xLabel="Position (m)" yLabel="Temperature change (K)">{(px, py) => <><Curve points={Array.from({ length: 81 }, (_, k) => [k / 80, Math.exp(-0.01 * 4 * Math.PI ** 2 * 0.25) * Math.sin(2 * Math.PI * (k / 80 - 0.05))])} px={px} py={py} tone={tone.truth} width={2.8} /><Dots points={now.xs.map((x, k) => [px(x), py(now.field[k])])} color={fault === 'none' ? tone.made : tone.fault} r={gridIndex > 2 ? 2.2 : 3.6} /></>}</FigurePlot>}</Drawing></PlotStage>
      <PlotStage formula="Error on finer and finer grids" status={verdict} tone={last > 1.8 ? 'primary' : 'danger'}><Drawing height={246} maxWidth={440} label={runs.map((run, k) => `${grids[k]} cells: ${show(run.error, 5)}`).join(', ')}>{width => <FigurePlot x={58} y={34} w={width - 74} h={156} xDomain={[-0.3, 3.3]} yDomain={[-3.8, -0.8]} xTicks={grids.map((value, k) => [k, `${value}`])} yTicks={[[-3, '0.001'], [-2, '0.01'], [-1, '0.1']]} xLabel="Cells, doubled each time" yLabel="Error (K), 10 times each line">{(px, py) => <><Curve points={[[0, Math.log10(0.0203)], [3, Math.log10(0.0203 / 64)]]} px={px} py={py} tone={tone.truth} dash="6 4" /><Curve points={runs.map(({ error }, k) => [k, Math.log10(error)])} px={px} py={py} tone={fault === 'none' ? tone.made : tone.fault} /><Dots points={runs.map(({ error }, k) => [px(k), py(Math.log10(error))])} color={fault === 'none' ? tone.made : tone.fault} /><Dots points={[[px(gridIndex), py(Math.log10(now.error))]]} open color={c.ink} r={8} /></>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <Key><Legend items={[['exact wave', tone.truth], ['computed', fault === 'none' ? tone.made : tone.fault, 'dot'], ['four times smaller each time, dashed', tone.truth, 'dashed']]} /></Key>
    <ControlGroup title="Program and grid"><Select name="Version of the program" value={fault} onChange={setFault} options={Object.entries(faults)} /><Slider name="Grid" min={0} max={3} value={gridIndex} onChange={setGrid} format={index => `${grids[index]} cells`} /></ControlGroup>
    <Metrics items={[['Error on this grid', show(now.error, 5, 'K')], ['Compared with half as many cells', order === null ? 'no coarser grid' : change < 1 ? `${show(1 / change, 2)} times larger` : `${show(change, 2)} times smaller`], ['Observed order here', order === null ? 'needs two grids' : show(order, 2)]]} />
  </Lab>;
}
