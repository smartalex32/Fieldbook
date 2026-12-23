import React, { useMemo, useState } from 'react';
import { LabInstrument, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Cross, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Bits, Cell } from '../figures/parts.jsx';
import { tone } from '../tones.js';
import { addedBranchCpi, counterNames, historyBefore, patterns, predictors, runPredictor, slot, stateLabel, tableAfter } from './branch.js';
import { count, DataDisclosure, DataTable, decimal, PaddedDrawing, percent, Select, Stepper } from './LabControls.jsx';

const four = value => value.toString(2).padStart(4, '0');
const said = taken => taken ? 'taken' : 'not taken';
const letter = taken => taken ? 'T' : 'N';
const shortNames = { taken: 'Always taken', onebit: 'One bit', twobit: 'Two-bit', gshare: 'With history' };
const maxPenalty = 18;
const drawingHeight = 502;
const tableHeight = 196;

function Outcomes({ width, steps, event, two }) {
  const cell = 27;
  const shown = Math.min(steps.length, Math.floor(width / cell));
  const first = Math.max(0, Math.min(event - Math.ceil(shown * 0.7), steps.length - shown));
  const left = (width - shown * cell) / 2;
  return <>
    <Label x={0} y={14} anchor="start" size={13}>What the branch did</Label>
    {steps.slice(first, first + shown).map((step, i) => {
      const past = step.event <= event;
      const now = step.event === event;
      const x = left + i * cell;
      return <g key={step.event}>
        {now && <rect x={x - 1} y="20" width={cell} height="72" rx="4" fill={tone.value} fillOpacity=".12" stroke={tone.value} strokeWidth="2" />}
        <Cell x={x + 1.5} y={24} w={cell - 5} h={26} label={past ? letter(step.taken) : ''} empty={!past} strong={now} fill={past ? tone.value : tone.idle} />
        {past && (step.correct ? <Tick x={x + cell / 2 - 1} y={62} size={5} /> : <Cross x={x + cell / 2 - 1} y={62} size={5} />)}
        {two && <Label x={x + cell / 2 - 1} y={86} size={13} mono tone={c.muted}>{step.pc === 0x10 ? 'A' : 'B'}</Label>}
      </g>;
    })}
  </>;
}

function Lookup({ width, kind, step, history }) {
  const cell = Math.min(24, (width - 34) / 12);
  const row = 4 * cell;
  const gap = 17;
  const index = kind === 'gshare' ? [['address', slot(step.pc)], ['last two', history], ['slot', step.entry]] : [['address', slot(step.pc)], ['slot', step.entry]];
  const start = (width - index.length * row - (index.length - 1) * gap) / 2;
  if (kind === 'taken') return <Label x={width / 2} y={132} size={14}>no memory: the answer is always taken</Label>;
  return index.map(([name, value], i) => {
    const x = start + i * (row + gap);
    return <g key={name}>
      <Label x={x + row / 2} y={114} size={13} tone={c.muted}>{name === 'slot' ? `slot ${value}` : name}</Label>
      <Bits x={x} y={120} bits={four(value)} cell={cell} h={26} fill={name === 'address' ? tone.logic : name === 'slot' ? tone.store : tone.value} />
      {i > 0 && <Label x={x - gap / 2} y={138} size={15}>{name === 'slot' ? '=' : '⊕'}</Label>}
    </g>;
  });
}

function Table({ width, kind, table, entry }) {
  const cell = width / 8;
  return table.map((value, i) => {
    const x = (i % 8) * cell;
    const y = 172 + Math.floor(i / 8) * 46;
    const chosen = i === entry;
    return <g key={i}>
      <Label x={x + cell / 2} y={y} size={13} mono weight={chosen ? 750 : 500} tone={chosen ? tone.store : c.muted}>{i}</Label>
      <Cell x={x + 2} y={y + 5} w={cell - 4} h={24} strong={chosen} fill={chosen ? tone.store : tone.idle} label={kind === 'onebit' ? letter(value) : counterNames[value]} />
    </g>;
  });
}

function States({ width, kind, step }) {
  const names = kind === 'onebit' ? ['N', 'T'] : counterNames;
  const gap = width / names.length;
  const x = value => (value + 0.5) * gap;
  const y = 302;
  const moved = step.before !== step.after;
  const direction = Math.sign(step.after - step.before);
  return <>
    <rect x={width / 2} y={y - 34} width={width / 2} height="72" rx="8" fill={tone.store} fillOpacity=".1" />
    {names.map((name, value) => <g key={name}>
      <circle cx={x(value)} cy={y - 6} r="19" fill={c.plot} />
      <circle cx={x(value)} cy={y - 6} r="19" fill={tone.store} fillOpacity={value === step.after ? 0.4 : 0.05} stroke={value === step.after || value === step.before ? tone.store : tone.idle}
        strokeWidth={value === step.after ? 3 : 2} strokeDasharray={value === step.before && moved ? '4 3' : undefined} />
      <Label x={x(value)} y={y - 1} size={14} halo="none">{name}</Label>
    </g>)}
    {moved && <Arrow x1={x(step.before) + direction * 22} y1={y - 6} x2={x(step.after) - direction * 22} y2={y - 6} color={tone.value} width={3} />}
    <Label x={width / 4} y={y + 31} size={13} tone={c.muted}>says not taken</Label><Label x={width * 3 / 4} y={y + 31} size={13} tone={tone.store}>says taken</Label>
  </>;
}

