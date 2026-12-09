import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Datapath, datapathViewBox } from '../Diagrams.jsx';
import { count, DataDisclosure, DataTable, decimal, percent, ScrollRegion, Select, Stepper, Toggle } from './LabControls.jsx';
import { hex, programFor, programs, run, singleCycleClock } from './rv32.js';
import { grid, resolutionModes, runWorkload, workloads } from './pipeline.js';
import { addedBranchCpi, counterNames, patterns, predictors, runPredictor, stateLabel } from './branch.js';
import { programs as schedules, schedule } from './schedule.js';

const yes = value => value ? 'On' : 'Off';
const flag = value => value ? 'Taken' : 'Not taken';
const writeBackLabels = { alu: 'ALU', memory: 'Data memory', link: 'PC + 4' };

export function DatapathLab() {
  const [program, setProgram] = useState('memory');
  const [step, setStep] = useState(1);
  const { trace } = useMemo(() => run(programFor(program)), [program]);
  const entry = trace[step - 1];
  const { signals, decoded } = entry;
  const readsRs1 = ['R', 'I', 'S', 'B'].includes(decoded.format);
  const readsRs2 = ['R', 'S', 'B'].includes(decoded.format);
  const registers = new Map();
  const memory = new Map();
  for (const item of trace.slice(0, step)) {
    if (item.written) registers.set(item.written.register, item.written.value);
    if (item.stored) memory.set(item.stored.address, item.stored.value);
  }
  const control = [
    ['Register write', yes(signals.regWrite)], ['ALU input B', entry.aluResult === null ? 'Unused' : signals.aluSrc],
    ['ALU operation', entry.aluResult === null ? 'Unused' : signals.aluOp], ['Memory read', yes(signals.memRead)], ['Memory write', yes(signals.memWrite)],
    ['Write-back source', writeBackLabels[signals.writeBackSource] ?? 'None'],
    ['Next PC source', entry.nextPcSource === 'target' ? 'Target' : 'PC + 4'],
    ['Branch', yes(signals.branch)], ['Jump', yes(signals.jump)],
  ];
  return <div className="extra-lab arch-lab">
    <Select label="Program" value={program} options={programs} onChange={value => { setProgram(value); setStep(1); }} />
    <Stepper name="Inspect instruction" unit="Step" value={step} max={trace.length} onChange={setStep} />
    <div aria-live="polite"><Metrics items={[
      ['Instruction', entry.text], ['Word', hex(entry.word)], ['PC → next PC', `${entry.pc} → ${entry.nextPc} B`],
      ['Active path', `${entry.delay} ps`], ['Register result', entry.written ? `x${entry.written.register} = ${entry.written.value}` : 'No write'],
    ]} /></div>
    <figure className="lab-figure extra-plot">
      <ScrollRegion label="Scrollable datapath schematic">
        <svg viewBox={datapathViewBox} role="img" aria-label={`${entry.text}. Memory read ${yes(signals.memRead)}, memory write ${yes(signals.memWrite)}, register write ${yes(signals.regWrite)}. Next PC ${entry.nextPc} bytes.`}>
          <Datapath instruction={entry} />
        </svg>
      </ScrollRegion>
      <figcaption>{entry.stored ? `Store ${entry.stored.value} at byte address ${entry.stored.address}. ` :
        signals.memRead ? `Load ${entry.memoryValue} from byte address ${entry.address}. ` : ''}
        {signals.regWrite && decoded.rd === 0 ? 'The register file discards writes to x0. ' : ''}
        The clock allows {singleCycleClock(['add', 'lw', 'sw', 'beq'])} ps for every instruction.
      </figcaption>
    </figure>
    <DataTable label="Current control signals" headers={['Signal', 'Value']} rows={control} />
    <DataDisclosure summary="Inspect operands, registers, memory and instruction trace">
      <DataTable label="Operands and current result" headers={['Item', 'Value']} rows={[
        ['Source register 1', readsRs1 ? `x${decoded.rs1} = ${entry.rs1Value}` : 'Not used'],
        ['Source register 2', readsRs2 ? `x${decoded.rs2} = ${entry.rs2Value}` : 'Not used'],
        ['Immediate', decoded.format === 'R' ? 'Not used' : decoded.imm],
        ['ALU result', entry.aluResult ?? 'Not used'],
        ['Byte address', entry.address ?? 'Not used'],
        ['Sequential PC (B)', entry.sequentialPc],
        ['Target PC (B)', entry.targetPc ?? 'Not used'],
        ['Write-back mux output', entry.writeBackValue ?? 'Not used'],
      ]} />
      <DataTable label="Registers written through this step" headers={['Register', 'Value']} rows={
        [['x0', 0], ...Array.from(registers, ([register, value]) => ['x' + register, value])]
      } />
      <DataTable label="Memory written through this step" headers={['Byte address', 'Word']} rows={
        memory.size ? [...memory] : [['No stores yet', '—']]
      } />
      <DataTable label="Executed instruction trace" headers={['Step', 'PC (B)', 'Instruction', 'Next PC (B)']} rows={
        trace.map((item, i) => [i + 1, item.pc, item.text, item.nextPc])
      } />
    </DataDisclosure>
  </div>;
}

