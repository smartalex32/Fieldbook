import React, { useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend, Metrics } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, Note } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { applyLayout, run, scenarios, wordTrace } from './coherence.js';
import { DataDisclosure, DataTable, PaddedDrawing, Select, Stepper } from './LabControls.jsx';

const stateNames = { M: 'Modified', E: 'Exclusive', S: 'Shared', I: 'Invalid' };
const messages = { none: 'the bus is quiet', BusRd: 'send me this line', BusRdX: 'send it, cancel other copies', BusUpgr: 'cancel other copies' };
const rowHeight = 50;

/** One copy of a line: its state letter and the two words that are drawn. */
function Copy({ x, y, w, state, words, active, cancelled, word }) {
  if (!words) return <g><Cell x={x} y={y} w={w} h={28} fill={cancelled ? tone.bad : tone.idle} empty={!cancelled} />{cancelled && <Cross x={x + w / 2} y={y + 14} />}</g>;
  const part = w / 3;
  return <g>
    <Cell x={x} y={y} w={part} h={28} label={state} fill={tone.store} strong={active} />
    {words.map((value, i) => <Cell key={i} x={x + part * (i + 1)} y={y} w={part} h={28} label={String(value)} fill={active && i === word ? tone.value : tone.store} strong={active && i === word} />)}
  </g>;
}

function CoherenceDrawing({ steps, step, words, operation, sentence }) {
  const { core, kind, line, bus, states } = steps[step - 1];
  const { copies, memory, cancelled, writeback } = words;
  const before = steps[step - 2]?.states[line] ?? [];
  const source = before.findIndex((state, index) => index !== core && state !== 'I');
  const fetches = bus === 'BusRd' || bus === 'BusRdX';
  const lines = states.length;
  const cachesEnd = lines > 1 ? 44 + lines * rowHeight : 72;
  const busTop = cachesEnd + 34;
  const memoryTop = busTop + 88;
  return <PaddedDrawing height={memoryTop + lines * 34 + 6} maxWidth={600} label={`Step ${step}. ${sentence}`}>
    {width => {
      const column = width / 3;
      const middle = index => (index + 0.5) * column;
      return <>
        {copies[0].map((_, index) => <g key={index}>
          <rect x={index * column + 2} y="22" width={column - 4} height={cachesEnd - 24} rx="6" fill="none" stroke={index === core ? tone.value : tone.idle} strokeWidth={index === core ? 2.4 : 1.4} />
          <Label x={middle(index)} y={14} size={13} weight={index === core ? 750 : 550}>{index === core ? `core ${index} ${kind}s` : `core ${index}`}</Label>
          {copies.map((row, l) => <g key={l}>
            {lines > 1 && <Note x={index * column + 7} y={40 + l * rowHeight} anchor="start" tone={c.muted}>{`line ${l}`}</Note>}
            <Copy x={index * column + 6} y={(lines > 1 ? 44 : 32) + l * rowHeight} w={column - 12} state={states[l][index]} words={row[index]} active={index === core && l === line} cancelled={l === line && cancelled.includes(index)} word={operation.word} />
          </g>)}
        </g>)}
        <Cell x={0} y={busTop} w={width} h={30} fill={bus === 'none' ? tone.idle : tone.logic} label={`bus: ${messages[bus]}`} mono={false} empty={bus === 'none'} strong={bus !== 'none'} />
        {bus !== 'none' && <Arrow x1={middle(core) - 14} y1={cachesEnd + 1} x2={middle(core) - 14} y2={busTop - 2} color={tone.logic} width={2.6} />}
        {cancelled.map(index => <Arrow key={index} x1={middle(index) - 14} y1={busTop - 1} x2={middle(index) - 14} y2={cachesEnd + 1} color={tone.bad} width={2.6} />)}
        {fetches && <Arrow x1={middle(core) + 14} y1={busTop - 1} x2={middle(core) + 14} y2={cachesEnd + 1} color={tone.store} width={2.6} />}
        {fetches && source >= 0 && <Arrow x1={middle(source) + 14} y1={cachesEnd + 1} x2={middle(source) + 14} y2={busTop - 2} color={tone.store} width={2.6} />}
        {fetches && source < 0 && <><Arrow x1={width / 2 - 40} y1={memoryTop - 3} x2={width / 2 - 40} y2={busTop + 33} color={tone.store} width={2.6} /><Note x={width / 2 - 28} y={busTop + 60} anchor="start">from memory</Note></>}
        {writeback !== null && <><Arrow x1={width / 2 - 40} y1={busTop + 32} x2={width / 2 - 40} y2={memoryTop - 3} color={tone.store} width={2.6} /><Note x={width / 2 - 28} y={busTop + 60} anchor="start">written back</Note></>}
        {memory.map((row, l) => <g key={l}>
          <Note x={0} y={memoryTop + l * 34 + 19} anchor="start">{lines > 1 ? `memory, line ${l}` : 'memory'}</Note>
          {row.map((value, i) => <Cell key={i} x={width / 2 + i * width / 4} y={memoryTop + l * 34} w={width / 4 - 2} h={28} fill={tone.store} label={String(value)} strong={writeback !== null && l === line} />)}
        </g>)}
      </>;
    }}
  </PaddedDrawing>;
}

export default function CoherenceLab({ initialScenario = 'pingpong', initialLayout = 'same', initialStep = 2 }) {
  const [scenario, setScenario] = useState(initialScenario);
  const [layout, setLayout] = useState(initialLayout);
  const [step, setStep] = useState(initialStep);
  const trace = applyLayout(scenarios[scenario].ops, layout);
  const result = run(trace);
  const current = result.steps[step - 1];
  const words = wordTrace(trace, result)[step - 1];
  const sentence = `Core ${current.core} ${current.kind}s ${current.states.length > 1 ? `line ${current.line}` : 'the line'}. ${current.note}`;
  const cores = Array.from({ length: result.cores }, (_, i) => 'Core ' + i);
  return <LabInstrument className="arch-lab">
    <PlotStage formula={`Step ${step} of ${result.steps.length}`} status={current.bus === 'none' ? 'No bus message' : 'Bus in use'} tone={current.bus === 'none' ? 'success' : 'signal'}>
      <CoherenceDrawing {...{ step, words, sentence }} steps={result.steps} operation={trace[step - 1]} />
    </PlotStage>
    <p role="status">{sentence}</p>
    <Legend items={[['Copy or data', tone.store], ['Word being used', tone.value], ['Request', tone.logic], ['Cancelled', tone.bad]]} />
    <Stepper name="Inspect coherence event" unit="Step" value={step} max={result.steps.length} onChange={setStep} />
    <div className="arch-controls">
      <Select label="Scenario" value={scenario} options={scenarios} onChange={value => { setScenario(value); setStep(value === 'sharing' ? 1 : 2); }} />
      {scenario === 'pingpong' && <Select label="Layout" value={layout} onChange={setLayout} options={{ same: 'Same cache line', padded: 'Separate lines (padded)' }} />}
    </div>
    <Metrics items={[
      ['Bus transactions in trace', result.totals.busTransactions], ['Invalidations in trace', result.totals.invalidations], ['Dirty write-backs in trace', result.totals.writebacks],
    ]} />
    <DataDisclosure summary="See every step with its bus message">
      <DataTable label="Complete coherence trace" headers={['Step', 'Core', 'Operation', 'Line', 'Bus transaction', ...cores]}
        rows={result.steps.map(item => [item.step, item.core, item.kind, item.line, item.bus, ...cores.map((_, index) => stateNames[item.states[item.line][index]])])} />
    </DataDisclosure>
  </LabInstrument>;
}
