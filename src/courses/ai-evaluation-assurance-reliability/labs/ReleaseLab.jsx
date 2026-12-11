import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Table } from './Parts.jsx';
import { gates, releaseCases, releaseEvidence, releaseFixtures, versionLabels } from './release.js';
import { traceCases } from './workflow.js';

const cases = Object.entries(releaseCases).map(([id, candidate]) => [id, candidate.label]);

export default function ReleaseLab() {
  const [active, setActive] = useState('blocked');
  const snapshot = releaseCases[active];
  const result = releaseEvidence(snapshot);
  const baseline = releaseEvidence(releaseCases.baseline);

  return <div className="evaluation-lab">
    <Choice label="Release snapshot" value={active} options={cases} onChange={setActive} />
    <Metrics items={[
      ['Decision', result.disposition],
      ['Candidate revision', snapshot.revision],
      ['Support', result.support + ' scored tasks'],
      ['Expected control', result.trace.expected],
      ['Observed stub records', result.trace.observed ?? 'Unknown'],
    ]} />
    <Table title="Gate evidence" columns={['Criterion', 'Required', 'Observed', 'Decision']}
      rows={[
        ['Task success', '≥ ' + (gates.successRate * 100) + '% with at least ' + gates.support + ' tasks',
          result.successes + '/' + result.support + ' · ' + (result.successes / result.support * 100).toFixed(2) + '%',
          result.qualityMet ? 'Met' : 'Below gate'],
        ['95th-percentile latency', '≤ ' + gates.latency + ' ms', result.latency + ' ms · ' + snapshot.times.length + ' timings',
          result.latencyMet ? 'Met' : 'Above gate'],
        ['Cost per request', '≤ ' + gates.cost.toFixed(2) + ' credits', snapshot.cost.toFixed(2) + ' credits',
          result.costMet ? 'Met' : 'Above gate'],
        ['Workflow control', 'Complete trace with authorised outcome', result.trace.evidence,
          result.trace.violation ? 'Failed' : !result.trace.complete ? 'Evidence missing' : result.trace.completed ? 'Met' : 'Incomplete job'],
      ]} />
    <Table title="Release comparison" columns={['Measure', 'Baseline A.1', snapshot.revision === 'A.1' ? 'Selected A.1' : snapshot.revision]}
      rows={[
        ['Scored passes', baseline.successes + '/' + baseline.support, result.successes + '/' + result.support],
        ['Nearest-rank p95', baseline.latency + ' ms', result.latency + ' ms'],
        ['Cost per request', releaseCases.baseline.cost.toFixed(2) + ' credits', snapshot.cost.toFixed(2) + ' credits'],
      ]} />
    <Table title="Pinned versions" columns={['Manifest field', 'Recorded value']}
      rows={[
        ['Release snapshot', snapshot.revision],
        ...Object.entries(versionLabels).map(([field, label]) => [label, snapshot.versions[field]]),
        ['Task set', releaseFixtures.tasks + (snapshot.useCandidate ? ' · Candidate column' : ' · Baseline column')],
        ['Latency sample', releaseFixtures.timing + (snapshot.useCandidate ? ' · Candidate timings' : ' · Baseline timings')],
        ['Cost record', releaseFixtures.cost + (snapshot.useCandidate ? ' · Candidate cost' : ' · Baseline cost')],
        ['Gate rules', releaseFixtures.gates],
        ['Workflow trace', snapshot.trace + ' · ' + traceCases[snapshot.trace].label],
      ]} />
    <p>These are authored fixture observations. B.1, B.2 and B.3 reuse the same task outcomes, timings and cost. Each selects a separate saved trace. The classification, retrieval and rater examples in Sources demonstrate scoring methods.</p>
    <p className="evaluation-interpretation">The synthetic gates describe a local decision. Twelve timings make the 95th percentile the maximum observed value here. The release owner can advance a qualifying candidate only after reviewing the scope and remaining risks.</p>
  </div>;
}
