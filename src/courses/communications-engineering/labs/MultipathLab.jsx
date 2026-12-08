import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { Trace } from './LabControls.jsx';
import { multipathTrial, toneCount } from './multipath-model.js';

const toneIndices = Array.from({ length: toneCount }, (_, index) => index);

export default function MultipathLab({ initialPrefix = 2 }) {
  const [delaySamples, setDelaySamples] = useState(2);
  const [echoGain, setEchoGain] = useState(0.5);
  const [prefixSamples, setPrefixSamples] = useState(initialPrefix);
  const { actualTones, referenceTones, residual, maxResidual, usefulFraction } = multipathTrial({ delaySamples, echoGain, prefixSamples });
  const atZero = Math.hypot(...referenceTones[0]);
  const atTwo = Math.hypot(...referenceTones[2]);
  const valuesForPlot = tones => tones.map(([i, q], index) => [index, Math.hypot(i, q)]);
  const samples = value => value + ' samples';
  const contaminatedSample = residual.findIndex(value => value !== 0);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Echo delay" min={0} max={5} value={delaySamples} format={samples} onChange={setDelaySamples} />
      <Slider name="Echo gain (amplitude ratio)" min={0} max={1} step={0.05} value={echoGain}
        format={value => value.toFixed(2)} onChange={setEchoGain} />
      <Slider name="Cyclic prefix length" min={0} max={5} value={prefixSamples} format={samples} onChange={setPrefixSamples} />
    </div>
    <div aria-live="polite">
      <Metrics items={[
        ['Circular gain magnitude, tone 0', atZero.toFixed(2)], ['Circular gain magnitude, tone 2', atTwo.toFixed(2)],
        ['Largest sample error', maxResidual.toFixed(2)], ['First sample with error', contaminatedSample < 0 ? 'None' : 'Index ' + contaminatedSample],
        ['Useful time', (100 * usefulFraction).toFixed(1) + '%'],
      ]} />
    </div>
    <Legend items={[[ 'Actual tone magnitude', color.teal ], [ 'Circular reference (dashed)', color.amber ]]} />
    <Axes responsive label="Received tone magnitudes compared with ideal circular convolution" xLabel="Tone index" yLabel="Magnitude"
      xDomain={[0, toneCount - 1]} yDomain={[0, 3]} xTicks={toneIndices} yTicks={[0, 1, 2, 3]}>
      {(x, y) => <>
        <Trace points={valuesForPlot(actualTones)} x={x} y={y} tone={color.teal} />
        {valuesForPlot(actualTones).map(([tone, magnitude]) => <circle key={tone} cx={x(tone)} cy={y(magnitude)} r="4" fill={color.teal} />)}
        <Trace points={valuesForPlot(referenceTones)} x={x} y={y} tone={color.amber} dashed />
      </>}
    </Axes>
    <p className="lab-caption">The preceding block has an impulse at index 7, and the current eight-sample block starts with an impulse at index 0. The channel adds one delayed replica in ideal timing with no noise. Each block has the selected prefix. Sample error compares the retained block with direct circular convolution, even if tone magnitudes coincide.</p>
  </div>;
}
