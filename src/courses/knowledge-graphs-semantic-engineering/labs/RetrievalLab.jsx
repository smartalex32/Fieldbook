import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { ExactTable, Select } from './views.jsx';
import { retrievalDefaults, retrievalState } from './retrieval-model.js';

const fraction = (value, numerator, denominator) =>
  value === null ? 'Unavailable' : `${numerator}/${denominator} = ${value.toFixed(2)}`;

export default function RetrievalLab() {
  const [method, setMethod] = useState(retrievalDefaults.method);
  const [k, setK] = useState(retrievalDefaults.k);
  const [question, setQuestion] = useState(retrievalDefaults.question);
  const { results, metrics, answerable } = retrievalState({ method, k, question });
  const returned = new Set(results.map(result => result.id));
  const firstHit = results.findIndex(result => result.relevant) + 1;
  return <div className="kg-lab">
    <div className="kg-controls">
      <Select label="Question" value={question} onChange={setQuestion}
        choices={[['current', 'Current evidence'], ['unrecorded', 'Unrecorded requirement']]} />
      <Select label="Retrieval method" value={method} onChange={setMethod}
        choices={[['lexical', 'Lexical'], ['embedding', 'Embedding similarity'], ['graph', 'Graph-assisted']]} />
      <Slider name="Top k" value={k} onChange={setK} min={1} max={3} format={value => value + ' passages'} />
    </div>
    <p>{answerable ? 'Did Pump17 meet the current minimum measured flow for R-17?' : 'Did Pump17 meet the measured flow for the unrecorded requirement R-99?'}</p>
    <Metrics items={[
      ['Returned passages', metrics.returned],
      ['Precision', fraction(metrics.precision, metrics.hits, metrics.returned)],
      ['Recall', fraction(metrics.recall, metrics.hits, metrics.relevant)],
      ['Reciprocal rank', metrics.reciprocalRank === null ? 'Unavailable'
        : firstHit ? fraction(metrics.reciprocalRank, 1, firstHit) : '0 · no relevant hit'],
    ]} />
    {answerable ? <div className="kg-comparison">
      <div className="kg-graph-content">
        <h3>Ranked passages</h3>
        {results.map((doc, index) => <article className="kg-passage" key={doc.id}>
          <p><strong>{index + 1}. {doc.id} · {doc.name}</strong></p>
          <p>{doc.revision} · {doc.relevant ? 'Relevant' : 'Judged irrelevant'}</p>
          <p>{doc.passage}</p>
        </article>)}
      </div>
      <div className="kg-graph-content">
        <h3>Fixed draft and citation audit</h3>
        <p className="kg-note">“R-17 requires at least 0.40 L/s [A]. The measured result was 0.46 L/s [B].”</p>
        <p><strong>A · minimum flow.</strong> {returned.has('A') ? 'Returned. Supports the stated minimum.' : 'Absent from this run. The required citation is unavailable.'}</p>
        <p><strong>B · measured flow.</strong> {returned.has('B') ? 'Returned. It records 0.43 L/s, so the claim is unsupported.' : 'Absent from this run. The required citation is unavailable.'}</p>
        <p>This draft is fixed for comparison. Its claims stay the same when the ranking changes.</p>
      </div>
    </div> : <p className="kg-note" role="status">Abstain. This fixture contains no requirement record or judged evidence for R-99.</p>}
    {answerable && <ExactTable title="Rank and evidence scores"
      columns={['Rank', 'Passage', 'Revision', 'Lexical matches', 'Cosine', 'Judgment']}
      rows={results.map((doc, index) => [
        doc.id, index + 1, doc.id + ' · ' + doc.name, doc.revision, doc.lexical,
        doc.cosine.toFixed(2), doc.relevant ? 'Relevant' : 'Judged irrelevant',
      ])} />}
    <p>Lexical counts and vector coordinates are synthetic. Graph-assisted ranking starts at A, follows one current test-evidence link to B, and fills remaining places in embedding order. There is no model call.</p>
  </div>;
}
