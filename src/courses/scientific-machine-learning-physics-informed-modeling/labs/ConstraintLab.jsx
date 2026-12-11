import React, { useState } from 'react';
import { Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { fitConstraints } from './constraint-model.js';
import { curve, decimal, ExactTable, kelvin, LabSelect, PhysicalPlot } from './LabParts.jsx';

const conditions = [
  ['soft', 'Soft penalties'],
  ['hard', 'Hard constraints'],
  ['zero', 'Zero field'],
];

export default function ConstraintLab() {
  const [weight, setWeight] = useState(1);
  const [condition, setCondition] = useState('soft');
  const trial = fitConstraints(weight, condition);
  const { objective } = trial;
  const observed = { label: 'Synthetic probe reading', tone: 'observed', points: [[trial.observed.x, trial.observed.value]] };
  return <div className="extra-lab sciml-lab">
    <div className="lab-controls">
      <LabSelect name="Condition treatment" value={condition} choices={conditions} onChange={setCondition} />
      {condition !== 'zero' && <Slider name="Equation weight" value={weight} min={0} max={20} step={1} onChange={setWeight} />}
    </div>
    {objective && <div className="sciml-readouts">
      <h3>Training objective</h3>
      <p className="lab-caption">The four losses are dimensionless, scaled and unweighted. The weighted total includes the coefficient penalty. {condition === 'hard' && 'The hard fit omits the initial and endpoint penalties.'}</p>
      <Metrics items={[
        ['Probe loss', objective.terms.probe.loss.toPrecision(6)],
        ['Equation loss', objective.terms.equation.loss.toPrecision(6)],
        ['Initial profile loss', objective.terms.initial.loss.toPrecision(6)],
        ['Endpoint loss', objective.terms.endpoint.loss.toPrecision(6)],
        ['Weighted equation contribution', objective.terms.equation.contribution.toPrecision(6)],
        ['Coefficient penalty', objective.coefficientPenalty.toPrecision(6)],
        ['Weighted total', objective.total.toPrecision(6)],
      ]} />
    </div>}
    <div className="sciml-readouts">
      <h3>Model checks</h3>
      <Metrics items={[
        ['Held-out interior root mean square residual', decimal(trial.equationError) + ' K/s'],
        ['Field root mean square error at 0.50 s', kelvin(trial.fieldError)],
        ['Initial profile root mean square error', kelvin(trial.initialError)],
        ['Largest sampled endpoint violation', kelvin(trial.boundaryError)],
      ]} />
    </div>
    <div className="sciml-charts">
      <PhysicalPlot title="Reference and trial shape at 0.50 s" series={[
        curve('Exact heat equation', 'exact', trial.x, trial.exact),
        curve(condition === 'zero' ? 'Zero field' : 'Fitted trial shape', 'learned', trial.x, trial.fitted),
        observed,
      ]} caption="The fitted models trained on the 0.70 K midpoint probe at this time. The field error compares the full slice with the exact reference and includes this training location." />
      <PhysicalPlot title="Signed equation residual at 0.50 s" yLabel="Residual (K/s)" minimumSpan={0.1}
        series={[curve('Trial residual', 'learned', trial.x, trial.residualSlice)]}
        caption="This is one slice in time. The interior residual readout uses a separate set of positions and times." />
    </div>
    <ExactTable caption="Trial profile and residual at 0.50 s, rounded to six decimal places"
      columns={['Position (m)', 'Reference (K)', 'Trial (K)', 'Residual (K/s)', 'Observation (K)']}
      rows={trial.x.map((x, i) => [decimal(x, 3), kelvin(trial.exact[i]), kelvin(trial.fitted[i]), decimal(trial.residualSlice[i]),
        x === trial.observed.x ? kelvin(trial.observed.value) : 'No reading'])} />
    <p className="lab-caption">The browser fits a small weighted least squares model with analytic derivatives. Feature position and time use scales of 1 m and 1 s, so the free coefficients are all in kelvins. The penalty is 10⁻⁸ times the sum of their squares after division by 1 K. Temperature differences and residuals use scales of 1 K and 1 K/s. The zero field is a fixed comparison with no fitted coefficients.</p>
  </div>;
}
