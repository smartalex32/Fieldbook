import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { fitConstraints } from './constraint-model.js';
import { curve, decimal, ExactTable, kelvin, LabSelect, PhysicalPlot } from './LabParts.jsx';

const conditions = [
  ['soft', 'Soft initial and end penalties'],
  ['hard', 'Exactly prescribed initial and end values'],
  ['zero', 'Zero field witness'],
];

export default function ConstraintLab() {
  const [weight, setWeight] = useState(1);
  const [condition, setCondition] = useState('soft');
  const trial = fitConstraints(weight, condition);
  const observed = { label: 'Synthetic probe reading', tone: 'observed', points: [[trial.observed.x, trial.observed.value]] };
  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <LabSelect name="Condition treatment" value={condition} choices={conditions} onChange={setCondition} />
      {condition !== 'zero' && <Slider name="Equation weight" value={weight} min={0} max={20} step={1} onChange={setWeight} />}
    </div>
    <Metrics items={[
      ['Held-out interior residual, RMS', decimal(trial.equationError) + ' K/s'],
      ['Field root mean square error at 0.50 s', kelvin(trial.fieldError)],
      ['Initial profile root mean square error', kelvin(trial.initialError)],
      ['Largest sampled endpoint violation', kelvin(trial.boundaryError)],
    ]} />
    <div className="sciml-charts">
      <PhysicalPlot title="Reference and trial shape at 0.50 s" series={[
        curve('Exact heat equation', 'exact', trial.x, trial.exact),
        curve(condition === 'zero' ? 'Zero field' : 'Fitted trial shape', 'learned', trial.x, trial.fitted),
        observed,
      ]} caption="The deliberately high synthetic probe reading tests how the fit balances data and physics." />
      <PhysicalPlot title="Signed equation residual at 0.50 s" yLabel="Residual (K/s)" minimumSpan={0.1}
        series={[curve('Trial residual', 'learned', trial.x, trial.residualSlice)]}
        caption="This is one slice in time. The interior residual readout uses a separate set of positions and times." />
    </div>
    <ExactTable caption="Trial profile and residual at 0.50 s, rounded to six decimal places"
      columns={['Position (m)', 'Reference (K)', 'Trial (K)', 'Residual (K/s)', 'Observation (K)']}
      rows={trial.x.map((x, i) => [decimal(x, 3), kelvin(trial.exact[i]), kelvin(trial.fitted[i]), decimal(trial.residualSlice[i]),
        x === trial.observed.x ? kelvin(trial.observed.value) : 'No reading'])} />
    <p className="lab-caption">Fixed one-metre strip and quadratic time features with analytic derivatives. The lab solves a small weighted least squares problem for the feature coefficients. Temperature and residual scales are 1 K and 1 K/s. There is no neural training in the browser. The zero field has a vanishing residual but fails to start from the assigned warm profile.</p>
  </div>;
}
