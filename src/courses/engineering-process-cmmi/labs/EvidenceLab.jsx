import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import ScrollableTable from './ScrollableTable.jsx';
import { buildLedger, scopes } from './evidence-model.js';

function ReviewRecord({ row }) {
  if (row.skip) return `${row.skip.confirmedAt} signed operator note confirms release without review.`;
  if (!row.review) return 'Unavailable';
  return <>
    {row.review.revision} at {row.review.time}. Qualified independent {row.exception ? 'substitute' : 'review'}.
    {' Candidate decision: '}{row.review.decision ?? 'Unavailable'}.
    {row.exception && <>
      <br />Channel exception {row.exception.id}, {row.exception.revision}. {row.exception.state}{row.exception.time && ' at ' + row.exception.time}.
    </>}
  </>;
}

function CheckRecord({ check }) {
  if (!check) return 'Unavailable';
  if (!check.retained) return `${check.revision} at ${check.time}. Artifact expired.`;
  return `${check.revision} at ${check.time}. ${check.outcome}. Artifact retained.`;
}

export default function EvidenceLab() {
  const [scope, setScope] = useState('convenience');
  const [recordView, setRecordView] = useState('index');
  const includeRecords = recordView === 'records';
  const { rows, counts } = buildLedger(scope, includeRecords);

  return <div className="process-lab">
    <p>Use Tarn’s local rule. Before release, a qualified independent reviewer must accept the candidate and its automated check must pass on the same revision. The result must still be retrievable. An alternate review channel also needs prior approval. Each clock time is on the day of the corresponding release.</p>
    <div className="process-controls">
      <label>Release selection
        <select value={scope} onChange={event => setScope(event.target.value)}>
          {Object.entries(scopes).map(([key, option]) => <option key={key} value={key}>{option.option}</option>)}
        </select>
      </label>
      <label>Evidence view
        <select value={recordView} onChange={event => setRecordView(event.target.value)}>
          <option value="index">Index only</option>
          <option value="records">Records</option>
        </select>
      </label>
    </div>
    <p className="process-result" role="status">{scopes[scope].label} with {includeRecords ? 'corroborating records' : 'the release index only'} · {counts.Supported} supported, {counts.Unresolved} unresolved, {counts.Contradicted} contradicted.</p>
    <Metrics items={[
      ['Releases inspected', rows.length],
      ['Supported with exception', rows.filter(row => row.finding.status === 'Supported' && row.exception).length],
    ]} />
    <ScrollableTable label="Release evidence ledger">
      <thead><tr>
        <th scope="col">Release</th>
        <th scope="col">Review record</th>
        <th scope="col">Automated check</th>
        <th scope="col">Finding</th>
      </tr></thead>
      <tbody>{rows.map(row => <tr key={row.id}>
        <th scope="row">{row.id} · {row.variant}<br />{row.revision} at {row.time}</th>
        <td>{includeRecords ? <ReviewRecord row={row} /> : 'Index only'}</td>
        <td>{includeRecords ? <CheckRecord check={row.check} /> : 'Index only'}</td>
        <td><strong>{row.finding.status}</strong><br />{row.finding.reason}</td>
      </tr>)}</tbody>
    </ScrollableTable>
    <p className="lab-model-note">The convenience selection uses the first records Tarn could retrieve. All eight covers this one review window. The result describes the selected synthetic records under the local rule.</p>
  </div>;
}