const cellTone = { STALL: 'var(--chart-warning)', FLUSH: 'var(--chart-rose)', HOLD: 'var(--chart-axis)' };
const cellDash = { STALL: '5 3', FLUSH: '2 3', HOLD: '6 3 2 3' };

function PipelineChart({ cells, cycles, runResult, cycle }) {
  const cellWidth = 49;
  const origin = 160;
  const first = Math.max(1, Math.min(cycle - 3, cycles - 7));
  const shown = Array.from({ length: Math.min(cycles, 8) }, (_, i) => first + i);
  const x = column => origin + (column - first) * cellWidth;
  const y = row => 31 + row * 26;
  const height = y(cells.length) + 6;
  const marker = useId();
  const hatch = useId();
  return <ScrollRegion label="Scrollable pipeline timeline">
    <svg role="img" aria-label={`Instruction timeline, cycles ${first} to ${shown.at(-1)} with cycle ${cycle} selected. Dashed stall cells, dotted flush cells and blue arrows from the supplying pipeline register in the transfer cycle.`}
      viewBox={`0 0 ${origin + shown.length * cellWidth + 8} ${height}`}>
      <defs>
        <marker id={marker} markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto">
          <path d="M0 0L6 3L0 6Z" fill="var(--chart-blue)" />
        </marker>
        <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse">
          <path d="M-1 1L1 -1M0 7L7 0M6 8L8 6" stroke="var(--chart-warning)" opacity=".35" />
        </pattern>
      </defs>
      <rect x={x(cycle) - 1} y="5" width={cellWidth} height={height - 9} fill="var(--accent-soft)" stroke="var(--accent)" />
      <g fill="var(--text)" fontSize="13" dominantBaseline="middle">
        <text x="8" y="17">Instruction / cycle</text>
        {shown.map(column => <text key={column} x={x(column) + 23} y="17" textAnchor="middle">{column}</text>)}
        {cells.map(({ label, map }, row) => <g key={row}>
          <text x="8" y={y(row) + 10} fontFamily="var(--mono)">{label}</text>
          {shown.map(column => {
            const stage = map.get(column);
            if (!stage) return null;
            return <g key={column}>
              <rect x={x(column) + 2} y={y(row)} width="43" height="20" rx="3" fill="var(--surface-raised)"
                stroke={cellTone[stage] ?? 'var(--chart-secondary)'} strokeDasharray={cellDash[stage]} />
              {stage === 'STALL' && <rect x={x(column) + 3} y={y(row) + 1} width="41" height="18" rx="2" fill={`url(#${hatch})`} />}
              <text x={x(column) + 23} y={y(row) + 10} textAnchor="middle" fontSize="10.5"
                paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="2">{stage === 'FLUSH' ? '× FLUSH' : stage}</text>
            </g>;
          })}
        </g>)}
      </g>
      {runResult.arcs.map(({ from, to, reg, source, destination, cycle: transfer }, i) => {
        if (!shown.includes(transfer)) return null;
        const sourceRow = cells.findIndex(cell => cell.kind === 'real' && cell.index === from);
        const targetRow = cells.findIndex(cell => cell.kind === 'real' && cell.index === to);
        const x1 = x(transfer) + 40;
        const x2 = x(transfer) + 34;
        const y1 = y(sourceRow) + 20;
        const y2 = y(targetRow);
        return <path key={i} d={`M${x1} ${y1}Q${x1 + 11} ${y2} ${x2} ${y2}`} fill="none"
          stroke="var(--chart-blue)" strokeWidth="1.5" markerEnd={`url(#${marker})`}>
          <title>{`x${reg}: ${source} → ${destination} in cycle ${transfer}`}</title>
        </path>;
      })}
    </svg>
  </ScrollRegion>;
}

