import React, { useMemo, useState } from 'react';
import { c, ControlGroup, Drawing, FigurePlot, Lab, Legend, Metrics, Playback, PlotStage, Select, Slider, StagePair, usePlayhead } from '../../../components/lab/LabParts.jsx';
import { Block, Key, Line, Mark, show } from '../../../components/lab/ModelParts.jsx';
import { Slot, tone } from '../figures/parts.jsx';
import { branchSlots, cacheTrace, multiplyMisses } from './models.js';

export function CacheLab() {
  const [traversal, setTraversal] = useState('row');
  const [lines, setLines] = useState(4);
  const [mapping, setMapping] = useState('lru');
  const trace = cacheTrace(traversal, lines, mapping);
  const clock = usePlayhead({ duration: 64, rate: 7, step: 1, initial: 10 });
  const step = Math.floor(clock.time + 1e-9);
  const current = trace[step - 1];
  const visited = new Map(trace.slice(0, step).map(access => [access.address, access.hit]));
  const slots = current?.slots ?? Array(lines).fill(null);
  const restart = set => value => { set(value); clock.reset(); };
  return <Lab caption="Every box is one number in an 8 × 8 array stored row by row. Four neighbours travel together as one line. A miss fetches the whole line, so the next three are free, provided the line is still in the cache when they are needed.">
    <StagePair>
      <PlotStage formula="Array being read" status={current ? `row ${Math.floor(current.address / 8)}, column ${current.address % 8}: ${current.hit ? 'hit' : 'miss'}` : 'nothing read yet'} tone={current && !current.hit ? 'warning' : 'primary'}><Drawing height={258} maxWidth={440} label={`${step} of 64 numbers read, with ${current?.hits ?? 0} hits.`}>{width => { const w = Math.min(28, (width - 24) / 8); const x0 = (width - 8 * w) / 2; return <>{Array.from({ length: 64 }, (_, address) => { const [x, y] = [x0 + (address % 8) * w, 12 + Math.floor(address / 8) * 28]; const known = visited.has(address); const hit = visited.get(address); return <g key={address}><rect x={x} y={y} width={w - 2} height="26" fill={!known ? c.plot : hit ? tone.made : tone.fault} fillOpacity={known ? 0.35 : 1} stroke={known ? hit ? tone.made : tone.fault : tone.frame} strokeWidth="1.2" />{known && !hit && <path d={`M${x + w / 2 - 5} ${y + 9}l8 8m0 -8l-8 8`} stroke={tone.fault} strokeWidth="1.8" />}{address === current?.address && <rect x={x - 1} y={y - 1} width={w} height="28" fill="none" stroke={c.ink} strokeWidth="3" />}</g>; })}<Line d={`M${x0 + 4 * w - 1} 8V238`} color={tone.store} width={2.4} dash="5 3" /><Mark x={width / 2} y={253}>dashed: edge between two lines</Mark></>; }}</Drawing></PlotStage>
      <PlotStage formula={`Cache with ${lines} ${lines === 1 ? 'line' : 'lines'}`} status={current?.evicted != null ? `line ${current.evicted} pushed out` : 'nothing pushed out'}><Drawing height={258} maxWidth={440} label={`Lines held: ${slots.map(line => line ?? 'empty').join(', ')}.`}>{width => <>{slots.map((line, k) => { const now = line !== null && line === current?.line; return <g key={k}><Slot x={14} y={12 + k * 30} w={width - 28} h={26} color={now ? current.hit ? tone.made : tone.fault : tone.store} dash={line === null ? '4 3' : undefined} fill={line === null ? 0 : now ? 0.4 : 0.14}>{line === null ? 'empty' : `line ${line}: row ${Math.floor(line / 2)}, col ${line % 2 ? '4–7' : '0–3'}`}</Slot></g>; })}</>}</Drawing></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Next access" readout={`${step} of 64 read`} />
    <Key><Legend items={[['hit', tone.made, 'square'], ['miss, crossed', tone.fault, 'cross'], ['line held', tone.store, 'square']]} /></Key>
    <ControlGroup title="Loop and cache"><Select name="Traversal" value={traversal} onChange={restart(setTraversal)} options={[['row', 'Row-major'], ['column', 'Column-major'], ['tile', 'Tiled 4 × 4']]} /><Slider name="Cache capacity (lines)" value={lines} min={1} max={8} onChange={restart(setLines)} /><Select name="Cache mapping" value={mapping} onChange={restart(setMapping)} options={[['lru', 'Any slot, oldest out'], ['direct', 'One fixed slot per line']]} /><button className="button" type="button" onClick={() => clock.seek(64)}>Jump to end</button></ControlGroup>
    <Metrics items={[['Hits', `${current?.hits ?? 0}`], ['Misses', `${current?.misses ?? 0}`], ['Hit rate', step ? show(100 * current.hits / step, 1, '%') : 'none yet']]} />
  </Lab>;
}

