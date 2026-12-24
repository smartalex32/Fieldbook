import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Bolt, Padlock, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { simulateToolRun } from './models.js';

const rowHeight = 50;

function kind(event) {
  if (event.startsWith('Read 1 timed out')) return ['timeout', tone.stop];
  if (event.startsWith('Read succeeded')) return ['done', tone.evidence];
  if (event.startsWith('Resumed')) return ['resume', tone.limit];
  if (event.includes('waiting')) return ['wait', tone.limit];
  if (event.includes('denied') || event.startsWith('Stopped')) return ['stop', tone.stop];
  return ['entry', tone.state];
}

function Marker({ type, colour, y }) {
  return <g>
    <circle cx="24" cy={y} r="13" fill={c.plot} stroke={colour} strokeWidth="2.2" />
    {type === 'timeout' || type === 'stop' ? <Cross x={24} y={y} size={5} tone={colour} />
      : type === 'resume' ? <Bolt x={24} y={y} tone={colour} />
        : type === 'wait' ? <Padlock x={24} y={y - 2} tone={colour} />
          : <Tick x={24} y={y} size={5} tone={colour} />}
  </g>;
}

/** Saved events from top to bottom, with the calls that are left after each. */
function LedgerDrawing({ events, limit }) {
  let left = limit;
  const rows = events.map(event => {
    const [type, colour] = kind(event);
    if (type === 'timeout' || type === 'done') left -= 1;
    return { type, colour, left, lines: event.split('; ') };
  });
  return <Drawing height={34 + 5 * rowHeight} maxWidth={520} label={events.join('. ') + '.'}>
    {width => <>
      <Label x={48} y={16} anchor="start" size={13} weight={700}>Saved ledger</Label>
      <Label x={width - 4} y={16} anchor="end" size={13} weight={700} tone={tone.limit}>calls left</Label>
      <line x1="24" x2="24" y1="50" y2={50 + (rows.length - 1) * rowHeight} stroke={tone.state} strokeWidth="3" />
      {rows.map(({ type, colour, left: remaining, lines }, index) => {
        const y = 50 + index * rowHeight;
        return <g key={index}>
          <Marker type={type} colour={colour} y={y} />
          {lines.map((line, row) => <Label key={line} x={48} y={y + 5 + (row - (lines.length - 1) / 2) * 16} anchor="start" size={13} weight={row ? 500 : 650}>{line}</Label>)}
          {remaining === 0 && <Label x={width - 4} y={y + 5} anchor="end" size={13} tone={c.muted}>none</Label>}
          {Array.from({ length: remaining }, (_, pip) => <rect key={pip} x={width - 16 - pip * 14} y={y - 6} width="11" height="12" rx="2" fill={tone.limit} fillOpacity=".5" stroke={tone.limit} />)}
        </g>;
      })}
    </>}
  </Drawing>;
}

const explanations = {
  Verified: 'The record was read and its revision checked.',
  Denied: 'The user may not read this record, so nothing was sent.',
  'Waiting for approval': 'The run is saved and waits. No call has been spent.',
  'Budget exhausted': 'No call is left, so the run stops. It does not try again.',
};

export default function ToolLab() {
  const [scenario, setScenario] = useState('timeout');
  const [limit, setLimit] = useState(1);
  const [approved, setApproved] = useState(false);
  const { status, attempts, events } = simulateToolRun(scenario, limit, approved);
  return <Bench>
    <PlotStage formula="every step is written down" status={status} tone={status === 'Verified' ? 'success' : status === 'Waiting for approval' ? 'signal' : 'danger'}>
      <LedgerDrawing events={events} limit={limit} />
    </PlotStage>
    <ControlGroup title="Run">
      <Select name="Scenario" value={scenario} onChange={setScenario} options={[
        ['read', 'Authorised read'], ['timeout', 'First read times out'], ['denied', 'Record access denied'], ['approval', 'Read awaiting approval'],
      ]} />
      <Slider name="Attempt cap (calls)" min={0} max={3} value={limit} onChange={setLimit} />
      {scenario === 'approval' && <ChipToggle label="Approval matches proposal" checked={approved} onChange={setApproved} />}
    </ControlGroup>
    <Result items={[['Final state', status], ['Attempts charged', attempts], ['Events saved', events.length]]}>{explanations[status]}</Result>
    <p className="lab-caption">The timeout and the decisions are fixed. The run saves its state after the timeout, restarts and carries on from what was saved.</p>
  </Bench>;
}
