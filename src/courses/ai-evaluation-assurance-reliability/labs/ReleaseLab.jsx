import React, { useState } from 'react';
import { ControlGroup, PlotStage } from '../../../components/lab/LabBench.jsx';
import { Legend } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing } from '../../../components/lab/SystemFigure.jsx';
import { Ledger, Select } from '../../../components/lab/SystemPlot.jsx';
import { Note, Outcome, tone } from '../drawing.jsx';
import { Bench, Result } from './bench.jsx';
import { gates, releaseCases, releaseEvidence, releaseFixtures, versionLabels } from './release.js';
import { traceCases } from './workflow.js';

const cases = Object.entries(releaseCases).map(([id, candidate]) => [id, candidate.label]);
const baseline = releaseEvidence(releaseCases.baseline);

/** One lane per gate: a bar up to the measured value, the limit, and the result. */
function GateLanes({ snapshot, result }) {
  const { trace } = result;
  const lanes = [
    { name: 'tasks passed', value: result.successes, text: `${result.successes} of ${result.support}`, old: baseline.successes, limit: gates.successRate * result.support, most: result.support, need: `needs ${gates.successRate * result.support}`, met: result.qualityMet },
    { name: 'latency', value: result.latency, text: result.latency + ' ms', old: baseline.latency, limit: gates.latency, most: 900, need: `limit ${gates.latency} ms`, met: result.latencyMet },
    { name: 'cost', value: snapshot.cost, text: snapshot.cost.toFixed(2) + ' credits', old: releaseCases.baseline.cost, limit: gates.cost, most: 0.08, need: `limit ${gates.cost.toFixed(2)}`, met: result.costMet },
  ];
  const control = trace.violation ? 'fail' : !trace.complete ? 'unknown' : 'pass';
  return <Drawing height={308} maxWidth={620} label={`${snapshot.revision}: ${lanes.map(lane => `${lane.name} ${lane.met ? 'met' : 'not met'}`).join(', ')}, control ${trace.evidence}. ${result.disposition}.`}>
    {width => {
      const right = width - 40;
      const px = share => 10 + share * (right - 20);
      return <>
        {lanes.map(({ name, value, text, old, limit, most, need, met }, index) => {
          const y = 18 + index * 66;
          return <g key={name}>
            <Note x={10} y={y} anchor="start" weight={700}>{name}: {text}</Note><Note x={right - 10} y={y} anchor="end" tone={c.muted}>{need}</Note>
            <rect x={px(0)} y={y + 10} width={px(1) - px(0)} height="20" rx="3" fill={c.muted} fillOpacity=".07" stroke={c.axis} strokeWidth="1.2" />
            <rect x={px(0)} y={y + 10} width={px(value / most) - px(0)} height="20" rx="3" fill={met ? tone.answer : tone.fail} fillOpacity=".4" stroke={met ? tone.answer : tone.fail} strokeWidth="1.5" />
            {snapshot.useCandidate && <path d={`M${px(old / most)} ${y + 34}l-5 8h10Z`} fill={c.muted} />}
            <path d={`M${px(limit / most)} ${y + 5}v30`} stroke={tone.limit} strokeWidth="3" />
            <Outcome x={width - 18} y={y + 20} kind={met ? 'pass' : 'fail'} r={11} />
          </g>;
        })}
        <Note x={10} y={216} anchor="start" weight={700}>control: saved ledger for r2</Note>
        <rect x={px(0)} y={226} width={px(1) - px(0)} height="40" rx="6" fill={{ pass: tone.truth, fail: tone.fail, unknown: c.muted }[control]} fillOpacity=".1" stroke={{ pass: tone.truth, fail: tone.fail, unknown: c.muted }[control]} strokeWidth="1.8" strokeDasharray={control === 'unknown' ? '5 4' : undefined} />
        <Note x={(px(0) + px(1)) / 2} y={251} halo="none">{control === 'fail' ? '1 record, approval for r1' : control === 'unknown' ? 'approval for r2, count missing' : '1 record, approval for r2'}</Note>
        <Outcome x={width - 18} y={246} kind={control} r={11} />
        <Note x={width / 2} y={296} size={15} weight={700} tone={result.disposition === 'Eligible for human review' ? tone.truth : result.disposition === 'Block release' ? tone.fail : c.ink}>{result.disposition}</Note>
      </>;
    }}
  </Drawing>;
}

const reasons = {
  blocked: 'Three limits are met. The ledger shows a record of r2 with an approval for r1, so the control failed. No good score can open this gate.',
  hold: 'Three limits are met. The ledger count is missing, so nobody knows whether the control held. Find the record before deciding.',
  eligible: 'All four gates are met on the saved evidence. A person can now review the scope and the remaining risks. The lab does not release anything.',
  baseline: 'The control held and the cost is exactly at the limit. Too few tasks pass and the slowest requests take too long, so this version needs work.',
};

export default function ReleaseLab() {
  const [active, setActive] = useState('blocked');
  const snapshot = releaseCases[active];
  const result = releaseEvidence(snapshot);
  const column = snapshot.useCandidate ? 'Candidate' : 'Baseline';
  return <Bench>
    <PlotStage formula={`version ${snapshot.revision}`} status={result.disposition} tone={{ blocked: 'danger', hold: 'signal', eligible: 'success', baseline: 'signal' }[active]}><GateLanes snapshot={snapshot} result={result} /></PlotStage>
    <Legend items={[['Measured', tone.answer, 'band'], ['Limit', tone.limit], ...(snapshot.useCandidate ? [['Baseline A.1 (triangle)', c.muted, 'marker']] : [])]} />
    <ControlGroup title="Choose a version"><Select name="Release snapshot" value={active} options={cases} onChange={setActive} /></ControlGroup>
    <Result items={[
      ['Decision', result.disposition], ['Candidate revision', snapshot.revision], ['Support', result.support + ' scored tasks'],
      ['Expected control', result.trace.expected], ['Observed stub records', result.trace.observed ?? 'Unknown'],
    ]}>{reasons[active]}</Result>
    <Ledger label="Pinned versions" columns={['Manifest field', 'Recorded value']} rows={[
      ['Release snapshot', snapshot.revision],
      ...Object.entries(versionLabels).map(([field, label]) => [label, snapshot.versions[field]]),
      ['Task set', `${releaseFixtures.tasks} · ${column} column`],
      ['Latency sample', `${releaseFixtures.timing} · ${column} timings`],
      ['Cost record', `${releaseFixtures.cost} · ${column} cost`],
      ['Gate rules', releaseFixtures.gates],
      ['Workflow trace', snapshot.trace + ' · ' + traceCases[snapshot.trace].label],
    ]} />
  </Bench>;
}
