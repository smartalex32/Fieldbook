import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, tone } from '../../drawing.jsx';
import { fixed, magnitude, MlLab, StepSlider } from '../parts.jsx';
import { h100, roofline } from './operations-models.js';

const batches = Array.from({ length: 11 }, (_, power) => 2 ** power);
const corner = h100.compute / h100.bandwidth;
const log = Math.log10;
const milliseconds = value => `${magnitude(value)} ms`;

export default function RooflineLab() {
  const [parameterBillions, setParameterBillions] = useState(8);
  const [bits, setBits] = useState(16);
  const [batch, setBatch] = useState(1);
  const result = roofline({ parameterBillions, bits, batch });
  const longest = Math.max(result.readingMs, result.calculatingMs);
  const ratio = longest / Math.min(result.readingMs, result.calculatingMs);

  return <MlLab
    message={result.memoryBound
      ? `Reading the weights takes ${ratio < 10 ? fixed(ratio, 1) : Math.round(ratio)} times as long as the arithmetic. Smaller weights or more requests at once would help.`
      : `The arithmetic takes ${ratio < 10 ? fixed(ratio, 1) : Math.round(ratio)} times as long as reading the weights. Smaller weights no longer make it faster.`}
    metrics={[
      ['Weights in memory', `${fixed(result.weightGB, 1)} GB`],
      ['Calculations per byte read', fixed(result.intensity, 0)],
      ['Time per token, at least', milliseconds(result.latencyMs)],
      ['Tokens a second, all requests', `at most ${Math.round(result.throughput).toLocaleString('en-GB')}`],
    ]}
    caption={`Peak rates of ${h100.compute} trillion calculations and ${h100.bandwidth} TB read per second, as in the lesson. Real speeds are lower. The model leaves out the key/value cache, which adds reading for every request, and it assumes reading and arithmetic overlap perfectly.`}>
    <StagePair>
      <PlotStage formula="speed under two limits" status={result.memoryBound ? 'Waiting for data' : 'Calculating'} tone={result.memoryBound ? 'primary' : 'warning'}>
        <Drawing height={270} maxWidth={440} label={`At ${fixed(result.intensity, 0)} calculations per byte, the speed limit is ${Math.round(result.tflops)} trillion calculations a second. The corner is at ${Math.round(corner)}.`}>
          {width => <Chart box={[52, 32, width - 16, 216]} xDomain={[-0.2, 3.8]} yDomain={[0, 3.3]} xTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1,000']]} yTicks={[[0, '1'], [1, '10'], [2, '100'], [3, '1,000']]} xLabel="calculations per byte read" yLabel="trillion calculations a second">
            {(x, y) => <>
              <Curve points={[[-0.2, log(h100.bandwidth) - 0.2], [log(corner), log(h100.compute)]]} x={x} y={y} stroke={tone.data} width={3} />
              <Curve points={[[log(corner), log(h100.compute)], [3.8, log(h100.compute)]]} x={x} y={y} stroke={tone.limit} width={3} />
              {batches.map(size => { const point = roofline({ parameterBillions, bits, batch: size }); return <circle key={size} cx={x(log(point.intensity))} cy={y(log(point.tflops))} r="3.4" fill={c.plot} stroke={tone.model} strokeWidth="1.6" />; })}
              <circle cx={x(log(result.intensity))} cy={y(log(result.tflops))} r="8" fill={tone.model} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="time for one token each" status={milliseconds(result.latencyMs)}>
        <Drawing height={270} maxWidth={440} label={`Reading the weights takes ${milliseconds(result.readingMs)} and calculating takes ${milliseconds(result.calculatingMs)}.`}>
          {width => {
            const scale = (width - 24) / longest;
            return <>{[['read the weights', result.readingMs, tone.data], ['calculate', result.calculatingMs, tone.limit]].map(([name, value, colour], index) => <g key={name}>
              <Label x={12} y={42 + index * 100} anchor="start" size={13}>{name}</Label>
              <Label x={width - 12} y={42 + index * 100} anchor="end" size={13} mono tone={colour}>{milliseconds(value)}</Label>
              <rect x="12" y={54 + index * 100} width={Math.max(2, value * scale)} height="38" rx="3" fill={colour} fillOpacity=".45" stroke={colour} strokeWidth="1.6" />
            </g>)}
            <Label x={12} y={232} anchor="start" size={13} tone={c.muted}>the longer bar sets the time per token</Label></>;
          }}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Limited by reading', tone.data], ['Limited by arithmetic', tone.limit], ['Your setting; rings show other batch sizes', tone.model, 'marker']]} />
    <ControlGroup title="Model and load">
      <Segmented label="Weight format" value={bits} options={[[16, '16-bit'], [8, '8-bit'], [4, '4-bit']]} onChange={setBits} />
      <StepSlider name="Requests answered together" values={batches} value={batch} format={value => value.toLocaleString('en-GB')} onChange={setBatch} />
      <Slider name="Model parameters" value={parameterBillions} min={3} max={70} format={value => `${value} billion`} onChange={setParameterBillions} />
    </ControlGroup>
  </MlLab>;
}
