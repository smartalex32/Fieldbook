import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, magnitude, MlLab, StepSlider } from '../parts.jsx';
import { lossFloor, scalingLoss, scalingOptimum } from './generative-models.js';

const sizes = [0.5, 1, 2, 3, 5, 7, 10, 15, 20, 30, 50, 70];
const billions = value => value >= 1000 ? fixed(value / 1000, 1) + ' trillion' : fixed(value, value < 10 ? 1 : 0) + ' billion';

export default function BudgetLab() {
  const [gpus, setGpus] = useState(64);
  const [days, setDays] = useState(14);
  const [efficiency, setEfficiency] = useState(40);
  const [size, setSize] = useState(30);
  const compute = gpus * 989e12 * efficiency / 100 * days * 86400;
  const chosen = scalingLoss(size * 1e9, compute);
  const bestSize = scalingOptimum(compute) / 1e9;
  const best = scalingLoss(bestSize * 1e9, compute);
  const each = chosen.tokens / (size * 1e9);
  const gap = chosen.loss - best.loss;
  const top = chosen.loss - lossFloor > 0.6 ? 2.1 : 0.6;
  const ceiling = Math.max(3, Math.ceil((chosen.loss + 0.05) * 2) / 2);
  const curve = sample(power => scalingLoss(10 ** power * 1e9, compute).loss, -0.4, 2, 90);
  return <MlLab
    message={gap < 0.004 ? 'This split is close to the best that the fitted law predicts for the budget.'
      : size > bestSize ? 'The model is too large for this budget. It leaves money for too few training tokens, so the “too little data” part grows.'
        : 'The model is too small for this budget. More tokens cannot make up for the “too small” part.'}
    metrics={[
      ['Training budget', magnitude(compute) + ' operations'],
      ['Tokens you can afford', billions(chosen.tokens / 1e9)],
      ['Tokens for each parameter', each < 0.1 ? 'below 0.1' : each < 100 ? fixed(each, 1) : Math.round(each).toLocaleString('en-GB')],
      ['Predicted loss', fixed(chosen.loss, 3) + ' nats'],
      ['Predicted perplexity', fixed(Math.exp(chosen.loss), 1)],
      ['Best model size', billions(bestSize)],
    ]}
    caption="Uses the law fitted by Hoffmann et al. (2022) for one kind of model and data, so treat other settings as a rough guide. That law has a floor of 1.69 nats that no budget removes. Each processor is taken as 989 trillion operations per second at its peak.">
    <StagePair>
      <PlotStage formula="where the loss comes from" status={`${gap < 0.0005 ? '+0.000' : '+' + fixed(gap, 3)} nats`} tone={gap < 0.004 ? 'success' : 'signal'}>
        <Drawing height={300} maxWidth={440} label={`Loss of ${fixed(chosen.loss)} for ${size} billion parameters, compared with ${fixed(best.loss)} for the best split.`}>
          {width => <Chart box={[40, 32, width - 8, 262]} xDomain={[0, 2]} yDomain={[0, top]} xTicks={[[0.5, 'your split'], [1.5, 'best split']]} yTicks={[0, top / 3, 2 * top / 3, top].map(value => [value, fixed(value, 1)])} yLabel="loss above the floor (nats)">
            {(x, y) => [chosen, best].map((split, index) => {
              let below = 0;
              return <g key={index}>{[['too small', split.sizeLoss, tone.data], ['too little data', split.dataLoss, tone.limit]].map(([name, part, colour]) => {
                const from = below;
                below += part;
                const height = y(from) - y(below);
                return <g key={name}>
                  <rect x={x(index + 0.24)} y={y(below)} width={x(0.52) - x(0)} height={height} fill={colour} fillOpacity=".35" stroke={colour} strokeWidth="1.4" />
                  {height > 17 && <Label x={x(index + 0.5)} y={(y(from) + y(below)) / 2 + 5} size={13} mono>{fixed(part)}</Label>}
                </g>;
              })}</g>;
            })}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="same budget, every model size" status={`${size} billion`}>
        <Drawing height={300} maxWidth={440} label={`Predicted loss against model size for a fixed budget. Lowest near ${fixed(bestSize, 1)} billion parameters.`}>
          {width => <Chart box={[40, 32, width - 16, 246]} xDomain={[-0.4, 2]} yDomain={[1.8, ceiling]} xTicks={[[0, '1'], [1, '10'], [2, '100']]} yTicks={ceiling > 3 ? [2, 3, ...(ceiling >= 4 ? [4] : [])] : [1.8, 2.2, 2.6, 3]} xLabel="parameters (billions)" yLabel="predicted loss (nats)">
            {(x, y) => <>
              <Wire d={`M${x(Math.log10(bestSize))} ${y(1.8)}V${y(ceiling)}`} tone={tone.check} dash="6 4" />
              <Curve points={curve} x={x} y={y} width={2.8} />
              <circle cx={x(Math.log10(size))} cy={y(chosen.loss)} r="7" fill={tone.model} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Model too small', tone.data, 'band'], ['Too little data', tone.limit, 'band'], ['Best size', tone.check, 'dashed']]} />
    <ControlGroup title="Split">
      <StepSlider name="Model size (billion parameters)" values={sizes} value={size} onChange={setSize} />
    </ControlGroup>
    <ControlGroup title="Budget">
      <StepSlider name="Processors" values={[8, 16, 32, 64, 128, 256, 512, 1024]} value={gpus} format={value => value.toLocaleString('en-GB')} onChange={setGpus} />
      <Slider name="Training days" value={days} min={1} max={60} onChange={setDays} />
      <Slider name="Share of peak speed reached" value={efficiency} min={20} max={60} step={5} format={value => value + '%'} onChange={setEfficiency} />
    </ControlGroup>
  </MlLab>;
}
