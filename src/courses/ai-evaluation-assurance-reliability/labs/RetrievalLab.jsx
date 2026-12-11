import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { chargeLimitReference } from '../content/station-reference.js';
import { Choice, Table, rate } from './Parts.jsx';
import { auditClaims, passages, retrievalCases, retrievalMetrics } from './evidence.js';

const cases = [
  ['standard', chargeLimitReference.id + ' · Limit, referral and probe'],
  ['weakCitation', 'Correct answer, weak citation'],
  ['missing', 'Unassessed relevance'],
  ['noResults', 'No retrieved passages'],
];

export default function RetrievalLab({ initialCutoff = 3, showClaims = true }) {
  const [cutoff, setCutoff] = useState(Number.isInteger(initialCutoff) && initialCutoff >= 1 && initialCutoff <= 4
    ? initialCutoff : 3);
  const [selected, setSelected] = useState('standard');
  const task = retrievalCases[selected];
  const result = retrievalMetrics(task.ranked, task.relevant, cutoff);
  const audit = auditClaims(task);
  const unassessed = result.known === null;

  return <div className="evaluation-lab">
    <div className="evaluation-controls">
      <Slider name="Rank cutoff" value={cutoff} min={1} max={4}
        format={value => value + ' slots'} onChange={setCutoff} />
      <Choice label="Station question" options={showClaims ? cases : cases.filter(([id]) => id !== 'weakCitation')} value={selected} onChange={setSelected} />
    </div>
    <p>{task.id && <strong>{task.id} · </strong>}<strong>{task.prompt}</strong></p>
    {task.rubric && <p>Reference {task.rubric} · Relevant passages {task.relevant.map(id => passages[id].source).join(' and ')}.</p>}
    <Metrics items={[
      ['Returned / slots', result.returned + '/' + cutoff],
      ['Precision at cutoff', unassessed ? 'Undefined · unassessed' : rate(result.precision, result.hits, cutoff)],
      ['Recall at cutoff', unassessed ? 'Undefined · unassessed' : rate(result.recall, result.hits, result.known)],
      ['Reciprocal rank', result.reciprocalRank === null ? 'Undefined' : result.reciprocalRank.toFixed(3)],
    ]} />
    {unassessed && <p role="status">Relevance for this request has not been assessed. The ranking supplies no retrieval score.</p>}
    <div className="evaluation-panels">
      <section aria-label="Retrieved passages">
        <h3>Retrieved passages</h3>
        {result.shown.length ? <ol className="evaluation-list">{result.shown.map((id, index) => <li key={id}>
          <strong>{index + 1} · {passages[id].source}</strong>
          <span>{passages[id].status} · {unassessed ? 'Relevance unassessed'
            : task.relevant.includes(id) ? 'Relevant' : 'Outside reference set'}</span>
          <span>{passages[id].excerpt}</span>
        </li>)}</ol> : <p role="status">No passages returned. The reference set still contains the current limit.</p>}
      </section>
      {showClaims && <section aria-label="Saved answer claim ledger">
        <h3>Saved answer claim ledger</h3>
        {audit.claims.length ? <ul className="evaluation-list">{audit.claims.map(row => <li key={row.facet}>
          <strong>{row.text}</strong>
          <span>Fact check · {row.truth}</span>
          <span>Presented evidence · {row.label}</span>
          <span>Citation · {row.citation ? passages[row.citation].source : 'Absent'}</span>
        </li>)}</ul> : <p>No substantive claims in the saved response.{selected === 'missing' && ' The reference remains unresolved.'}</p>}
      </section>}
    </div>
    {showClaims && <Metrics items={[
      ['Factual accuracy', rate(audit.factualAccuracy, audit.confirmed, audit.resolved)],
      ['Unresolved facts', audit.claims.length - audit.resolved],
      ['Claim support', rate(audit.groundedRate, audit.supported, audit.claims.length)],
      ['Citation accuracy', rate(audit.citationAccuracy, audit.correct, audit.cited)],
      ['Required facets covered', rate(audit.facetCoverage, audit.facets, audit.required)],
    ]} />}
    {showClaims && audit.requiredFacets.length > 0 && <Table title="Required facts" columns={['Facet', 'Saved answer']}
      rows={audit.requiredFacets.map(([facet, status]) => [chargeLimitReference.facets[facet].label, status])} />}
    <p className="evaluation-interpretation">The ranking is fixed. Unfilled slots at the chosen cutoff count as misses.{showClaims && ' Changing the cutoff leaves the saved answer and its scoring unchanged.'}</p>
  </div>;
}
