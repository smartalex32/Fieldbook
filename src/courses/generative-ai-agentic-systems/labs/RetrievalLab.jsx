import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { percent, Select, Toggle } from './controls.jsx';
import { retrieve } from './models.js';

export default function RetrievalLab() {
  const [query, setQuery] = useState('exact');
  const [method, setMethod] = useState('dense');
  const [cutoff, setCutoff] = useState(1);
  const [rerank, setRerank] = useState(false);
  const { hits, recall, reciprocalRank } = retrieve(query, method, cutoff, rerank);
  const scoreLabel = { dense: 'Cosine', lexical: 'Exact match score', fusion: 'Fusion score' }[method];
  return <>
    <div className="lab-controls">
      <Select name="Query" value={query} onChange={setQuery} options={ [['exact', 'CAL-17 interval'], ['overview', 'Calibration overview (CAL-21)']]} />
      <Select name="Ranking method" value={method} onChange={setMethod} options={ [['dense', 'Dense vectors'], ['lexical', 'Exact identifier'], ['fusion', 'Rank fusion']]} />
      <Slider name="Cutoff (chunks)" min={1} max={3} value={cutoff} onChange={setCutoff} />
      <Toggle name="Rerank by identifier match" checked={rerank} onChange={setRerank} />
    </div>
    <Metrics items={ [['Recall at cutoff', percent(recall)], ['Reciprocal rank', reciprocalRank.toFixed(3)]]} />
    <ol>{hits.map(({ record, score }) => <li key={record.id}>
      <strong>{record.id} · {record.sourceId}</strong> ({scoreLabel} {score.toFixed(4)}) · {record.title}. {record.text}
    </li>)}</ol>
    <p>Uses two-dimensional hand vectors and exact identifier matching in a three-record corpus. The reranker moves matching candidates ahead and retains their original retrieval scores.</p>
  </>;
}
