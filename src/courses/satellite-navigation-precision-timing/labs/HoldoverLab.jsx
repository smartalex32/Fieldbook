import React, { useState } from 'react';
import { holdoverBudget, timingDecision, TIMESTAMP_REQUIREMENT_NS } from './models.js';
import { ExactValues, Lab, Metrics, Plot, Select, signed, Slider, unit } from './views.jsx';

const statuses = {
  accepted: 'Use the fresh accepted update.',
  holdover: 'Holdover within the example time allowance.',
  withhold: 'Withhold synchronized timestamps or use qualified fallback.',
};

const reasons = {
  'inconsistent-report': 'The recorded receiver report is inconsistent.',
  'allowance-exceeded': 'The magnitude allowance exceeds the timestamp requirement.',
  'independent-disagreement': 'An independent check already recorded exceeds its model allowance.',
  'report-unavailable': 'A receiver update is unavailable.',
  'valid-at-acceptance': 'The receiver report is valid at the starting epoch.',
  'earlier-valid-report': 'The valid receiver report is from the starting epoch.',
};

export default function HoldoverLab({ elapsedS = 30, ratePpb = 2, receiverReport = 'unavailable' }) {
  const initial = timingDecision(elapsedS, ratePpb, receiverReport);
  const [elapsed, setElapsed] = useState(initial ? elapsedS : 30);
  const [rate, setRate] = useState(initial ? ratePpb : 2);
  const [report, setReport] = useState(initial ? receiverReport : 'unavailable');
  const timing = timingDecision(elapsed, rate, report);
  const end = holdoverBudget(120, rate).allowanceNs;
  const extent = Math.max(120, Math.ceil(end / 100) * 100);
  const initialNs = timing.initialNs;
  const yTicks = [0, extent / 3, 2 * extent / 3, extent].map(Math.round);
  const first = timing.checked[0].elapsedS;
  const futureDisagreement = timing.checked.find(point => point.elapsedS > elapsed && !point.withinBound);
  return <Lab controls={<>
    <Slider name="Time since last accepted update" value={elapsed} onChange={setElapsed}
      min={0} max={120} format={unit('s')} />
    <Slider name="Maximum rate error" value={rate} onChange={setRate}
      min={0} max={10} format={unit('ppb')} />
    <Select name="Recorded receiver report" value={report} onChange={setReport}
      options={ [['valid', 'Valid'], ['unavailable', 'Unavailable'], ['inconsistent', 'Inconsistent']] } />
  </>}>
    <p role="status">{statuses[timing.status]} {reasons[timing.reason]}</p>
    <Metrics items={[
      ['Last accepted update', elapsed === 0 ? 'At the starting epoch' : elapsed + ' s ago'],
      ['Initial magnitude allowance', initialNs + ' ns'],
      ['Growth allowance', timing.growthNs + ' ns'],
      ['Total magnitude allowance', timing.allowanceNs + ' ns'],
      ['Inclusive requirement', TIMESTAMP_REQUIREMENT_NS + ' ns'],
    ]} />
    <Plot label="Magnitude of independent clock checks, holdover allowance and timestamp requirement"
      xLabel="Time since acceptance (s)" yLabel="Time magnitude (ns)"
      xDomain={[0, 120]} yDomain={[0, extent]} xTicks={[0, 30, 60, 90, 120]} yTicks={yTicks}>
      {(x, y) => <>
        <line className="station-limit" x1={x(first)} x2={x(120)}
          y1={y(TIMESTAMP_REQUIREMENT_NS)} y2={y(TIMESTAMP_REQUIREMENT_NS)} />
        <line className="station-model-line" x1={x(first)} y1={y(initialNs)} x2={x(120)} y2={y(end)} />
        <circle className="station-model-point" cx={x(elapsed)} cy={y(timing.allowanceNs)} r="5" />
        {timing.checked.map(point => <rect key={point.elapsedS} className="station-observation"
          x={x(point.elapsedS) - 3.5} y={y(Math.abs(point.offsetNs)) - 3.5} width="7" height="7" />)}
      </>}
    </Plot>
    <ExactValues title="Inspect exact clock values" columns={['Quantity', 'Value']} rows={[
      ['Selected time', elapsed + ' s'],
      ['Selected rate bound', rate + ' ppb'],
      ['Model allowance', timing.allowanceNs + ' ns'],
      ['Requirement', TIMESTAMP_REQUIREMENT_NS + ' ns'],
    ]} />
    {futureDisagreement && <p className="lab-caption">The {futureDisagreement.elapsedS} s check exceeds the model allowance at that check’s time. It is still in the future for the selected time.</p>}
    <ExactValues title="Read the frozen independent clock checks" columns={['Elapsed time', 'Observed offset', 'Comparison with the model']}
      rows={timing.checked.map(point => [point.elapsedS + ' s', signed(point.offsetNs) + ' ns',
        (point.elapsedS > elapsed ? 'Future check. ' : '') + (point.withinBound ? 'Inside or at bound' : 'Exceeds bound')])} />
    <p className="lab-caption">The dashed line and hollow point show a magnitude allowance under a bounded rate error. The dash-dot line marks the inclusive timestamp requirement. The two filled squares are magnitudes of fixed synthetic observations from an independent clock. This example needs comparable independent evidence to confirm performance at any other time.</p>
  </Lab>;
}
