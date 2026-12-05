import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { percent } from './controls.jsx';
import { attentionRow } from './models.js';

export default function AttentionLab() {
  const [position, setPosition] = useState(1);
  const { weights, output } = attentionRow(position);
  return <>
    <div className="lab-controls"><Slider name="Query position" min={1} max={3} value={position} onChange={setPosition} /></div>
    <Metrics items={[
      ...weights.map((weight, index) => ['Position ' + (index + 1), index < position ? percent(weight) : 'Masked']),
      ['Mixed value', output.toFixed(2)],
    ]} />
    <p>One causal head, scores 0, ln 3 and ln 4, and scalar values 2, 6 and 10. Future positions have zero weight.</p>
  </>;
}
