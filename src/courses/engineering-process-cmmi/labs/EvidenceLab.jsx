import React, { useState } from 'react';
import { c, Drawing, Mark, Note, Pick, PlotStage, ProjectLab, ScrollableTable, Status, tone } from './parts.jsx';
import { buildLedger, recordMarks, scopes } from './evidence-model.js';

const marks = { Supported: 'yes', Unresolved: 'open', Contradicted: 'no' };
const everyId = buildLedger('all', false).rows.map(row => row.id);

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

function Board({ rows, includeRecords }) {
  return <Drawing height={186} maxWidth={620} label={rows.map(row => `Release ${row.id}: ${row.finding.status.toLowerCase()}.`).join(' ')}>{width => {
    const gap = (width - 76) / 8;
    const r = Math.min(11, gap / 2 - 2);
    return <>{[['review', 62], ['check', 98], ['finding', 154]].map(([name, y]) => <Mark key={name} x={8} y={y + 5} anchor="start" weight={name === 'finding' ? 700 : 600}>{name}</Mark>)}<path d={`M8 126H${width - 8}`} stroke={c.line} />
      {everyId.map((id, index) => { const x = 70 + gap * (index + 0.5); const row = rows.find(item => item.id === id); const seen = row && includeRecords ? recordMarks(row) : { review: 'open', check: 'open' }; return <g key={id}>{row && <rect x={x - gap / 2 + 1} y="10" width={gap - 2} height="166" rx="5" fill={tone.work} fillOpacity=".09" />}<Mark x={x} y={32} mono halo="none" color={row ? c.ink : c.muted}>{id}</Mark>{row ? <><Status x={x} y={62} is={seen.review} r={r} /><Status x={x} y={98} is={seen.check} r={r} /><Status x={x} y={154} is={marks[row.finding.status]} r={r} /></> : <path d={`M${x - 4} 98H${x + 4}M${x - 4} 62H${x + 4}M${x - 4} 154H${x + 4}`} stroke={c.muted} strokeWidth="1.6" />}</g>; })}</>;
  }}</Drawing>;
}

export default function EvidenceLab() {
  const [scope, setScope] = useState('convenience');
  const [recordView, setRecordView] = useState('index');
  const includeRecords = recordView === 'records';
  const { rows, counts } = buildLedger(scope, includeRecords);
  const result = !includeRecords ? 'The index only says that these releases exist. Nothing about the rule is known yet.'
    : scope === 'convenience' ? 'All four look fine. They are also the four that were easiest to find.'
      : scope === 'all' ? 'Half of the eight are supported. One broke the rule, and three cannot be judged yet.'
        : 'Two of the four higher-risk releases are supported. The skipped review was routine work, so this choice does not show it.';

  return <div className="process-lab"><ProjectLab result={result}
    items={[['Releases inspected', rows.length], ['Supported with exception', rows.filter(row => row.finding.status === 'Supported' && row.exception).length]]}
    caption="A tick is supported, a question mark is unresolved and a cross is contradicted. A dash was not selected. The records are invented, and each time is on the day of that release.">
    <p className="process-rule">Tarn’s rule: before release, a qualified independent reviewer accepts the revision and an automated check passes on that same revision. The check result can still be opened. Another review channel needs approval first.</p>
    <PlotStage formula="What the records show" status={`${counts.Supported} of ${rows.length} supported`} tone={counts.Contradicted ? 'warning' : 'primary'}>
      <Board rows={rows} includeRecords={includeRecords} />
    </PlotStage>
    <div className="process-controls">
      <Pick name="Release selection" value={scope} options={Object.entries(scopes).map(([key, option]) => [key, option.option])} onChange={setScope} />
      <Pick name="Evidence view" value={recordView} options={[['index', 'Index only'], ['records', 'Records']]} onChange={setRecordView} />
    </div>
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
    <p className="process-result" role="status">{scopes[scope].label} with {includeRecords ? 'corroborating records' : 'the release index only'} · {counts.Supported} supported, {counts.Unresolved} unresolved, {counts.Contradicted} contradicted.</p>
  </ProjectLab></div>;
}
