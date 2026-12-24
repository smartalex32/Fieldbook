import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { c, Cross, Drawing, Label, Tick } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Cell, Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { checkClaim } from './models.js';

const claims = [['broad', '“30 days at every bench”'], ['scoped', '“30 days at North Bench”'], ['working', '“30 working days at North Bench”'], ['old', '“60 days at North Bench” (revision 1)']];
const supplied = { both: ['CAL-17@1', 'CAL-17@2'], current: ['CAL-17@2'], none: [] };
const rows = [['source', 'source'], ['interval', 'interval'], ['unit', 'unit'], ['place', 'place'], ['current', 'in force']];

function ClaimDrawing({ claim, record, parts, given }) {
  return <Drawing height={348} maxWidth={520} label={rows.map(([key, name]) => `${name}: ${parts[key] === null ? 'cannot be checked' : parts[key] ? 'supported' : 'not supported'}`).join('. ') + `. Supplied records: ${given.join(', ') || 'none'}.`}>
    {width => {
      const w = Math.min(170, (width - 56) / 2);
      const right = width - w - 4;
      const said = { source: claim.source, interval: String(claim.interval), unit: claim.unit, place: claim.place, current: 'today' };
      const written = record && { source: claim.source, interval: String(record.interval), unit: record.unit, place: record.place, current: record.current ? 'in force' : 'replaced' };
      return <>
        <Page x={4} y={4} w={w} h={274} tone={tone.model} title="Claim" />
        <Page x={right} y={4} w={w} h={274} tone={record ? tone.evidence : c.axis} dash={record ? undefined : '5 3'} title="Record" />
        {rows.map(([key], index) => {
          const y = 36 + index * 48;
          const state = parts[key];
          const colour = state === null ? c.axis : state ? tone.evidence : tone.stop;
          const middle = (4 + w + right) / 2;
          return <g key={key}>
            <Cell x={10} y={y} w={w - 12} h={34} tone={colour} strong={state !== null} dash={state === null ? '4 3' : undefined}>{said[key]}</Cell>
            <Cell x={right + 6} y={y} w={w - 12} h={34} tone={written ? colour : c.axis} dash={written ? undefined : '4 3'}>{written ? written[key] : 'not given'}</Cell>
            <line x1={w} x2={right + 6} y1={y + 17} y2={y + 17} stroke={colour} strokeWidth="2.6" strokeDasharray={state ? undefined : '4 4'} />
            <circle cx={middle} cy={y + 17} r="11" fill={c.plot} stroke={colour} strokeWidth="1.8" />
            {state === null ? <Label x={middle} y={y + 22} size={13} tone={c.muted}>?</Label> : state ? <Tick x={middle} y={y + 17} size={5} /> : <Cross x={middle} y={y + 17} size={4} />}
          </g>;
        })}
        <Label x={4} y={300} anchor="start" size={13} weight={700}>Records the model was given</Label>
        {supplied.both.map((id, index) => {
          const present = given.includes(id);
          return <Cell key={id} x={4 + index * (width / 2)} y={310} w={width / 2 - 8} h={32} tone={present ? tone.evidence : c.axis} dash={present ? undefined : '4 3'}>
            {present ? id : 'no ' + id}</Cell>;
        })}
      </>;
    }}
  </Drawing>;
}

const faults = {
  current: 'The claim matches its record, but that revision has been replaced.', interval: 'The number differs.',
  unit: '“Working days” is a different unit. The record says only “days”.', place: 'The record speaks of one bench. The claim stretches it to all of them.',
};

export default function ClaimLab() {
  const [claimId, setClaimId] = useState('broad');
  const [evidence, setEvidence] = useState('both');
  const { claim, record, parts, supported, decision } = checkClaim(claimId, supplied[evidence]);
  const states = Object.values(parts);
  const wrong = Object.keys(faults).find(key => parts[key] === false);
  return <Bench>
    <PlotStage formula="does the record say this?" status={decision} tone={supported ? 'success' : decision === 'Abstain' ? 'signal' : 'danger'}>
      <ClaimDrawing claim={claim} record={record} parts={parts} given={supplied[evidence]} />
    </PlotStage>
    <ControlGroup title="Claim and evidence">
      <Select name="Draft claim" value={claimId} onChange={setClaimId} options={claims} />
      <Segmented label="Evidence supplied" value={evidence} onChange={setEvidence} options={[['both', 'Both revisions'], ['current', 'Revision 2 only'], ['none', 'None']]} />
    </ControlGroup>
    <Result items={[['Parts supported', `${states.filter(Boolean).length} of 5`], ['Cannot be checked', states.filter(state => state === null).length], ['Decision', decision]]}>
      {supported ? 'Every part leads back to the current record.'
        : wrong ? faults[wrong] : evidence === 'none' ? 'There is nothing to compare the claim with, so the right answer is to say so.' : 'The cited revision was not supplied, so the claim cannot be checked.'}
    </Result>
    <p className="lab-caption">The question is about today. This check compares separate fields. Real sentences need careful reading or a tested model to compare their meaning.</p>
  </Bench>;
}
