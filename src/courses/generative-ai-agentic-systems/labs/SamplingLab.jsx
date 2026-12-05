import React, { useState } from 'react';
import { Axes, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { percent } from './controls.jsx';
import { sampleContinuation } from './models.js';

export default function SamplingLab() {
  const [temperature, setTemperature] = useState(1);
  const [k, setK] = useState(3);
  const [p, setP] = useState(1);
  const [draw, setDraw] = useState(0.7);
  const { candidates, weights, selected } = sampleContinuation(temperature, k, p, draw);
  return <>
    <div className="lab-controls">
      <Slider name="Temperature" min={0.1} max={2} step={0.1} value={temperature} onChange={setTemperature} />
      <Slider name="Top-k (tokens)" min={1} max={3} value={k} onChange={setK} />
      <Slider name="Nucleus threshold" min={0.1} max={1} step={0.05} value={p} onChange={setP} />
      <Slider name="Fixed draw" min={0} max={0.99} step={0.01} value={draw} onChange={setDraw} />
    </div>
    <Axes label="Retained probability for the three ranked tokens" xLabel="Token rank" yLabel="Probability"
      xTicks={[1, 2, 3]} yTicks={[0, 0.5, 1]} xDomain={[0.5, 3.5]} yDomain={[0, 1]} responsive>
      {(x, y) => weights.map((weight, index) => <rect key={index} x={x(index + 1) - 16} y={y(weight)}
        width={32} height={y(0) - y(weight)} fill={color.lime} />)}
    </Axes>
    <Metrics items={[...candidates.map((name, index) => [name, percent(weights[index])]), ['Selected token', selected]]} />
    <p>Fixed logits for one decode step. The model applies temperature, top-k and then top-p, with normalisation after each filter.</p>
  </>;
}