export function PipelineHazardLab({ initialWorkload = 'independent' }) {
  const [workload, setWorkload] = useState(initialWorkload);
  const [forwarding, setForwarding] = useState(true);
  const [resolution, setResolution] = useState('mem');
  const [position, setPosition] = useState(1);
  const result = useMemo(() => runWorkload(workload, { forwarding, resolution }), [workload, forwarding, resolution]);
  const { cells, cycles } = grid(result);
  const cycle = Math.min(position, cycles);
  const active = cells.filter(cell => cell.map.has(cycle));
  const change = setter => value => { setter(value); setPosition(1); };
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Program workload" value={workload} options={workloads} onChange={change(setWorkload)} />
      <Select label="Branch resolution" value={resolution} options={Object.fromEntries(Object.entries(resolutionModes).map(([key, mode]) => [key, mode.label]))} onChange={change(setResolution)} />
      <Toggle label="Enable forwarding" checked={forwarding} onChange={change(setForwarding)} />
    </div>
    <Stepper name="Inspect cycle" unit="Cycle" value={cycle} max={cycles} onChange={setPosition} />
    <Metrics items={[
      ['Total cycles', result.total], ['Added cycles', result.bubbles], ['Effective CPI', decimal(result.cpi)],
      ['Speedup at equal stage times', decimal(result.speedup) + '×'],
    ]} />
    <figure className="lab-figure extra-plot">
      <PipelineChart {...{ cells, cycles, cycle }} runResult={result} />
      <figcaption>{`Cycle ${cycle}. ${active.map(({ label, map }) => `${map.get(cycle)} · ${label}`).join('; ')}`}</figcaption>
    </figure>
    <Legend items={[
      ['Stage', color.teal], ['STALL · wait in decode', color.amber], ['HOLD · wait to enter decode', color.muted],
      ['× FLUSH · discard', 'var(--chart-rose)'], ['Arrow · bypass in that cycle', color.blue],
    ]} />
    <p>An arrow from a producer’s MEM cell starts at EX/MEM. An arrow from its WB cell starts at MEM/WB. The table also shows where the value first became available.</p>
    <DataDisclosure summary="Inspect cycle-by-cycle stage table">
      <DataTable label="Selected cycle" headers={['Instruction', 'Stage']} rows={active.map(cell => [cell.label, cell.map.get(cycle)])} />
      <DataTable label="Full pipeline trace" headers={['Instruction', ...Array.from({ length: cycles }, (_, i) => `Cycle ${i + 1}`)]}
        rows={cells.map(({ label, map }) => [label, ...Array.from({ length: cycles }, (_, i) => map.get(i + 1) ?? '—')])} />
      <DataTable label="Forwarded operands" headers={['Producer', 'First available', 'Consumer', 'Transfer', 'Register']}
        rows={result.arcs.length ? result.arcs.map(({ from, to, producedStage, producedCycle, source, destination, cycle: transfer, reg }) => [
          result.rows[from].text, `End of ${producedStage} in cycle ${producedCycle}`, result.rows[to].text,
          `${source} → ${destination} in cycle ${transfer}`, 'x' + reg,
        ]) : [['No forwarded operands', '—', '—', '—', '—']]} />
    </DataDisclosure>
  </div>;
}

