import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Route, SpaceTime } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { count, DataDisclosure, DataTable, decimal, Select, Stepper, Toggle } from './LabControls.jsx';
import { grid, resolutionModes, runIndependent, runWorkload, stages, stageView, workloads } from './pipeline.js';

const rowsShown = 9;
const stageHeight = 38;
const stageStep = 64;
const tableTop = 5 * stageStep + 26;
const joins = ['IF/ID', 'ID/EX', 'EX/MEM', 'MEM/WB'];
const slotNames = { STALL: 'wait', HOLD: 'hold', FLUSH: 'flush' };
const minus = text => text.replace('-', '−');

function StageColumn({ width, view, arcs, decision }) {
  const left = 62;
  const right = width - 54;
  const top = stage => 6 + stages.indexOf(stage) * stageStep;
  const bar = name => 6 + joins.indexOf(name) * stageStep + stageHeight + 8;
  return <>
    {view.map(({ stage, state, label, index, wrongPath }) => {
      const y = top(stage);
      const empty = ['FILLING', 'BUBBLE', 'DRAINED'].includes(state);
      const waiting = state === 'STALL' || state === 'HOLD';
      const fill = state === 'FLUSH' || (wrongPath && !waiting) ? tone.bad : waiting || state === 'BUBBLE' ? tone.wait : empty ? tone.idle : tone.logic;
      const text = state === 'BUBBLE' ? 'bubble' : state === 'FILLING' ? 'not reached yet' : state === 'DRAINED' ? 'finished' : wrongPath ? label : `${index + 1} ${minus(label)}`;
      return <g key={stage}>
        <Label x={52} y={y + 24} anchor="end" mono size={15}>{stage}</Label>
        <Cell x={left} y={y} w={right - left} h={stageHeight} fill={fill} strong={!empty && !wrongPath} empty={empty} dash={wrongPath || waiting ? '5 3' : undefined} mono={!empty && !wrongPath} label={text} />
        {state === 'FLUSH' && <Cross x={right - 14} y={y + stageHeight / 2} />}
      </g>;
    })}
    {joins.map(name => {
      const sends = arcs.filter(arc => arc.source === name);
      return <g key={name}>
        <Label x={52} y={bar(name) + 9} anchor="end" size={13} mono tone={sends.length ? tone.value : tone.store}>{name}</Label>
        <rect x={left} y={bar(name)} width={right - left} height="9" rx="2" fill={sends.length ? tone.value : tone.store} fillOpacity={sends.length ? 0.6 : 0.25} stroke={sends.length ? tone.value : tone.store} strokeWidth="1.5" />
      </g>;
    })}
    {arcs.map((arc, i) => {
      const from = bar(arc.source) + 4.5;
      const lane = right + (arc.source === 'EX/MEM' ? 14 : 30);
      const to = top(arc.destination) + (arc.source === 'EX/MEM' ? 26 : 12);
      return <g key={i}><Route points={[[right, from], [lane, from], [lane, to], [right + 2, to]]} width={2.8} />
        {arcs.findIndex(({ source }) => source === arc.source) === i && <Label x={lane + 4} y={from + 16} size={13} mono tone={tone.value}>{'x' + arc.reg}</Label>}</g>;
    })}
    {decision && <><Route points={[[right, top(decision) + 19], [width - 8, top(decision) + 19], [width - 8, 25], [right + 2, 25]]} color={tone.logic} width={2.8} dash="6 3" />
      <Label x={width - 14} y={18} anchor="end" size={13} tone={tone.logic}>go</Label></>}
  </>;
}

function PipelineDrawing({ result, cycle, view, arcs, decision, sentence }) {
  const { cells } = grid(result);
  const active = cells.flatMap(({ map }, row) => map.has(cycle) ? [row] : []);
  const visible = Math.min(rowsShown, cells.length);
  const firstRow = Math.max(0, Math.min((active[0] ?? 0) - 2, cells.length - visible));
  return <Drawing height={tableTop + 26 + visible * 28} maxWidth={620} label={`Cycle ${cycle} of ${result.total}. ${view.map(({ stage, label, state }) => `${stage}: ${label ?? state.toLowerCase()}`).join('. ')}. ${sentence}`}>
    {width => {
      const named = width >= 480;
      const x = named ? 170 : 40;
      const cell = Math.max(27, Math.min(38, (width - x - 4) / 9));
      const columns = Math.min(result.total, Math.floor((width - x) / cell));
      const first = Math.max(1, Math.min(cycle - columns + 3, result.total - columns + 1));
      return <>
        <StageColumn {...{ width, view, arcs, decision }} />
        <line x1="0" x2={width} y1={tableTop - 28} y2={tableTop - 28} stroke={c.line} />
        <SpaceTime x={x} y={tableTop + 18} cell={cell} columns={columns} first={first} now={cycle} reveal labelX={2} title={named ? 'cycle' : ''}
          rows={cells.slice(firstRow, firstRow + visible).map(({ label, map, kind, index }) => ({
            label: kind === 'flush' ? (named ? 'wrong path' : '×') : named ? `${index + 1} ${minus(label)}` : String(index + 1),
            cells: Array.from(map, ([column, state]) => [column, slotNames[state] ?? state]),
          }))} />
      </>;
    }}
  </Drawing>;
}

