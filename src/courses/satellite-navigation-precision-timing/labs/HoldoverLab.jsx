import React, { useState } from 'react';
import { holdoverBudget, timingDecision, TIMESTAMP_REQUIREMENT_NS } from './models.js';
import { ExactValues, Lab, Metrics, Plot, Select, signed, Slider, unit } from './views.jsx';

const statuses = {
  accepted: 'Use the fresh accepted update.',
  holdover: 'Holdover within the example time allowance.',
  withhold: 'Withhold synchronized timestamps or use qualified fallback.',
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
  const comparisonNote = timing.checked.every(point => point.withinBound)
    ? 'Both frozen checks are inside the displayed bound at their measurement times.'
    : 'A frozen check exceeds the displayed bound at its measurement time. Once that check is reached, the station withholds synchronized output until it verifies the model or uses a qualified fallback.';
  return <Lab controls={<>
    <Slider name="Time since last accepted update" value={elapsed} onChange={setElapsed}
      min={0} max={120} format={unit('s')} />
    <Slider name="Maximum rate error" value={rate} onChange={setRate}
      min={0} max={10} format={unit('ppb')} />
    <Select name="Recorded receiver report" value={report} onChange={setReport}
      options={ [['valid', 'Valid'], ['unavailable', 'Unavailable'], ['inconsistent', 'Inconsistent']] } />
  </>}>
    <p role="status">{statuses[timing.status]}</p>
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
    <ExactValues title="Read the frozen independent clock checks" columns={['Elapsed time', 'Observed offset', 'Comparison with the model']}
      rows={timing.checked.map(point => [point.elapsedS + ' s', signed(point.offsetNs) + ' ns', point.withinBound ? 'Inside or at bound' : 'Exceeds bound'])} />
    <p className="lab-caption">The dashed line and hollow point show a magnitude allowance under a bounded rate error. The dash-dot line marks the inclusive timestamp requirement. The two filled squares are magnitudes of fixed synthetic observations from an independent clock. {comparisonNote} This example needs comparable independent evidence to confirm performance at any other time.</p>
  </Lab>;
}
