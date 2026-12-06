import React, { useState } from 'react';
import { Metrics } from '../../../components/lab/PlotKit.jsx';
import { Select } from './controls.jsx';
import { tokenise } from './models.js';

export default function TokenLab() {
  const [sample, setSample] = useState('CAL-17 café');
  const [mode, setMode] = useState('pieces');
  const tokens = tokenise(sample, mode);
  return <>
    <div className="lab-controls">
      <Select name="Sample text" value={sample} onChange={setSample} options={[['CAL-17 café', 'CAL-17 café'], ['café', 'café'], ['', 'Empty text'], ['温度', '温度']]} />
      <Select name="Segmentation" value={mode} onChange={setMode} options={ [['pieces', 'Vocabulary with byte fallback'], ['bytes', 'UTF-8 bytes']]} />
    </div>
    <Metrics items={ [['Token count', tokens.length]]} />
    {tokens.length > 0 && <ol>{tokens.map(({ label, id }, index) => <li key={index}>{label} · ID {id}</li>)}</ol>}
    <p>The tiny vocabulary contains two words and a space. Real tokenisers learn many pieces and may add message framing.</p>
  </>;
}