function LostCycles({ width, runs, kind, event, penalty }) {
  const left = 98;
  const worst = Math.max(...runs.map(({ steps }) => steps.length - steps.filter(({ correct }) => correct).length)) * maxPenalty;
  const scale = (width - left - 42) / worst;
  return <>
    <Label x={0} y={366} anchor="start" size={13}>Cycles lost so far</Label>
    {runs.map(({ id, steps }, row) => {
      const lost = steps.slice(0, event).filter(({ correct }) => !correct).length * penalty;
      const y = 376 + row * 30;
      return <g key={id}>
        <Label x={0} y={y + 16} anchor="start" size={13} weight={id === kind ? 750 : 500}>{shortNames[id]}</Label>
        <rect x={left} y={y} width={Math.max(1.5, lost * scale)} height="22" rx="2" fill={tone.bad} fillOpacity={id === kind ? 0.5 : 0.16} stroke={tone.bad} strokeWidth={id === kind ? 2.2 : 1.2} />
        <Label x={left + lost * scale + 7} y={y + 16} anchor="start" size={13} mono>{lost}</Label>
      </g>;
    })}
  </>;
}

export default function BranchLab({ initialPattern = 'nested', initialPredictor = 'onebit', initialEvent = 5 }) {
  const [pattern, setPattern] = useState(initialPattern);
  const [kind, setKind] = useState(initialPredictor);
  const [penalty, setPenalty] = useState(10);
  const [event, setEvent] = useState(initialEvent);
  const stream = patterns[pattern].events;
  const runs = useMemo(() => Object.keys(predictors).map(id => ({ id, steps: runPredictor(id, stream).steps })), [stream]);
  const { steps } = runs.find(({ id }) => id === kind);
  const step = steps[event - 1];
  const seen = steps.slice(0, event);
  const [older, newer] = historyBefore(stream, event - 1);
  const name = pattern === 'correlated' ? `Branch ${step.pc === 0x10 ? 'A' : 'B'}` : 'The branch';
  const sentence = `The prediction was ${said(step.predicted)}. ${name} was ${said(step.taken)}, so the guess was ${step.correct ? 'right' : 'wrong'}.`;
  const stored = value => kind === 'onebit' ? letter(value) : stateLabel(kind, value);
  const states = kind === 'taken' ? '' : step.before === step.after ? ` Slot ${step.entry} stays at ${stored(step.after)}.` : ` Slot ${step.entry} goes from ${stored(step.before)} to ${stored(step.after)}.`;
  return <LabInstrument className="arch-lab">
    <PlotStage formula={predictors[kind]} status={step.correct ? 'Right guess' : 'Wrong guess'} tone={step.correct ? 'success' : 'signal'}>
      <PaddedDrawing height={kind === 'taken' ? drawingHeight - tableHeight : drawingHeight} maxWidth={560} label={`Event ${event} of ${stream.length}. ${sentence}${states}`}>
        {width => <>
          <Outcomes {...{ width, steps, event }} two={pattern === 'correlated'} />
          <Lookup {...{ width, kind, step }} history={older * 2 + newer} />
          {kind !== 'taken' && <><Table {...{ width, kind }} table={tableAfter(kind, seen)} entry={step.entry} /><States {...{ width, kind, step }} /></>}
          <g transform={kind === 'taken' ? `translate(0 ${-tableHeight})` : undefined}><LostCycles {...{ width, runs, kind, event, penalty }} /></g>
        </>}
      </PaddedDrawing>
    </PlotStage>
    <p role="status">{sentence}{states}</p>
    <Stepper name="Inspect branch event" unit="Event" value={event} max={stream.length} onChange={setEvent} />
    <div className="arch-controls">
      <Select label="Predictor" value={kind} options={predictors} onChange={setKind} />
      <Select label="Branch pattern" value={pattern} options={patterns} onChange={value => { setPattern(value); setEvent(5); }} />
      <Slider name="Cycles lost per wrong guess" value={penalty} min={1} max={maxPenalty} format={value => value === 1 ? '1 cycle' : count('cycles')(value)} onChange={setPenalty} />
    </div>
    <Metrics items={[['Right / seen', `${seen.filter(({ correct }) => correct).length} / ${event}`], ['Accuracy', percent(step.accuracy)], ['Added branch CPI', decimal(addedBranchCpi(step.accuracy, penalty), 3)]]} />
    <DataDisclosure summary="See every event so far">
      <DataTable label="Branch events" headers={['Event', 'Slot', 'State before', 'Prediction', 'Outcome', 'State after', 'Accuracy']}
        rows={seen.map(item => [item.event, item.entry, stateLabel(kind, item.before), said(item.predicted), said(item.taken), stateLabel(kind, item.after), percent(item.accuracy)])} />
    </DataDisclosure>
  </LabInstrument>;
}
