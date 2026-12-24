import React, { useMemo, useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend, Slider } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Case, Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, percent } from '../parts.jsx';
import { densityObjectives, tripLoss } from './foundation-models.js';

const runs = [true, true, false, true];
const nats = value => fixed(value, 3) + ' nats';

function TrialRuns({ switcher }) {
  const [q, setQ] = useState(0.5);
  const { average, entropy, excess, likelihood } = tripLoss(q);
  const cost = tripped => -Math.log(tripped ? q : 1 - q);
  return <MlLab
    message={excess < 0.0005 ? 'The forecast matches the record, so the only loss left is the part nobody can avoid.'
      : `Forecasting ${percent(q)} costs ${fixed(excess, 3)} nats per run more than it needs to.`}
    metrics={[
      ['Average loss (cross-entropy)', nats(average)],
      ['Unavoidable part (entropy)', nats(entropy)],
      ['Extra part (KL divergence)', nats(excess)],
      ['Likelihood of this record', fixed(likelihood, 4)],
    ]}
    caption="The record is three trips and one normal run. The unavoidable part is measured against those four runs, so a longer record would move it.">
    {switcher}
    <StagePair>
      <PlotStage formula="loss for each run">
        <Drawing height={244} maxWidth={420} label={`Four runs. Each trip costs ${nats(cost(true))} and the normal run costs ${nats(cost(false))}. The average is ${nats(average)}.`}>
          {width => <Chart box={[34, 34, width - 10, 196]} xDomain={[0, 4]} yDomain={[0, 3.8]} yTicks={[0, 1, 2, 3]} yLabel="loss (nats)"
            over={(x, y) => <>
              {runs.map((tripped, index) => <g key={index}>
                <Case x={x(index + 0.5)} y={212} r={6} positive={tripped} />
                <Label x={x(index + 0.5)} y={236} size={13}>{tripped ? 'trip' : 'normal'}</Label>
                <Label x={x(index + 0.5)} y={y(cost(tripped)) - 7} size={13} mono>{fixed(cost(tripped))}</Label>
              </g>)}
              <Wire d={`M${x(0)} ${y(average)}H${x(4)}`} tone={c.ink} dash="6 4" />
            </>}>
            {(x, y) => runs.map((tripped, index) => <rect key={index} x={x(index + 0.2)} y={y(cost(tripped))} width={x(0.6) - x(0)} height={y(0) - y(cost(tripped))}
              fill={tone.error} fillOpacity=".35" stroke={tone.error} />)}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="average loss for every forecast" status={`p = ${fixed(q)}`}>
        <Drawing height={244} maxWidth={420} label={`Average loss against forecast probability. The lowest point is at 0.75. At ${fixed(q)} the loss is ${nats(average)}.`}>
          {width => <Chart box={[34, 34, width - 14, 196]} xDomain={[0, 1]} yDomain={[0, 2.4]} xTicks={[0, 0.25, 0.5, 0.75, 1]} yTicks={[0, 1, 2]} xLabel="forecast chance of a trip" yLabel="loss (nats)">
            {(x, y) => <>
              <rect x={x(0)} y={y(entropy)} width={x(1) - x(0)} height={y(0) - y(entropy)} fill={c.axis} fillOpacity=".2" />
              <Curve points={sample(value => tripLoss(value).average, 0.02, 0.99)} x={x} y={y} stroke={tone.error} />
              <Wire d={`M${x(q)} ${y(average)}V${y(entropy)}`} tone={tone.error} width={6} />
              <circle cx={x(q)} cy={y(average)} r="7" fill={tone.model} stroke={c.plot} strokeWidth="2" />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Loss', tone.error, 'band'], ['Average', c.ink, 'dashed'], ['Unavoidable part', c.axis, 'band'], ['Your forecast', tone.model, 'marker']]} />
    <ControlGroup title="Forecast">
      <Slider name="Chance of a trip" value={q} min={0.05} max={0.95} step={0.05} format={value => fixed(value)} onChange={setQ} />
    </ControlGroup>
  </MlLab>;
}

function TwoPeaks({ switcher }) {
  const [mu, setMu] = useState(0);
  const [sigma, setSigma] = useState(1);
  const [leftWeight, setLeftWeight] = useState(0.5);
  const [direction, setDirection] = useState('forward');
  const { values, forward, reverse, modelMass } = useMemo(() => densityObjectives(mu, sigma, leftWeight), [mu, sigma, leftWeight]);
  const thinned = values.filter((_, index) => index % 8 === 0);
  const penalty = ({ x, p, q, logP, logQ }) => [x, direction === 'forward' ? p * (logP - logQ) : q * (logQ - logP)];
  const penalties = thinned.map(penalty);
  const highest = Math.max(...penalties.map(([, value]) => value));
  const top = highest <= 1 ? 1 : 2 * Math.ceil(highest / 2);
  const score = direction === 'forward' ? forward : reverse;
  const worst = penalties.reduce((most, entry) => entry[1] > most[1] ? entry : most)[0];
  const guessed = (from, to) => values.reduce((sum, { x, q }) => sum + (x >= from && x <= to ? q * 0.01 : 0), 0);
  const [onLeft, between, onRight] = [guessed(-3.2, -0.8), guessed(-0.8, 0.8), guessed(0.8, 3.2)];
  const covered = [onLeft > 0.15 && 'left', onRight > 0.15 && 'right'].filter(Boolean);
  const shape = covered.length === 2 ? `The bell reaches both peaks${between > 0.1 ? `, but ${percent(between)} of its guesses fall in the gap between them` : ''}.`
    : covered.length ? `The bell reaches only the ${covered[0]} peak.` : 'The bell gives little chance to either peak.';
  return <MlLab
    message={`${shape} ${direction === 'forward'
      ? `Forward KL charges most near ${fixed(worst, 1)}, where readings are more common than the model expects.`
      : `Reverse KL charges most near ${fixed(worst, 1)}, where the model guesses more often than readings occur.`}`}
    metrics={[
      ['Forward KL, truth to model', nats(forward)],
      ['Reverse KL, model to truth', nats(reverse)],
      ['Model area inside the plot', percent(modelMass, 1)],
    ]}
    caption="Both totals add up the densities on a fixed grid from −6 to 6. A model that is very wide or far to one side has some area outside it, which the totals miss.">
    {switcher}
    <Segmented label="Average over" value={direction} onChange={setDirection} options={[['forward', 'Truth (forward)'], ['reverse', 'Model (reverse)']]} />
    <StagePair>
      <PlotStage formula="one bell, two peaks">
        <Drawing height={244} maxWidth={420} label={`Truth has peaks at −2 and 2. The model is one bell centred at ${fixed(mu, 1)} with spread ${fixed(sigma)}.`}>
          {width => <Chart box={[34, 34, width - 14, 196]} xDomain={[-6, 6]} yDomain={[0, Math.max(0.7, 0.42 / sigma)]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, 0.5, ...(sigma < 0.41 ? [1] : [])]} xLabel="reading" yLabel="density">
            {(x, y) => <>
              <Curve points={thinned.map(value => [value.x, value.p])} x={x} y={y} stroke={tone.check} dash="7 4" width={2.8} />
              <Curve points={thinned.map(value => [value.x, value.q])} x={x} y={y} width={2.8} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="where the penalty comes from" status={nats(score)}>
        <Drawing height={244} maxWidth={420} label={`Penalty at each reading for ${direction} KL. Total ${nats(score)}.`}>
          {width => <Chart box={[34, 34, width - 14, 196]} xDomain={[-6, 6]} yDomain={[-top / 4, top]} xTicks={[-4, -2, 0, 2, 4]} yTicks={[0, top / 2, top]} xLabel="reading" yLabel="penalty per unit">
            {(x, y) => <>
              <path d={`M${x(-6)} ${y(0)}` + penalties.map(([a, b]) => `L${x(a).toFixed(1)} ${y(b).toFixed(1)}`).join('') + `L${x(6)} ${y(0)}Z`} fill={tone.error} fillOpacity=".3" stroke={tone.error} strokeWidth="2" />
              <Wire d={`M${x(-6)} ${y(0)}H${x(6)}`} />
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Truth', tone.check, 'dashed'], ['Model', tone.model], ['Penalty', tone.error, 'band']]} />
    <ControlGroup title="Shape">
      <Slider name="Model mean" value={mu} min={-3.5} max={3.5} step={0.1} format={value => fixed(value, 1)} onChange={setMu} />
      <Slider name="Model standard deviation" value={sigma} min={0.3} max={3.5} step={0.05} format={value => fixed(value)} onChange={setSigma} />
      <Slider name="Share of readings in the left peak" value={leftWeight} min={0.1} max={0.9} step={0.1} format={value => percent(value)} onChange={setLeftWeight} />
    </ControlGroup>
  </MlLab>;
}

export default function SurpriseLab() {
  const [example, setExample] = useState('runs');
  const switcher = <Segmented label="Example" value={example} onChange={setExample} options={[['runs', 'Four trial runs'], ['peaks', 'Two peaks']]} />;
  return example === 'runs' ? <TrialRuns switcher={switcher} /> : <TwoPeaks switcher={switcher} />;
}
