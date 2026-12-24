import React, { useState } from 'react';
import { ControlGroup, PlotStage, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { Arrow, c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { preferencePair } from './generative-models.js';

const signed = value => (value > 0 ? '+' : '') + fixed(value, 1);

export default function PreferenceLab() {
  const [preferred, setPreferred] = useState(-1);
  const [rejected, setRejected] = useState(1);
  const [beta, setBeta] = useState(0.3);
  const { margin, probability, loss, push } = preferencePair(preferred, rejected, beta);
  const gap = preferred - rejected;
  return <MlLab
    message={gap < 0 ? 'Compared with the reference, the model has moved towards the rejected answer. Training pushes the two apart.'
      : gap === 0 ? 'The model has not moved the two answers apart yet, so the pair counts as 50–50.'
        : probability > 0.9 ? 'The pair is almost settled. The remaining push is small.'
          : preferred < 0 ? 'The gap has the right sign, although both answers have become less likely than in the reference.'
            : 'The gap has the right sign. Training still pushes, but less strongly as the gap grows.'}
    metrics={[
      ['Gap between the changes', signed(gap) + ' nats'],
      ['Margin, β × gap', fixed(margin)],
      ['Implied preference', probability > 0.9995 ? 'above 99.9%' : probability < 0.0005 ? 'below 0.1%' : percent(probability, 1)],
      ['Loss for this pair', (loss < 0.0005 ? 'below 0.001' : fixed(loss, 3)) + ' nats'],
      ['Push on each answer', push < 0.0005 ? 'below 0.001' : fixed(push, 3)],
    ]}
    caption="One preference pair on its own. The push is the size of the loss slope for each log-probability. A real update changes shared weights, so both answers and many others move together.">
    <StagePair>
      <PlotStage formula="change from the reference model" status={`gap ${signed(gap)}`} tone={gap > 0 ? 'success' : gap < 0 ? 'danger' : 'primary'}>
        <Drawing height={270} maxWidth={440} label={`The preferred answer changed by ${signed(preferred)} nats and the rejected answer by ${signed(rejected)}. The training push on each is ${fixed(push, 3)}.`}>
          {width => {
            const base = 128;
            const py = value => base - value * 13;
            return <>
              <Label x={12} y={18} anchor="start" size={13} tone={c.muted}>↑ more likely than before</Label><Label x={12} y={256} anchor="start" size={13} tone={c.muted}>↓ less likely</Label>
              <Wire d={`M12 ${base}H${width - 12}`} tone={c.ink} />
              {[[preferred, tone.check, 'preferred', -1], [rejected, tone.error, 'rejected', 1]].map(([value, colour, name, way], index) => {
                const x = width * (0.3 + index * 0.42);
                return <g key={name}>
                  <rect x={x - 24} y={Math.min(py(value), base) - 1} width="48" height={Math.abs(py(value) - base) + 2} fill={colour} fillOpacity=".4" stroke={colour} strokeWidth="1.6" />
                  <Label x={x} y={value < 0 ? base - 9 : base + 19} size={13} tone={colour}>{name}</Label>
                  <Label x={x} y={value < 0 ? py(value) + 18 : py(value) - 8} size={13} mono>{signed(value)}</Label>
                  <Arrow x1={x + 38} y1={py(value)} x2={x + 38} y2={py(value) + way * (10 + 45 * push)} color={tone.model} width={3} />
                </g>;
              })}
            </>;
          }}
        </Drawing>
      </PlotStage>
      <PlotStage formula="loss for every possible gap" status={`β ${fixed(beta, 2)}`}>
        <Drawing height={270} maxWidth={440} label={`Pair loss against the gap for beta ${fixed(beta, 2)}. The current loss is ${fixed(loss, 3)}.`}>
          {width => <Chart box={[40, 32, width - 14, 216]} xDomain={[-12, 12]} yDomain={[0, 6]} xTicks={width < 340 ? [-10, 0, 10] : [-10, -5, 0, 5, 10]} yTicks={[0, 2, 4, 6]} xLabel="preferred change − rejected change" yLabel="loss (nats)">
            {(x, y) => {
              const tangent = at => loss - push * (at - gap);
              return <>
                <Wire d={`M${x(0)} ${y(0)}V${y(6)}`} />
                <Curve points={sample(at => preferencePair(at, 0, beta).loss, -12, 12)} x={x} y={y} stroke={tone.error} width={2.8} />
                <Curve points={[[gap - 4, tangent(gap - 4)], [gap + 4, tangent(gap + 4)]]} x={x} y={y} stroke={tone.model} dash="6 4" width={2} />
                <circle cx={x(gap)} cy={y(Math.min(5.9, loss))} r="7" fill={tone.error} stroke={c.plot} strokeWidth="2" />
              </>;
            }}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Preferred answer', tone.check, 'band'], ['Rejected answer', tone.error, 'band'], ['Training push and slope', tone.model, 'dashed']]} />
    <ControlGroup title="The pair">
      <Slider name="Preferred answer, change (nats)" value={preferred} min={-6} max={6} step={0.5} format={signed} onChange={setPreferred} />
      <Slider name="Rejected answer, change (nats)" value={rejected} min={-6} max={6} step={0.5} format={signed} onChange={setRejected} />
    </ControlGroup>
    <ControlGroup title="Penalty">
      <Slider name="β" value={beta} min={0.05} max={1} step={0.05} format={value => fixed(value)} onChange={setBeta} />
    </ControlGroup>
  </MlLab>;
}
