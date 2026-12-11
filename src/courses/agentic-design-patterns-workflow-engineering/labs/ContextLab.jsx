import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { selectEvidence } from './models.js';

const passages = [
  { id: 'sensor-spec@v3', tokens: 310 },
  { id: 'unit-test@b2', tokens: 190 },
  { id: 'history-note@v1', tokens: 80 },
];

export default function ContextLab() {
  const [windowTokens, setWindowTokens] = useState(1000);
  const [outputTokens, setOutputTokens] = useState(300);
  const result = selectEvidence({ windowTokens, reservedTokens: 200 + outputTokens, passages });

  return <>
    <div className="lab-controls">
      <Slider name="Context window (tokens)" min={400} max={1400} step={10} value={windowTokens} onChange={setWindowTokens} />
      <Slider name="Reserved output (tokens)" min={100} max={700} step={10} value={outputTokens} onChange={setOutputTokens} />
    </div>
    <Metrics items={[
      ['Evidence capacity', result.available + ' tokens'],
      ['Remaining', result.remaining + ' tokens'],
      ['Over budget before evidence', result.overage + ' tokens'],
    ]} />
    <ol>
      {passages.map(passage => <li key={passage.id}>
        {passage.id}, {passage.tokens} tokens. {result.selected.includes(passage) ? 'Included' : 'Withheld'}
      </li>)}
    </ol>
    <p>Instructions and the task reserve 200 tokens in total. The list is ranked in advance. The lab skips an item that exceeds available space and continues. Counts are invented and no tokenizer or model runs.</p>
  </>;
}