const tiles = [1, 2, 4, 8, 16, 32];
const side = 32;
export function MultiplyLab() {
  const [tileIndex, setTile] = useState(3);
  const [cacheIndex, setCache] = useState(2);
  const capacity = [16, 32, 64][cacheIndex];
  const runs = useMemo(() => tiles.map(tile => multiplyMisses(side, tile, capacity)), [capacity]);
  const now = runs[tileIndex];
  const tile = tiles[tileIndex];
  const best = runs.reduce((a, b, k) => b.bytes < runs[a].bytes ? k : a, 0);
  const kilobytes = bytes => show(bytes / 1000, 0, 'kB');
  const matrices = ['A', 'B', 'C'];
  return <Lab caption="Multiplying two matrices always takes the same arithmetic. What changes is how often the same numbers are fetched again. A tile is a small block that is finished before moving on. If three tiles fit in the cache together, their numbers are used many times for one fetch. A slightly larger tile can still win, because not every number has to stay at the same time.">
    <StagePair>
      <PlotStage formula="Tiles in use together" status={`${tile} × ${tile} numbers each`}><Drawing height={236} maxWidth={440} label={`Three ${tile} by ${tile} tiles hold ${3 * tile * tile} numbers. The cache holds ${capacity * 4}.`}>{width => { const w = Math.min(84, (width - 60) / 3); const total = Math.max(3 * tile * tile, capacity * 4); const bar = value => value * (width - 40) / total; return <>{matrices.map((name, k) => { const x = 16 + k * (w + 14); return <g key={name}><Mark x={x + w / 2} y={22}>{k === 2 ? 'C, result' : name}</Mark><rect x={x} y="32" width={w} height={w} fill={c.plot} stroke={tone.frame} strokeWidth="1.8" /><rect x={x} y="32" width={w * tile / side} height={w * tile / side} fill={k === 2 ? tone.made : tone.read} fillOpacity=".5" stroke={k === 2 ? tone.made : tone.read} strokeWidth="1.8" /></g>; })}<Mark x={16} y={146} anchor="start">{`three tiles: ${3 * tile * tile} numbers`}</Mark><Block x={16} y={154} w={bar(3 * tile * tile)} h={16} color={3 * tile * tile > capacity * 4 ? tone.fault : tone.read} /><Mark x={16} y={194} anchor="start">{`cache: room for ${capacity * 4}`}</Mark><Block x={16} y={202} w={bar(capacity * 4)} h={16} color={tone.store} /></>; }}</Drawing></PlotStage>
      <PlotStage formula="Work for each byte fetched" status={`${show(now.intensity, 2)} operations`}><Drawing height={236} maxWidth={440} label={runs.map((run, k) => `tile ${tiles[k]}: ${show(run.intensity, 2)}`).join(', ')}>{width => <FigurePlot x={48} y={34} w={width - 64} h={146} xDomain={[-0.6, 5.6]} yDomain={[0, 0.9]} xTicks={tiles.map((value, k) => [k, `${value}`])} yTicks={[0, 0.4, 0.8]} xLabel="Tile side" yLabel="Operations per byte">{(px, py) => <>{runs.map((run, k) => <Block key={k} x={px(k - 0.35)} y={py(run.intensity)} w={px(0.7) - px(0)} h={py(0) - py(run.intensity)} color={k === tileIndex ? tone.made : tone.frame} opacity={k === tileIndex ? 0.5 : 0.18} />)}</>}</FigurePlot>}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Blocking"><Slider name="Tile side" min={0} max={5} value={tileIndex} onChange={setTile} format={index => index === 5 ? '32, no tiling' : `${tiles[index]}`} /><Slider name="Cache size" min={0} max={2} value={cacheIndex} onChange={setCache} format={index => `${[16, 32, 64][index]} lines, ${[64, 128, 256][index]} numbers`} /></ControlGroup>
    <Metrics items={[['Arithmetic', `${now.flops.toLocaleString('en-GB')} operations`], ['Fetched from memory', kilobytes(now.bytes)], ['Best tile here', `${tiles[best]}, with ${kilobytes(runs[best].bytes)}`]]} />
  </Lab>;
}

