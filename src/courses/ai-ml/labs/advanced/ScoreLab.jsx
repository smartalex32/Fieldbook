import React, { useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage } from '../../../../components/lab/LabBench.jsx';
import { Legend } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent, StepSlider } from '../parts.jsx';
import { attentionDraws, attentionSpread } from './neural-models.js';

const keyTicks = Array.from({ length: 8 }, (_, index) => index + 1);

export default function ScoreLab() {
  const [dimension, setDimension] = useState(64);
  const [scaled, setScaled] = useState(false);
  const { scores, weights, entropy, slope } = attentionSpread(dimension, scaled);
  const spread = scaled ? 1 : Math.sqrt(dimension);
  const largest = weights[0];
  return <MlLab
    message={largest > 0.85 ? `The best key takes ${percent(largest)} of the attention on average. The other keys barely count, and small score changes now teach the model much less.`
      : largest > 0.6 ? `The best key takes ${percent(largest)} of the attention on average, and the other seven share the rest.`
        : `The best key leads with ${percent(largest)} on average, but the other keys still have a say.`}
    metrics={[
      ['Typical spread of the scores', '±' + fixed(spread, 1)],
      ['Share of the best key', percent(largest, 1)],
      ['Entropy of the shares', fixed(entropy) + ' nats'],
      ['Size of the softmax slopes', slope < 0.0005 ? 'below 0.001' : fixed(slope, 3)],
    ]}
    caption={`Every number is an average over the same ${attentionDraws} random draws of one query and eight keys. Each draw puts its keys in order of score first, so the first bar is always the winner. A single draw can be more or less extreme. Slope size is the Frobenius norm of the softmax Jacobian.`}>
    <PlotStage formula="scores, then shares" status={scaled ? 'Divided by √d' : 'Raw scores'} tone={scaled ? 'success' : 'signal'}>
      <Drawing height={372} maxWidth={680} label={`Average scores of eight keys in order, with a typical spread of ${fixed(spread, 1)}. The best key has ${percent(largest)} of the attention.`}>
        {width => <>
          <Chart box={[40, 32, width - 8, 166]} xDomain={[0.5, 8.5]} yDomain={[-36, 36]} yTicks={[-30, -15, 0, 15, 30]} yLabel={scaled ? 'score ÷ √d' : 'score'}>
            {(x, y) => <>
              <rect x={x(0.5)} y={y(spread)} width={x(8.5) - x(0.5)} height={y(-spread) - y(spread)} fill={tone.limit} fillOpacity=".22" />
              {scores.map((score, index) => <rect key={index} x={x(index + 0.7)} y={Math.min(y(score), y(0)) - 1} width={x(0.6) - x(0)} height={Math.abs(y(score) - y(0)) + 2} fill={tone.data} fillOpacity=".6" stroke={tone.data} />)}
              <Wire d={`M${x(0.5)} ${y(0)}H${x(8.5)}`} tone={c.ink} width={1.4} />
            </>}
          </Chart>
          <Label x={(40 + width) / 2} y={188} size={13} tone={tone.model}>softmax turns scores into shares</Label>
          <Chart box={[40, 226, width - 8, 330]} xDomain={[0.5, 8.5]} yDomain={[0, 118]} xTicks={keyTicks} yTicks={[0, 50, 100]} xLabel="key, from highest score to lowest" yLabel="share of attention (%)">
            {(x, y) => weights.map((weight, index) => <g key={index}>
              <rect x={x(index + 0.7)} y={y(100 * weight)} width={x(0.6) - x(0)} height={y(0) - y(100 * weight)} fill={tone.model} fillOpacity=".55" stroke={tone.model} />
              <Label x={x(index + 1)} y={y(100 * weight) - 4} size={13} mono>{Math.round(100 * weight)}</Label>
            </g>)}
          </Chart>
        </>}
      </Drawing>
    </PlotStage>
    <Legend items={[['Score for one key', tone.data, 'band'], ['Typical spread', tone.limit, 'band'], ['Share of attention', tone.model, 'band']]} />
    <ControlGroup title="Query and keys">
      <StepSlider name="Numbers in each key, d" values={[4, 8, 16, 32, 64, 128, 256]} value={dimension} onChange={setDimension} />
    </ControlGroup>
    <ChipToggle label="Divide scores by √d" checked={scaled} onChange={setScaled} />
  </MlLab>;
}
