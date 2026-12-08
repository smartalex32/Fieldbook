import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { SelectControl, Trace } from './LabControls.jsx';
import { multipathTrial, toneCount } from './multipath-model.js';

const toneIndices = Array.from({ length: toneCount }, (_, index) => index);

export default function MultipathLab({ initialPrefix = 2, responseOnly = false }) {
  const [delaySamples, setDelaySamples] = useState(2);
  const [echoGain, setEchoGain] = useState(0.5);
  const [prefixSamples, setPrefixSamples] = useState(initialPrefix);
  const [guard, setGuard] = useState('cyclic');
  const { actualTones, referenceTones, residual, maxResidual, usefulFraction } = multipathTrial({
    delaySamples, echoGain, prefixSamples: responseOnly ? 5 : prefixSamples, guard,
  });
  const valuesForPlot = tones => tones.map(([i, q], index) => [index, Math.hypot(i, q)]);
  const toneReadout = index => {
    const actual = Math.hypot(...actualTones[index]).toFixed(2);
    return responseOnly ? actual : actual + ' / ' + Math.hypot(...referenceTones[index]).toFixed(2);
  };
  const samples = value => value + ' samples';
  const contaminatedSample = residual.findIndex(value => value !== 0);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Echo delay" min={0} max={5} value={delaySamples} format={samples} onChange={setDelaySamples} />
      <Slider name="Echo gain (amplitude ratio)" min={0} max={1} step={0.05} value={echoGain}
        format={value => value.toFixed(2)} onChange={setEchoGain} />
      {!responseOnly && <>
        <Slider name="Guard interval length" min={0} max={5} value={prefixSamples} format={samples} onChange={setPrefixSamples} />
        <SelectControl label="Guard interval contents" value={guard} onChange={setGuard}
          options={ [['cyclic', 'Cyclic copy'], ['zeros', 'Zero padding']] } />
      </>}
    </div>
    <div aria-live="polite">
      <Metrics items={[
        [responseOnly ? 'Tone 0 gain magnitude' : 'Tone 0 actual / circular', toneReadout(0)],
        [responseOnly ? 'Tone 2 gain magnitude' : 'Tone 2 actual / circular', toneReadout(2)],
        ...(!responseOnly ? [
          ['Largest sample error', maxResidual.toFixed(2)], ['First sample with error', contaminatedSample < 0 ? 'None' : 'Index ' + contaminatedSample],
          ['Useful time', (100 * usefulFraction).toFixed(1) + '%'],
        ] : []),
      ]} />
    </div>
    <Legend items={[[ 'Received-to-sent magnitude', color.teal ], ...(!responseOnly ? [['Circular reference (dashed)', color.amber]] : [])]} />
    <Axes responsive label={responseOnly ? 'Two-path gain magnitude by tone' : 'Received-to-sent tone magnitudes compared with the circular reference'}
      xLabel="Tone index" yLabel="Magnitude" xDomain={[0, toneCount - 1]} yDomain={responseOnly ? [0, 2] : [0, 5]}
      xTicks={toneIndices} yTicks={responseOnly ? [0, 0.5, 1, 1.5, 2] : [0, 1, 2, 3, 4, 5]}>
      {(x, y) => <>
        <Trace points={valuesForPlot(actualTones)} x={x} y={y} tone={color.teal} />
        {valuesForPlot(actualTones).map(([tone, magnitude]) => <circle key={tone} cx={x(tone)} cy={y(magnitude)} r="4" fill={color.teal} />)}
        {!responseOnly && <Trace points={valuesForPlot(referenceTones)} x={x} y={y} tone={color.amber} dashed />}
      </>}
    </Axes>
    <p className="lab-caption">{responseOnly
      ? 'Each tone sees one direct copy and one delayed copy. The phase difference depends on the tone index and echo delay. This view shows only the steady tone response.'
      : 'The preceding block ends with a unit impulse. The current block has samples of 1 at index 0 and 0.5 at index 7. A cyclic guard copies the tail. A silent guard can stop the previous block from leaking in, while still losing the current block’s wrap-around contribution. Tone values show the received-to-sent magnitude ratios.'}</p>
  </div>;
}
