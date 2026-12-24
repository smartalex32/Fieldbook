import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger } from '../../../components/lab/SystemPlot.jsx';
import { Note, Outcome, tone } from '../drawing.jsx';
import { Bench, percent, rate, Result } from './bench.jsx';
import { reviewRatings } from './metrics.js';

const humanViews = [['humans', 'Two people'], ['oneSided', 'One-sided set'], ['unanimous', 'Single category']];
const judgeViews = [['humans', 'Two people'], ['judge', 'Judge, first order'], ['reversed', 'Judge, reversed order']];

const kind = value => value === null ? 'unknown' : value ? 'pass' : 'fail';
const label = value => value === null ? 'Unresolved' : value ? 'Supported' : 'Lacks support';

/** One column for each claim. Below, luck and judgement share a bar from no agreement to full agreement. */
function RatingSheet({ rows, names, other, result }) {
  const { observed, expected, support, kappa } = result;
  const top = other ? 148 : 112;
  return <Drawing height={top + 92} maxWidth={640} label={`${result.bothYes + result.bothNo} of ${support} rated pairs match. Agreement expected by chance is ${percent(expected)}.`}>
    {width => {
      const left = width < 420 ? 78 : 104;
      const pitch = (width - left - 6) / Math.max(rows.length, 6);
      const px = index => left + (index + 0.5) * pitch;
      const r = Math.min(9, pitch / 2 - 1.5);
      const bar = value => 10 + value * (width - 20);
      return <>
        <Note x={4} y={17} anchor="start" tone={c.muted}>claim</Note>
        {names.map((name, index) => <Note key={name} x={4} y={49 + index * 34} anchor="start">{name}</Note>)}
        {other && <Note x={4} y={125} anchor="start" tone={c.muted}>{other.name}</Note>}
        {rows.map((row, index) => {
          const open = row.left === null || row.right === null;
          const colour = open ? c.muted : row.left === row.right ? tone.truth : tone.fail;
          return <g key={row.id}>
            <Note x={px(index)} y={17} mono weight={500} tone={c.muted}>{index + 1}</Note>
            <rect x={px(index) - pitch / 2 + 1} y={28} width={pitch - 2} height={66} rx="5" fill={colour} fillOpacity=".1" stroke={colour} strokeWidth="1.6" strokeDasharray={open || row.left !== row.right ? '4 3' : undefined} />
            <Outcome x={px(index)} y={44} kind={kind(row.left)} r={r} /><Outcome x={px(index)} y={78} kind={kind(row.right)} r={r} />
            {other && <Outcome x={px(index)} y={120} kind={kind(row[other.key])} r={r} />}
            {other && row.flipped && <path d={`M${px(index)} 96V108M${px(index) - 4} 104l4 5 4-5`} fill="none" stroke={tone.limit} strokeWidth="2.2" />}
          </g>;
        })}
        <Note x={bar(0)} y={top + 24} anchor="start">agreement</Note>
        <rect x={bar(0)} y={top + 34} width={bar(1) - bar(0)} height="24" rx="4" fill={c.muted} fillOpacity=".1" stroke={c.axis} strokeWidth="1.4" />
        <rect x={bar(0)} y={top + 34} width={bar(expected) - bar(0)} height="24" fill={tone.limit} fillOpacity=".4" />
        {observed > expected && <rect x={bar(expected)} y={top + 34} width={bar(observed) - bar(expected)} height="24" fill={tone.truth} fillOpacity=".55" />}
        <path d={`M${bar(observed)} ${top + 28}v36`} stroke={c.ink} strokeWidth="2.4" />
        <Note x={bar(1)} y={top + 24} anchor="end" weight={700}>kappa {kappa === null ? 'undefined' : Math.abs(kappa) < 1e-9 ? '0.00' : kappa.toFixed(2)}</Note>
        {[0, 0.5, 1].map((value, index) => <Note key={value} x={bar(value)} y={top + 80} anchor={['start', 'middle', 'end'][index]} mono weight={500} tone={c.muted}>{value}</Note>)}
      </>;
    }}
  </Drawing>;
}

function explain(view, result) {
  const matched = result.bothYes + result.bothNo;
  if (view === 'humans') return `The two reviewers match on ${matched} of ${result.support} claims. Their use of the two categories would give 5 matches by luck, so they fill 0.2 of the remaining 0.5.`;
  if (view === 'oneSided') return 'Nine of ten pairs match. Nearly every label is “supported”, so luck alone also gives nine. The match is no better than chance.';
  if (view === 'unanimous') return 'Every pair matches and only one category is in use. Luck already fills the whole bar. Kappa would divide by zero, so it is undefined.';
  const claims = rows => (rows.length === 1 ? 'claim ' : 'claims ') + rows.map(row => row.id.split(' ')[1]).join(' and ');
  const accepted = claims(result.rows.filter(row => row.left === false && row.right));
  const missed = claims(result.rows.filter(row => row.left && row.right === false));
  return `The judge matches the final human decision on ${matched} of ${result.support} claims. It accepts ${accepted}, which people rejected. It rejects ${missed}, which people accepted. Claim 6 has no final decision, so it is left out.`;
}

export default function RaterLab({ initialView = 'humans', compareJudge = true }) {
  const views = compareJudge ? judgeViews : humanViews;
  const [view, setView] = useState(initialView);
  const result = reviewRatings(view);
  const judged = view === 'judge' || view === 'reversed';
  const names = judged ? ['person', 'judge'] : ['reviewer A', 'reviewer B'];
  const other = judged ? view === 'judge' ? { name: 'reversed', key: 'reversed' } : { name: 'first', key: 'judge' } : undefined;
  return <Bench>
    <PlotStage formula={judged ? 'final human decision against the judge' : 'two independent ratings per claim'} status={`${result.bothYes + result.bothNo} of ${result.support} match`} tone="primary">
      <RatingSheet rows={result.rows} names={names} other={other} result={result} />
    </PlotStage>
    <Legend items={[['Supported', tone.truth, 'marker'], ['Lacks support', tone.fail, 'marker'], ['Match by luck', tone.limit, 'band'], ['Match beyond luck', tone.truth, 'band'], ...(judged ? [['Arrow: label changed with the order', tone.limit]] : [])]} />
    <ControlGroup title="Choose two sets of ratings">
      <Segmented label="Rating comparison" value={view} onChange={setView} options={views} />
    </ControlGroup>
    <Result items={[
      ['Matched ratings', result.support],
      ...(result.excluded ? [['Excluded ratings', result.excluded]] : []),
      ['Observed agreement', rate(result.observed, result.bothYes + result.bothNo, result.support)],
      ['Expected agreement', percent(result.expected)],
      ['Cohen’s kappa', result.kappa === null ? 'Undefined' : Math.abs(result.kappa) < 1e-9 ? '0.000' : result.kappa.toFixed(3)],
      ...(judged ? [['Judge order changes', result.flips + '/' + result.rows.length]] : []),
    ]}>{explain(view, result)}</Result>
    <Ledger label="Saved claim ratings" columns={['Item', ...(judged ? ['Final human decision', 'Model judge', 'Judge order effect'] : ['Reviewer A', 'Reviewer B'])]}
      rows={result.rows.map(row => [row.id, label(row.left), label(row.right), ...(judged ? [row.flipped ? 'Changed' : 'Same'] : [])])} />
  </Bench>;
}