export function BranchLab() {
  const [onB, setOnB] = useState(4);
  const [slotsB, setSlotsB] = useState(4);
  const lanes = 8;
  const slotsA = 4;
  const { onA, slots, useful, share } = branchSlots(lanes, onB, slotsA, slotsB);
  const phases = [...(onA ? [['A', slotsA, lane => lane < onA]] : []), ...(onB ? [['B', slotsB, lane => lane >= onA]] : [])];
  return <Lab caption="All eight lanes must carry out the same instruction at the same moment. When some lanes need path A and others need path B, the group runs both, one after the other. Lanes that do not need a path wait while it runs.">
    <PlotStage formula="Eight lanes, instruction by instruction" status={`${show(100 * share, 0, '%')} of the slots do useful work`} tone={share < 0.75 ? 'warning' : 'primary'}><Drawing height={284} maxWidth={620} label={`${onA} lanes take path A and ${onB} take path B. The group needs ${slots} instructions.`}>{width => { const w = (width - 74) / 12; let start = 0; return <>{Array.from({ length: lanes }, (_, lane) => <Mark key={lane} x={58} y={53 + lane * 25} anchor="end">{`lane ${lane}`}</Mark>)}{phases.map(([name, length, active]) => { const from = start; start += length; return <g key={name}><Mark x={66 + (from + length / 2) * w} y={24}>{`path ${name}`}</Mark>{Array.from({ length: lanes }, (_, lane) => Array.from({ length }, (_, k) => <rect key={lane + '-' + k} x={66 + (from + k) * w} y={36 + lane * 25} width={w - 2} height="22" rx="2" fill={active(lane) ? tone.made : c.plot} fillOpacity={active(lane) ? 0.45 : 1} stroke={active(lane) ? tone.made : tone.wait} strokeWidth="1.5" strokeDasharray={active(lane) ? undefined : '3 3'} />))}</g>; })}<Mark x={66 + 6 * w} y={262} color={c.muted}>Instructions, one after another</Mark></>; }}</Drawing></PlotStage>
    <Key><Legend items={[['useful', tone.made, 'square'], ['waiting, dashed', tone.wait, 'dashed']]} /></Key>
    <ControlGroup title="The branch"><Slider name="Lanes that take path B" min={0} max={8} value={onB} onChange={setOnB} /><Slider name="Length of path B" min={1} max={8} value={slotsB} onChange={setSlotsB} format={value => `${value} ${value === 1 ? 'instruction' : 'instructions'}`} /></ControlGroup>
    <Metrics items={[['Instructions issued', `${slots}`], ['Useful lane slots', `${useful} of ${slots * lanes}`], ['Useful share', show(100 * share, 0, '%')]]} />
  </Lab>;
}
