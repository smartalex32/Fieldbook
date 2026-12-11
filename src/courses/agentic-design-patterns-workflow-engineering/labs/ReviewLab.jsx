import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { fixtureTrace, integrationDecision } from './models.js';

export default function ReviewLab() {
  const [latest, setLatest] = useState(false);
  const [newTest, setNewTest] = useState(false);
  const [newApproval, setNewApproval] = useState(false);
  const [testsPassed, setTestsPassed] = useState(true);
  const [sharedTarget, setSharedTarget] = useState(false);
  const [request, setRequest] = useState('read-fixture');
  const [spanIndex, setSpanIndex] = useState(1);
  const revision = latest ? 'B' : 'A';
  const approvedRevision = newApproval ? 'B' : 'A';
  const verifiedRevision = newTest ? 'B' : 'A';
  const target = sharedTarget ? 'shared' : 'practice';
  const result = integrationDecision({ revision, approvedRevision, verifiedRevision, testsPassed, target, approvedTarget: 'practice', approvedAction: 'integrate' });
  const spans = fixtureTrace(request);
  const span = spans[spanIndex - 1];

  return <div className="extra-lab">
    <p className="lab-caption">Synthetic evidence, approval decisions and a tool execution trace</p>
    <div className="lab-controls">
      <label className="lab-toggle"><input type="checkbox" checked={latest} onChange={event => setLatest(event.target.checked)} /> Select proposed revision B</label>
      <label className="lab-toggle"><input type="checkbox" checked={newTest} onChange={event => setNewTest(event.target.checked)} /> Use test for revision B</label>
      <label className="lab-toggle"><input type="checkbox" checked={newApproval} onChange={event => setNewApproval(event.target.checked)} /> Use approval for revision B</label>
      <label className="lab-toggle"><input type="checkbox" checked={testsPassed} onChange={event => setTestsPassed(event.target.checked)} /> Test passed</label>
      <label className="lab-toggle"><input type="checkbox" checked={sharedTarget} onChange={event => setSharedTarget(event.target.checked)} /> Select shared branch</label>
    </div>
    <Metrics items={[[ 'Proposed revision', revision], ['Tested revision', verifiedRevision], ['Approved revision', approvedRevision], ['Requested target', target], ['Required action', result]]} />
    <p>The approval always applies to integration into the practice branch. The rule checks the test outcome, identities, action and target. Real approval also names a responsible person and an expiry when needed.</p>
    <div className="lab-controls">
      <label className="lab-control extra-control">
        Fixture request
        <select value={request} onChange={event => { setRequest(event.target.value); setSpanIndex(1); }}>
          <option value="read-fixture">Read fixture</option>
          <option value="omitted-id">Missing fixture identifier</option>
          <option value="write-status">Change review status</option>
        </select>
      </label>
      <Slider name="Trace operation" min={1} max={spans.length} value={spanIndex} onChange={setSpanIndex} />
    </div>
    <Axes label="Recorded operations with a policy check before fixture access" xLabel="Elapsed time (s)" yLabel="Operation"
      xDomain={[0, 5]} xTicks={[0, 1, 2, 3, 4, 5]} yDomain={[0.5, 3.5]} yTicks={[1, 2, 3]} responsive>
      {(x, y) => spans.map(({ name, start, end }, index) => (
        <rect key={name} x={x(start)} y={y(index + 1) - 7} width={x(end) - x(start)} height="14"
          fill={index + 1 === spanIndex ? color.lime : color.teal} stroke="var(--text)" strokeDasharray={index + 1 === spanIndex ? '4 2' : undefined} />
      ))}
    </Axes>
    <Metrics items={[[ 'Operation', span.name], ['Elapsed', (span.end - span.start) + ' s'], ['Recorded outcome', span.outcome]]} />
    <p>The trace uses fixed durations and a synthetic read-only tool. When validation or authorization denies the request, the trace ends before the tool call. Use the operation control to inspect the evidence behind each plotted bar.</p>
  </div>;
}
