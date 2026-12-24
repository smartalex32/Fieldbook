import React, { useMemo, useState } from 'react';
import { ChipToggle, ControlGroup, PlotStage, Segmented, StagePair } from '../../../../components/lab/LabBench.jsx';
import { Legend } from '../../../../components/lab/PlotKit.jsx';
import { c, Drawing, Label, Wire } from '../../../../components/lab/SystemFigure.jsx';
import { Chart, Curve, sample, tone } from '../../drawing.jsx';
import { fixed, MlLab, StepSlider } from '../parts.jsx';
import { trainingReadings, trainWithRegularisers, trend, validationReadings } from './training-models.js';

const checkpoints = [0, 3, 10, 20, 30, 60, 100, 300, 1000, 3000];

export default function StoppingLab() {
  const [steps, setSteps] = useState(1000);
  const [dropout, setDropout] = useState(0);
  const [copies, setCopies] = useState(false);
  const run = useMemo(() => trainWithRegularisers({ dropout, copies: copies ? 4 : 0, checkpoints }), [dropout, copies]);
  const at = checkpoints.indexOf(steps);
  const now = run[at];
  const best = run.reduce((winner, saved) => saved.validation < winner.validation ? saved : winner);
  const message = steps === 0 ? 'Nothing has been learned yet, so the curve is flat at zero.'
    : now === best ? 'This is the best saved version for new readings. Early stopping would keep it.'
      : steps < best.step ? 'The curve is still too simple. Both errors are falling.'
        : now.validation < best.validation * 1.1 ? `Close to the best. The version saved at step ${best.step.toLocaleString('en-GB')} does only slightly better on new readings.`
          : `The curve bends to follow noise in the training readings. The version saved at step ${best.step.toLocaleString('en-GB')} does better on new readings.`;
  return <MlLab message={message}
    metrics={[
      ['Training error (MSE)', fixed(now.training, 3)],
      ['Validation error (MSE)', fixed(now.validation, 3)],
      ['Lowest validation error', fixed(best.validation, 3)],
      ['Best step to stop', best.step.toLocaleString('en-GB')],
    ]}
    caption="Fourteen noisy training readings and 40 validation readings from the same invented rule. The model has 24 fixed units and learns how to add them up. Shifted copies keep the same label, which is only fair because the rule changes slowly.">
    <StagePair>
      <PlotStage formula="what the model learned" status={`Step ${steps.toLocaleString('en-GB')}`}>
        <Drawing height={266} maxWidth={440} label={`Fitted curve after ${steps} training steps with ${trainingReadings.length} training readings.`}>
          {width => <Chart box={[40, 32, width - 12, 216]} xDomain={[0, 1]} yDomain={[-0.5, 1.6]} xTicks={[0, 0.5, 1]} yTicks={[0, 0.5, 1, 1.5]} xLabel="input" yLabel="reading">
            {(x, y) => <>
              {validationReadings.map(([a, b], index) => <circle key={index} cx={x(a)} cy={y(b)} r="2.6" fill={tone.check} fillOpacity=".7" />)}
              <Curve points={sample(trend, 0, 1)} x={x} y={y} stroke={tone.check} dash="6 4" width={2} />
              <Curve points={sample(now.predict, 0, 1, 140)} x={x} y={y} width={2.8} />
              {trainingReadings.map(([a, b], index) => <circle key={index} cx={x(a)} cy={y(b)} r="5" fill={tone.data} stroke={c.plot} strokeWidth="1.4" />)}
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
      <PlotStage formula="error during training" status={now === best ? 'Best saved' : steps < best.step ? 'Keep going' : 'Past the best'} tone={now === best ? 'success' : steps < best.step ? 'primary' : 'danger'}>
        <Drawing height={266} maxWidth={440} label={`Training and validation error at ${checkpoints.length} saved steps. Validation is lowest at step ${best.step}.`}>
          {width => <Chart box={[40, 32, width - 24, 216]} xDomain={[0, checkpoints.length - 1]} yDomain={[0, 0.27]} xTicks={[[0, '0'], [2, '10'], [4, '30'], [6, '100'], [9, '3,000']]} yTicks={[0, 0.1, 0.2]} xLabel="training steps (uneven scale)" yLabel="mean squared error"
            over={(x, y) => <Label x={x(1) + 10} y={y(0.27) + 14} anchor="start" size={13} tone={c.muted}>{`↑ ${fixed(run[0].training, 2)} and ${fixed(run[0].validation, 2)}`}</Label>}>
            {(x, y) => <>
              <Wire d={`M${x(at)} ${y(0)}V${y(0.27)}`} tone={tone.model} width={2.4} />
              <Curve points={run.map((saved, index) => [index, saved.training])} x={x} y={y} stroke={tone.data} />
              <Curve points={run.map((saved, index) => [index, saved.validation])} x={x} y={y} stroke={tone.check} dash="6 4" />
              {run.map((saved, index) => <g key={index}><circle cx={x(index)} cy={y(saved.training)} r="4" fill={tone.data} /><circle cx={x(index)} cy={y(saved.validation)} r="4" fill={tone.check} /></g>)}
              <circle cx={x(run.indexOf(best))} cy={y(best.validation)} r="9" fill="none" stroke={tone.limit} strokeWidth="3" />
              <Label x={x(run.indexOf(best))} y={y(best.validation) - 16} size={13} tone={tone.limit}>best</Label>
            </>}
          </Chart>}
        </Drawing>
      </PlotStage>
    </StagePair>
    <Legend items={[['Training readings', tone.data, 'marker'], ['Validation readings and true rule', tone.check, 'dashed'], ['Model', tone.model], ['Best saved version', tone.limit]]} />
    <ControlGroup title="Training">
      <StepSlider name="Training steps" values={checkpoints} value={steps} format={value => value.toLocaleString('en-GB')} onChange={setSteps} />
      <Segmented label="Units switched off each step" value={dropout} onChange={setDropout} options={[[0, 'None'], [0.3, '30%'], [0.5, '50%']]} />
    </ControlGroup>
    <ChipToggle label="Add shifted copies of each reading" checked={copies} onChange={setCopies} />
  </MlLab>;
}
