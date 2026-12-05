import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { contextBudget } from './models.js';

export default function ContextLab() {
  const [history, setHistory] = useState(512);
  const [reserve, setReserve] = useState(768);
  const { evidence, overage } = contextBudget(4096, 384, history, reserve);
  return <>
    <div className="lab-controls">
      <Slider name="Selected history (tokens)" min={0} max={4096} step={128} value={history} onChange={setHistory} />
      <Slider name="Reserved output (tokens)" min={128} max={1536} step={128} value={reserve} onChange={setReserve} />
    </div>
    <Metrics items={[['Evidence capacity', evidence + ' tokens'], ['Overage before evidence', overage + ' tokens']]} />
    <p>One shared 4,096-token window and a fixed 384-token request. Evidence must fit in the remaining space.</p>
  </>;
}
