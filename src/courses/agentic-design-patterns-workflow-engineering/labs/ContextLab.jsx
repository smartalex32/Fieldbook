import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { handoffTokens, selectEvidence } from './models.js';

const passages = [
  { id: 'sensor-spec@v3', tokens: 310 },
  { id: 'unit-test@b2', tokens: 190 },
  { id: 'history-note@v1', tokens: 80 },
];

export default function ContextLab() {
  const [windowTokens, setWindowTokens] = useState(1000);
  const [outputTokens, setOutputTokens] = useState(300);
  const [turns, setTurns] = useState(0);
  const [fullTranscript, setFullTranscript] = useState(false);
  const history = handoffTokens({ turns, fullTranscript });
  const result = selectEvidence({ windowTokens, reservedTokens: 200 + outputTokens + history, passages });

  const used = windowTokens - result.remaining + result.overage;
  return <div className="extra-lab">
    <p className="lab-caption">Synthetic context accounting</p>
    <div className="lab-controls">
      <Slider name="Context window (tokens)" min={400} max={1400} step={10} value={windowTokens} onChange={setWindowTokens} />
      <Slider name="Reserved output (tokens)" min={100} max={700} step={10} value={outputTokens} onChange={setOutputTokens} />
      <Slider name="Earlier handoffs" min={0} max={8} value={turns} onChange={setTurns} />
      <label className="lab-toggle"><input type="checkbox" checked={fullTranscript} onChange={event => setFullTranscript(event.target.checked)} /> Forward the full transcript</label>
    </div>
    <label className="lab-control extra-control"><span>Window use <output>{used} of {windowTokens} tokens</output></span>
      <meter aria-label="Used context capacity" min={0} max={windowTokens} value={Math.min(used, windowTokens)} />
    </label>
    <Metrics items={[
      ['Evidence capacity', result.available + ' tokens'],
      ['Prior handoffs', history + ' tokens'],
      ['Remaining', result.remaining + ' tokens'],
      ['Over budget before evidence', result.overage + ' tokens'],
    ]} />
    <ol>
      {passages.map(passage => <li key={passage.id}>
        {passage.id}, {passage.tokens} tokens. {result.selected.includes(passage) ? 'Included' : 'Withheld'}
      </li>)}
    </ol>
    <p>Instructions and the task reserve 200 tokens in total. The list is ranked in advance. A full transcript adds 140 tokens per earlier handoff. The compact handoff replaces earlier records with a 60-token summary and links. Read the original records when the summary omits a detail. The lab skips a passage that exceeds available space. All token counts are invented.</p>
  </div>;
}