export function BranchPredictorLab({ initialPattern = 'nested', initialPredictor = 'onebit' }) {
  const [pattern, setPattern] = useState(initialPattern);
  const [kind, setKind] = useState(initialPredictor);
  const [penalty, setPenalty] = useState(10);
  const [event, setEvent] = useState(1);
  const stream = patterns[pattern].events;
  const { steps } = useMemo(() => runPredictor(kind, stream), [kind, stream]);
  const baseline = useMemo(() => runPredictor('taken', stream).steps, [stream]);
  const current = steps[event - 1];
  const state = stateLabel(kind, current.after);
  const log = steps.slice(0, event);
  const ticks = [1, ...[8, 16, 24].filter(n => n < stream.length - 3), stream.length];
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Branch pattern" value={pattern} options={patterns} onChange={value => { setPattern(value); setEvent(1); }} />
      <Select label="Predictor" value={kind} options={predictors} onChange={setKind} />
      <Slider name="Mispredict flush penalty" value={penalty} min={1} max={18} format={count('cycles')} onChange={setPenalty} />
    </div>
    <Stepper name="Inspect branch event" unit="Event" value={event} max={stream.length} onChange={setEvent} />
    <Metrics items={[
      ['Correct / observed', `${log.filter(item => item.correct).length} / ${event}`], ['Accuracy', percent(current.accuracy)],
      ['Added branch CPI', decimal(addedBranchCpi(current.accuracy, penalty), 3)], ['State after outcome', state],
    ]} />
    {kind === 'twobit' || kind === 'gshare' ? <div className="arch-branches" aria-label="Saturating counter states">
      {counterNames.map((name, value) => <span key={name} data-current={value === current.after}>
        {name}{value === current.after ? ' · current' : ''}
      </span>)}
    </div> : null}
    <p>{`Event ${event}: ${stateLabel(kind, current.before)} → ${state}. Prediction: ${flag(current.predicted)}. Outcome: ${flag(current.taken)}.`}</p>
    <Axes responsive label={`Cumulative accuracy, percent by branch event. Solid selected predictor ${percent(current.accuracy)} at event ${event}; dashed always-taken baseline.`}
      xLabel="Branch event" yLabel="Accuracy (%)" xDomain={[1, stream.length]} yDomain={[0, 100]}
      xTicks={ticks} compactXTicks={ticks.filter(n => n === 1 || n === 16 || n === stream.length)} yTicks={[0, 25, 50, 75, 100]}>
      {(x, y) => <>
        <polyline points={baseline.slice(0, event).map(item => `${x(item.event)},${y(100 * item.accuracy)}`).join(' ')}
          fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
        <polyline points={log.map(item => `${x(item.event)},${y(100 * item.accuracy)}`).join(' ')}
          fill="none" stroke={color.lime} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        <rect x={x(event) - 5} y={y(100 * baseline[event - 1].accuracy) - 5} width="10" height="10" fill="var(--plot)" stroke={color.teal} />
        <circle cx={x(event)} cy={y(100 * current.accuracy)} r="3.5" fill={color.lime} />
      </>}
    </Axes>
    <Legend items={[[predictors[kind] + ' · solid and circle', color.lime], ['Always taken · dashed and square', color.teal]]} />
    <DataDisclosure summary="Inspect branch event log">
      <DataTable label="Branch event log" headers={['Event', 'PC', 'Outcome', 'Prediction', 'Counter entry', 'State before → after', 'Result', 'Accuracy', 'Baseline']}
        rows={log.map(item => [item.event, hex(item.pc), flag(item.taken), flag(item.predicted), item.entry,
          `${stateLabel(kind, item.before)} → ${stateLabel(kind, item.after)}`, item.correct ? 'Correct' : 'Mispredicted',
          percent(item.accuracy), percent(baseline[item.event - 1].accuracy)])} />
    </DataDisclosure>
  </div>;
}

export function ScheduleLab({ initialProgram = 'hide' }) {
  const [program, setProgram] = useState(initialProgram);
  const [order, setOrder] = useState('in');
  const [renaming, setRenaming] = useState(true);
  const [width, setWidth] = useState(4);
  const [window, setWindow] = useState(16);
  const [latency, setLatency] = useState(12);
  const stream = schedules[program].make(latency);
  const result = schedule(stream, { width, window, renaming, inOrder: order === 'in' });
  return <div className="extra-lab arch-lab">
    <div className="arch-controls">
      <Select label="Program" value={program} options={schedules} onChange={setProgram} />
      <Select label="Issue order" value={order} options={{ in: 'In order', out: 'Out of order' }} onChange={setOrder} />
      <Toggle label="Enable register renaming" checked={renaming} onChange={setRenaming} />
      <Slider name="Issue width" value={width} min={1} max={4} format={count('instructions/cycle')} onChange={setWidth} />
      <Slider name="Window size" value={window} min={1} max={16} format={count('instructions')} onChange={setWindow} />
      <Slider name="Load latency" value={latency} min={1} max={24} format={count('cycles')} onChange={setLatency} />
    </div>
    <Metrics items={[[ 'Total cycles', result.cycles], ['Instructions', stream.length], ['Effective IPC', decimal(result.ipc)]]} />
    <p>Read down the Issue column to see which later instructions run early. The Commit column stays in program order.</p>
    <DataDisclosure summary="Inspect issue, completion and retirement">
      <DataTable label="Instruction schedule in clock cycles" headers={['Instruction', 'Issue', 'Complete', 'Commit']}
        rows={stream.map((item, i) => [item.text, result.issued[i], result.completed[i], result.committed[i]])} />
    </DataDisclosure>
  </div>;
}
