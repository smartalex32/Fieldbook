import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Cross, Drawing, Label, Tick, Wire } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Disc, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { lookupLoop, lookupSources } from './models.js';

const maxLimit = 5;
const rowHeight = 46;

function AttemptsDrawing({ run, limit }) {
  const limitY = 26 + limit * rowHeight;
  const label = run.attempts.map(({ source, outcome }, index) => `Attempt ${index + 1}: ${source}, ${outcome}`).join('; ');
  return <Drawing height={36 + maxLimit * rowHeight} maxWidth={520} label={`${label}. Ends in ${run.state}. Limit ${limit}.`}>
    {width => <>
      <Label x={4} y={14} anchor="start" size={13} tone={c.muted}>attempt</Label><Label x={74} y={14} anchor="start" size={13} tone={c.muted}>what the worker asks</Label>
      {Array.from({ length: maxLimit }, (_, index) => {
        const attempt = run.attempts[index];
        const y = 26 + index * rowHeight;
        const found = attempt?.outcome === 'found';
        const colour = !attempt ? c.axis : found ? tone.proof : attempt.repeat ? tone.stop : tone.first;
        return <g key={index}>
          <Disc x={26} y={y + 20} tone={colour} dash={attempt ? undefined : '3 3'}>
            <Label x={26} y={y + 25} size={13} halo="none" tone={attempt ? c.ink : c.muted}>{index + 1}</Label>
          </Disc>
          {attempt ? <>
            <rect x="58" y={y + 2} width={width - 62} height={rowHeight - 8} rx="4" fill={colour} fillOpacity=".12" stroke={colour} strokeWidth="1.6" />
            <Label x={68} y={y + 26} anchor="start" size={13} halo="none">{attempt.source}</Label>
            <Label x={width - 34} y={y + 26} anchor="end" size={13} tone={colour} halo="none">{found ? 'ID found' : attempt.repeat ? 'again' : attempt.outcome}</Label>
            {found ? <Tick x={width - 18} y={y + 21} size={5} /> : <Cross x={width - 18} y={y + 21} size={4} tone={colour} />}
          </> : <Label x={68} y={y + 26} anchor="start" size={13} tone={c.muted}>{index < limit ? 'not needed' : 'not allowed'}</Label>}
        </g>;
      })}
      <Wire d={`M4 ${limitY}H${width - 4}`} tone={tone.limit} width={2.6} dash="7 4" />
    </>}
  </Drawing>;
}

const endings = {
  found: 'The identifier is found, so the run ends in Done. Any attempts left are not used.',
  exhausted: 'Every permitted source has been read once. Asking again would teach nothing, so the run hands over what it knows.',
};

function explain(run, saves) {
  if (run.reason !== 'limit') return endings[run.reason];
  if (!saves) return run.attempts.length === 1 ? 'The only attempt is used up. Nothing was saved, so a second attempt would ask the catalog again.'
    : 'The worker does not remember the answer, so it asks the catalog every time. Only the limit stops it.';
  return 'The limit ends the run before every source was read. The answers so far are kept.';
}

export default function LoopLab() {
  const [limit, setLimit] = useState(4);
  const [saves, setSaves] = useState(true);
  const [place, setPlace] = useState('nowhere');
  const run = lookupLoop({ limit, saves, place });
  const found = run.reason === 'found';
  return <Bench>
    <PlotStage formula="find the ID of station B27" status={run.state} tone={found ? 'success' : run.reason === 'limit' ? 'danger' : 'signal'}>
      <AttemptsDrawing run={run} limit={limit} />
    </PlotStage>
    <ControlGroup title="The run">
      <Slider name="Attempt limit" min={1} max={maxLimit} value={limit} onChange={setLimit} />
      <Select name="Where the ID is" value={place} onChange={setPlace} options={[['nowhere', 'Nowhere'], ...lookupSources.map(({ id, name }) => [id, 'In the ' + name.toLowerCase()])]} />
      <ChipToggle label="Save each result" checked={saves} onChange={setSaves} />
    </ControlGroup>
    <Result items={[['Attempts used', run.attempts.length], ['Different sources read', run.distinct], ['Ends in', run.state]]}>{explain(run, saves)}</Result>
    <p className="lab-caption">The dashed line is the limit. The worker may read {plural(lookupSources.length, 'source')} and tries them in a fixed order. A real agent would choose the order itself.</p>
  </Bench>;
}
