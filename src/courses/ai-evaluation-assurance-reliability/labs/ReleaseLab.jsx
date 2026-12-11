import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Choice, Table } from './Parts.jsx';
import { gates, releaseCases, releaseEvidence } from './release.js';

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
    <Table title="Pinned versions" columns={['Artifact', 'Version']}
      rows={Object.entries(snapshot.versions)} />
    <p className="evaluation-interpretation">The synthetic gates describe a local decision. Twelve timings make the 95th percentile the maximum observed value here. The release owner can advance a qualifying candidate only after reviewing the scope and remaining risks.</p>
  </div>;
}
