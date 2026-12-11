import React, { useState } from 'react';
import { correctionBudget } from './models.js';
import { ExactValues, Lab, Metrics, Plot, Select, signed, Slider } from './views.jsx';

const metres = value => value === null ? 'Unavailable' : signed(value) + ' m';

export default function CorrectionLab({ mode = 'range', estimatedCommonM = 6, applied = false }) {
  const initial = correctionBudget(estimatedCommonM, applied);
  const [estimate, setEstimate] = useState(initial ? estimatedCommonM : 6);
  const [apply, setApply] = useState(initial ? applied : false);
  const [reference, setReference] = useState('available');
  const available = reference === 'available';
  const budget = correctionBudget(estimate, apply, available);
  const bars = [
    ['Raw', budget.rawM],
    ['Applied', budget.appliedM],
    ['Remaining', budget.correctedM],
  ];
  const items = [
    ['Synthetic raw error', metres(budget.rawM)],
    ['Applied adjustment', metres(budget.appliedM)],
    ['Synthetic remaining error', metres(budget.correctedM)],
  ];
  if (mode === 'uncertainty') items.push(['Independent range standard uncertainty', budget.rangeStdM + ' m']);

  return <Lab controls={<>
    {mode === 'reference' && <Select name="Reference evidence" value={reference} onChange={setReference}
      options={ [['available', 'Available'], ['missing', 'Missing']] } />}
    <Slider name="Estimated common contribution" value={estimate} onChange={setEstimate}
      min={-6} max={12} format={metres} />
    <label className="station-checkbox">
      <input type="checkbox" checked={apply} onChange={event => setApply(event.target.checked)} />
      Apply reference estimate
    </label>
  </>}>
    {mode === 'reference' && <p role="status">{available ? 'Reference available.' : 'Correction unavailable. The raw error remains available in the synthetic case.'}</p>}
    <Metrics items={items} />
    <Plot label="Signed synthetic range error, applied adjustment and remaining result"
      xLabel="Range effect (m)" yLabel="Ledger step" xDomain={[-15, 15]} yDomain={[0.5, 3.5]}
      xTicks={[-15, -10, -5, 0, 5, 10, 15]} compactXTicks={[-15, 0, 15]} yTicks={[1, 2, 3]}>
      {(x, y, top, bottom) => <>
        <line className="station-reference" x1={x(0)} x2={x(0)} y1={top} y2={bottom} />
        {bars.map(([name, value], index) => {
          const yy = y(3 - index);
          if (value === null) return <text key={name} x={x(0) + 10} y={yy + 5}>Unavailable</text>;
          if (value === 0) return <circle key={name} className="station-model-point" cx={x(0)} cy={yy} r="4" />;
          return <rect key={name} className={index === 0 ? 'station-observation' : 'station-model-bar'}
            x={Math.min(x(0), x(value))} y={yy - 7} width={Math.abs(x(value) - x(0))} height="14" />;
        })}
      </>}
    </Plot>
    <ExactValues title="Inspect signed range terms" columns={['Term', 'Value']}
      rows={[
        ...budget.errorTerms.map(([name, value]) => [name, metres(value)]),
        ['Common contribution', metres(budget.commonM)], ['Local rover contribution', metres(budget.localM)],
        ['Step 3 · raw', metres(budget.rawM)], ['Step 2 · applied', metres(budget.appliedM)],
        ['Step 1 · remaining', metres(budget.correctedM)],
      ]} />
    {mode === 'uncertainty' && <ExactValues title="Inspect independent spread terms" columns={['Term', 'Standard uncertainty']}
      rows={[
        ...budget.independentSpreadM.map((value, index) => ['Independent contributor ' + (index + 1), value + ' m']),
        ['Root-sum-square', budget.rangeStdM + ' m'],
      ]} />}
    <p className="lab-caption">Step 3 shows the raw synthetic error. Step 2 shows the signed adjustment and step 1 shows the remaining model error. A circle marks a zero adjustment. This one-satellite model keeps the receiver clock fixed and leaves the local rover contribution in place. {mode === 'uncertainty' && 'The independent zero-mean spread inputs are separate from the signed terms.'}</p>
  </Lab>;
}
