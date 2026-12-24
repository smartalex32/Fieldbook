import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Slider } from '../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { Select } from '../../../components/lab/SystemPlot.jsx';
import { Lines, Page, tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { joinFindings } from './models.js';

const cases = [['agree', 'Both find the current record'], ['late', 'Worker B is slow'], ['echo', 'Both repeat a number without a source'], ['conflict', 'Worker A uses the old revision']];

function ReviewDrawing({ caseId, deadline, join }) {
  const { first, second, check, found, source, outcome } = join;
  const cards = [
    ['Worker A', first.done, [found + ' days', source ?? 'no source'], source === 'CAL-17@2'],
    ['Worker B', second.done, caseId === 'echo' ? [found + ' days', 'no source'] : ['revision 2', 'is current'], caseId !== 'echo'],
  ];
  return <Drawing height={334} maxWidth={620} label={`Worker A ${first.done ? 'finishes' : 'is stopped'} at ${first.to} minutes, worker B ${second.done ? 'finishes' : 'is stopped'} at ${second.to}. ${outcome}.`}>
    {width => {
      const left = width < 420 ? 62 : 82;
      const px = minute => left + minute * (width - left - 12) / 16;
      const w = (width - 24) / 2;
      return <>
        {[0, 4, 8, 12, 16].map(minute => <g key={minute}>
          <line x1={px(minute)} x2={px(minute)} y1="24" y2="130" stroke={c.grid} /><Label x={px(minute)} y={147} size={13} mono tone={c.muted}>{minute}</Label>
        </g>)}
        <Label x={8} y={147} anchor="start" size={13} tone={c.muted}>min</Label>
        {[['Worker A', first, tone.model], ['Worker B', second, tone.model], ['Check', { ...check, done: true }, tone.evidence]].map(([name, span, colour], row) => {
          const y = 28 + row * 35;
          return <g key={name}>
            <Label x={8} y={y + 18} anchor="start" size={13}>{name.replace('Worker ', width < 420 ? '' : 'Worker ')}</Label>
            {!span.done && <rect x={px(span.to)} y={y} width={px(Math.min(16, span.needs)) - px(span.to)} height="26" fill="none" stroke={tone.stop} strokeDasharray="4 3" />}
            {span.to > span.from && <rect x={px(span.from)} y={y} width={px(span.to) - px(span.from)} height="26" fill={colour} fillOpacity=".35" stroke={colour} strokeWidth="1.8" />}
          </g>;
        })}
        <line x1={px(deadline)} x2={px(deadline)} y1="20" y2="94" stroke={tone.limit} strokeWidth="2.8" strokeDasharray="6 4" />
        <Label x={px(deadline)} y={14} size={13} tone={tone.limit}>deadline</Label>
        {cards.map(([name, done, lines, sound], index) => {
          const x = 8 + index * (w + 8);
          const colour = !done ? c.axis : sound ? tone.evidence : tone.stop;
          return <g key={name}>
            <Page x={x} y={164} w={w} h={76} tone={colour} dash={done ? undefined : '5 3'} title={name}>
              <Lines x={x + 10} y={204} anchor="start" lines={done ? lines : ['no answer', 'in time']} tone={done ? c.ink : c.muted} />
            </Page>
            <Arrow x1={x + w / 2} y1={244} x2={width / 2 + (index ? 26 : -26)} y2={278} color={colour} dashed={done ? undefined : '4 4'} />
          </g>;
        })}
        <rect x="8" y="282" width={width - 16} height="42" rx="6" fill={tone.limit} fillOpacity=".12" stroke={tone.limit} strokeWidth="2" />
        <Label x={width / 2} y={308} weight={700}>{outcome}</Label>
      </>;
    }}
  </Drawing>;
}

const reasons = {
  'Publish with its source': 'Both findings point to revision 2, so the interval can be published with its source.',
  'Return the revision only': 'Only the revision question was answered. The interval must not be guessed.',
  'Return it, flag the gap': 'The interval has a source, but nobody confirmed that its revision is the current one. Say so openly.',
  'Withhold the interval': 'The interval has no usable source. Two workers saying the same thing would not change that.',
  'Ask a person': 'The interval comes from revision 1, but revision 2 is current. The two findings do not fit together.',
  'Use the fallback': 'Neither worker finished before the deadline. Return the fixed fallback.',
};

export default function ReviewLab() {
  const [caseId, setCaseId] = useState('agree');
  const [order, setOrder] = useState('together');
  const [deadline, setDeadline] = useState(8);
  const join = joinFindings(caseId, deadline, order === 'together');
  return <Bench>
    <PlotStage formula="split, wait, check the join" status={join.elapsed + ' min in total'} tone={join.outcome === 'Publish with its source' ? 'success' : 'signal'}>
      <ReviewDrawing caseId={caseId} deadline={deadline} join={join} />
    </PlotStage>
    <ControlGroup title="Workers">
      <Select name="Situation" value={caseId} onChange={setCaseId} options={cases} />
      <Segmented label="Run them" value={order} onChange={setOrder} options={[['together', 'Together'], ['turn', 'In turn']]} />
      <Slider name="Deadline for the workers" min={2} max={14} value={deadline} format={value => value + ' min'} onChange={setDeadline} />
    </ControlGroup>
    <Result items={[['Time until the result', join.elapsed + ' min'], ['Work paid for', join.work + ' min'], ['Workers finished', Number(join.first.done) + Number(join.second.done) + ' of 2']]}>{reasons[join.outcome]}</Result>
    <p className="lab-caption">Worker A looks up the interval, worker B the current revision. The check takes 2 minutes and compares sources. All times are invented.</p>
  </Bench>;
}
