import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Cell, tone } from '../parts.jsx';
import { Bench, plural, Result } from './bench.jsx';
import { admitJobs, jobCosts } from './models.js';

const names = { source: 'Source run', review: 'Review run' };
const colours = { source: tone.first, review: tone.second, retry: tone.limit };
const maxBudget = 12;

function AdmissionDrawing({ result, budget, slots, keepRetry }) {
  const admitted = result.jobs.filter(({ admitted }) => admitted);
  const coins = admitted.flatMap(({ id }) => [...Array(jobCosts[id]).fill(id), ...(id === 'review' && keepRetry ? Array(jobCosts.retry).fill('retry') : [])]);
  return <Drawing height={262} maxWidth={560} label={`Budget ${budget} cents, ${result.remaining} unreserved. ${result.jobs.map(({ id, reason }) => `${names[id]} ${reason ? 'waits for ' + reason : 'runs'}`).join('. ')}.`}>
    {width => {
      const w = (width - 8) / maxBudget;
      const slotWidth = (width - 8 - 2 * 6) / 3;
      const half = (width - 14) / 2;
      return <>
        <Label x={4} y={16} anchor="start" size={13} weight={700}>Budget: {budget} cents</Label>
        {Array.from({ length: budget }, (_, index) => {
          const owner = coins[index];
          const colour = owner ? colours[owner] : tone.code;
          return <circle key={index} cx={4 + (index + 0.5) * w} cy="41" r={Math.min(14, w / 2 - 1.5)} fill={colour} fillOpacity={owner ? 0.3 : 0.03} stroke={colour} strokeWidth={owner ? 2 : 1.4} strokeDasharray={owner ? undefined : '3 3'} />;
        })}
        <Label x={4} y={76} anchor="start" size={13} tone={c.muted}>{result.remaining} not reserved</Label>
        <Label x={4} y={106} anchor="start" size={13} weight={700}>Workers</Label>
        {Array.from({ length: slots }, (_, index) => {
          const job = admitted[index];
          return <Cell key={index} x={4 + index * (slotWidth + 6)} y={116} w={slotWidth} h={38} tone={job ? colours[job.id] : tone.code} strong={Boolean(job)} dash={job ? undefined : '4 3'}>{job ? names[job.id].split(' ')[0] : 'free'}</Cell>;
        })}
        <Label x={4} y={184} anchor="start" size={13} weight={700}>Waiting</Label>
        {result.jobs.filter(({ admitted }) => !admitted).map(({ id, needs, reason }, index) => <g key={id}>
          <Cell x={4 + index * (half + 6)} y={194} w={half} h={34} tone={colours[id]}>{names[id]}</Cell>
          <Label x={4 + index * (half + 6) + half / 2} y={248} size={13} tone={tone.stop}>{reason === 'money' ? `needs ${needs} cents` : 'needs a worker'}</Label>
        </g>)}
        {result.jobs.every(({ admitted }) => admitted) && <Label x={4} y={214} anchor="start" size={13} tone={c.muted}>nobody</Label>}
      </>;
    }}
  </Drawing>;
}

export default function AdmissionLab() {
  const [budget, setBudget] = useState(9);
  const [slots, setSlots] = useState(2);
  const [first, setFirst] = useState('source');
  const [keepRetry, setKeep] = useState(false);
  const result = admitJobs({ budget, slots, first, keepRetry });
  const running = result.jobs.filter(({ admitted }) => admitted);
  const waiting = result.jobs.filter(({ admitted }) => !admitted);
  const { retry, remaining } = result;
  const status = { reserved: 'Retry is reserved', possible: `${remaining} cents left, not reserved`, short: 'Retry is not covered' }[retry] ?? (running.length ? 'Review is waiting' : 'Nothing can start');
  return <Bench>
    <PlotStage formula="one coin is one cent" status={status} tone={{ reserved: 'success', possible: 'primary' }[retry] ?? 'signal'}>
      <AdmissionDrawing result={result} budget={budget} slots={slots} keepRetry={keepRetry} />
    </PlotStage>
    <ControlGroup title="Admission">
      <Slider name="Budget" min={3} max={maxBudget} value={budget} format={value => value + ' cents'} onChange={setBudget} />
      <Slider name="Workers" min={1} max={3} value={slots} onChange={setSlots} />
      <ChipToggle label="Keep 3 cents for the retry" checked={keepRetry} onChange={setKeep} />
      <Segmented label="First in the queue" value={first} onChange={setFirst} options={[['source', 'Source run'], ['review', 'Review run']]} />
    </ControlGroup>
    <Result items={[['Running', plural(running.length, 'job')], ['Reserved', plural(budget - remaining, 'cent')], ['Not reserved', plural(remaining, 'cent')]]}>
      {waiting.map(({ id, needs, reason }) => reason === 'money' ? `The ${names[id].toLowerCase()} would reserve ${needs} cents, more than is left at its turn. ` : `The ${names[id].toLowerCase()} could be paid, but no worker is free. `)}
      {{
        reserved: 'If the review fails, the money for its retry is set aside.',
        possible: `The ${remaining} cents left could pay for a retry, but they are not reserved. The next job may take them first.`,
        short: `If the review fails, its retry needs 3 cents and ${remaining === 1 ? 'only 1 is' : remaining ? `only ${remaining} are` : 'none are'} left.`,
      }[retry]}
    </Result>
    <p className="lab-caption">Costs are invented: {jobCosts.source} cents for the source run, {jobCosts.review} for the review and {jobCosts.retry} for its retry. The retry uses the same worker as the review.</p>
  </Bench>;
}
