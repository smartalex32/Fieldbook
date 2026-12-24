import React, { useState } from 'react';
import { ControlGroup, PlotStage, Segmented, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Legend } from '../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label } from '../../../components/lab/SystemFigure.jsx';
import { tone } from '../parts.jsx';
import { Bench, Result } from './bench.jsx';
import { fitCases, squaredError, trainWeight } from './models.js';

const start = 2;
const steps = [[0.03125, 'Small'], [0.0625, 'Medium'], [0.25, 'Large']];
const weights = Array.from({ length: 81 }, (_, index) => 1 + index * 0.05);
const cases = [['training', 'Training case', tone.model], ['unseen', 'Unseen case', tone.ask]];

function Predictions({ weight }) {
  return <Drawing height={282} maxWidth={420} label={cases.map(([id, name]) => `${name}: predicts ${(weight * fitCases[id].input).toFixed(2)}, target ${fitCases[id].target}`).join('. ')}>
    {width => {
      const px = value => 14 + value * (width - 28) / 15;
      return cases.map(([id, name, colour], row) => {
        const { input, target } = fitCases[id];
        const predicted = weight * input;
        const y = 78 + row * 138;
        return <g key={id}>
          <Label x={14} y={y - 58} anchor="start" size={13} weight={700}>{name}: input {input}</Label>
          <line x1={px(0)} x2={px(15)} y1={y} y2={y} stroke={c.axis} strokeWidth="2" />
          {[0, 5, 10, 15].map(value => <Label key={value} x={px(value)} y={y + 24} size={13} mono tone={c.muted}>{value}</Label>)}
          <line x1={px(target)} x2={px(target)} y1={y - 18} y2={y + 8} stroke={tone.evidence} strokeWidth="3" />
          <Label x={px(target)} y={y + 42} size={13} tone={tone.evidence}>target {target}</Label>
          <line x1={px(predicted)} x2={px(target)} y1={y - 9} y2={y - 9} stroke={tone.stop} strokeWidth="3" />
          <circle cx={px(predicted)} cy={y - 9} r="7" fill={colour} stroke={c.plot} strokeWidth="2" />
          <Label x={Math.max(66, px(predicted))} y={y - 28} size={13} tone={colour}>predicts {predicted.toFixed(2)}</Label>
        </g>;
      });
    }}
  </Drawing>;
}

export default function WeightLab() {
  const [stepSize, setStepSize] = useState(0.0625);
  const [trail, setTrail] = useState([start]);
  const weight = trail.at(-1);
  const next = trainWeight(weight, stepSize);
  const errors = Object.fromEntries(cases.map(([id]) => [id, squaredError(weight, fitCases[id])]));
  const before = trail.length > 1 ? squaredError(trail.at(-2), fitCases.unseen) : null;
  const training = value => squaredError(value, fitCases.training);
  return <Bench>
    <StagePair>
      <PlotStage formula="walk downhill" status={'w = ' + weight.toFixed(2)}>
        <Axes fitContainer height={282} label={`Squared error against weight. The weight is ${weight.toFixed(2)}.`} xLabel="Weight w" yUnit="Squared error"
          xDomain={[1, 5]} yDomain={[0, 16]} xTicks={[1, 2, 3, 4, 5]} yTicks={[0, 4, 8, 12, 16]}>
          {(x, y) => <g>
            {cases.map(([id, , colour]) => <polyline key={id} fill="none" stroke={colour} strokeWidth="2.4" strokeDasharray={id === 'unseen' ? '6 4' : undefined}
              points={weights.filter(value => squaredError(value, fitCases[id]) <= 16).map(value => x(value) + ',' + y(squaredError(value, fitCases[id]))).join(' ')} />)}
            {Math.abs(next - weight) > 0.02 && <>
              <line x1={x(weight)} y1={y(training(weight))} x2={x(next)} y2={y(training(next))} stroke={c.ink} strokeWidth="2" strokeDasharray="3 4" />
              <circle cx={x(next)} cy={y(training(next))} r="8" fill="none" stroke={c.ink} strokeWidth="2" />
            </>}
            <polyline points={trail.map(value => x(value) + ',' + y(training(value))).join(' ')} fill="none" stroke={tone.state} strokeWidth="2.4" />
            {trail.slice(0, -1).map((value, index) => <circle key={index} cx={x(value)} cy={y(training(value))} r="4" fill={tone.state} />)}
            <circle cx={x(weight)} cy={y(errors.unseen)} r="6" fill={tone.ask} stroke={c.plot} strokeWidth="2" />
            <circle cx={x(weight)} cy={y(errors.training)} r="8" fill={tone.model} stroke={c.plot} strokeWidth="2" />
          </g>}
        </Axes>
      </PlotStage>
      <PlotStage formula="what this weight predicts" status={trail.length - 1 + (trail.length === 2 ? ' step' : ' steps')}>
        <Predictions weight={weight} />
      </PlotStage>
    </StagePair>
    <Legend items={[['Training case', tone.model], ['Unseen case', tone.ask, 'dashed'], ['Steps so far', tone.state], ['Distance to target', tone.stop]]} />
    <ControlGroup title="Training">
      <Segmented label="Step size" value={stepSize} options={steps} onChange={value => { setStepSize(value); setTrail([start]); }} />
      <div className="genai-buttons">
        <button type="button" className="button button-primary" onClick={() => setTrail([...trail, next])}>Next training step</button>
        <button type="button" className="button" onClick={() => setTrail([start])}>Start again</button>
      </div>
    </ControlGroup>
    <Result items={[['Weight', weight.toFixed(3)], ['Training error', errors.training.toFixed(2)], ['Unseen error', errors.unseen.toFixed(2)]]}>
      {before === null ? 'The empty ring shows where the next step will land.'
        : stepSize === 0.25 ? 'The step is so large that the weight jumps across the valley and back.'
          : errors.unseen > before + 0.001 ? 'The training error still falls, but the unseen case is getting worse.' : 'Both errors fell with this step.'}
    </Result>
    <p className="lab-caption">One weight and one training case. Real training adjusts millions or billions of weights on many cases at once, and noise in the data makes the path uneven.</p>
  </Bench>;
}