function describe({ result, cycle, view, arcs, decision, resolution }) {
  const stalled = view.find(({ state }) => state === 'STALL');
  const parts = [];
  if (decision) {
    const lost = result.rows.find(row => row.redirect === cycle + 1).wrongPath;
    parts.push(resolution === 'btb' ? `The guess was wrong. ${lost} fetched instructions are thrown away.` : `The branch is decided in ${decision}. ${lost === 1 ? 'One fetched instruction is' : `${lost} fetched instructions are`} thrown away, and fetch moves to the target.`);
  }
  for (const { reg, source, destination } of arcs) parts.push(`x${reg} goes from ${source} straight to ${destination}.`);
  if (stalled) parts.push(`Instruction ${stalled.index + 1} waits in ID for a value that is not ready.`);
  if (!parts.length) {
    const busy = view.filter(({ index, wrongPath }) => index !== undefined && !wrongPath).length;
    parts.push(busy === 5 ? 'Five different instructions are in progress, one in each stage.' : `${busy} instruction${busy === 1 ? ' is' : 's are'} in progress.`);
  }
  return parts.join(' ');
}

/** `view` picks the hazard a lesson is about: 'ideal', 'data' or 'control'. */
export default function PipelineLab({ view: topic = 'ideal', initialWorkload = 'chain', initialCycle = 3 }) {
  const [length, setLength] = useState(5);
  const [workload, setWorkload] = useState(initialWorkload);
  const [forwarding, setForwarding] = useState(true);
  const [resolution, setResolution] = useState('mem');
  const [position, setPosition] = useState(initialCycle);
  const result = useMemo(() => topic === 'ideal' ? runIndependent(length) : runWorkload(topic === 'control' ? 'loop' : workload, { forwarding, resolution }), [topic, length, workload, forwarding, resolution]);
  const cycle = Math.min(position, result.total);
  const view = stageView(result, cycle);
  const arcs = result.arcs.filter(arc => arc.cycle === cycle);
  const branch = result.rows.find(row => row.redirect === cycle + 1);
  const decision = branch && stages[cycle - branch.idEnd + 1];
  const sentence = describe({ result, cycle, view, arcs, decision, resolution });
  const { cells, cycles } = grid(result);
  return <LabInstrument className="arch-lab">
    <PlotStage formula={topic === 'ideal' ? `${length} + 4 = ${result.total} cycles` : `${result.rows.length} + 4 + ${result.bubbles} lost = ${result.total} cycles`} status={`Cycle ${cycle}`}>
      <PipelineDrawing {...{ result, cycle, view, arcs, decision, sentence }} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Stepper name="Inspect cycle" unit="Cycle" value={cycle} max={result.total} onChange={setPosition} />
    <div className="arch-controls">
      {topic === 'ideal' && <Slider name="Number of instructions" min={1} max={8} value={length} onChange={setLength} format={value => value === 1 ? '1 instruction' : count('instructions')(value)} />}
      {topic === 'data' && <><Select label="Program" value={workload} options={{ chain: workloads.chain, loaduse: workloads.loaduse }} onChange={setWorkload} />
        <Toggle label="Use forwarding" checked={forwarding} onChange={setForwarding} /></>}
      {topic === 'control' && <Select label="Where the branch is decided" value={resolution} options={Object.fromEntries(Object.entries(resolutionModes).map(([key, { label }]) => [key, label]))} onChange={setResolution} />}
    </div>
    <Legend items={[['Instruction in a stage', tone.logic], ...(topic === 'data' ? [['Waiting, or a bubble', tone.wait], ['Forwarded value', tone.value]] : []), ...(topic === 'control' ? [['Thrown away', tone.bad], ['Bubble', tone.wait]] : [])]} />
    <Metrics items={[['Total cycles', result.total], ['Added cycles', result.bubbles], ['Effective CPI', decimal(result.cpi)]]} />
    <DataDisclosure summary="See the full table">
      <DataTable label="Every instruction in every cycle" headers={['Instruction', ...Array.from({ length: cycles }, (_, i) => String(i + 1))]}
        rows={cells.map(({ label, map }) => [label, ...Array.from({ length: cycles }, (_, i) => map.get(i + 1) ?? '')])} />
      {result.arcs.length > 0 && <DataTable label="Forwarded operands" headers={['Register', 'Made by', 'Ready', 'Used by', 'Sent']}
        rows={result.arcs.map(({ from, to, producedStage, producedCycle, source, destination, cycle: sent, reg }) => ['x' + reg, result.rows[from].text, `end of ${producedStage} in cycle ${producedCycle}`, result.rows[to].text, `${source} → ${destination} in cycle ${sent}`])} />}
    </DataDisclosure>
  </LabInstrument>;
}
