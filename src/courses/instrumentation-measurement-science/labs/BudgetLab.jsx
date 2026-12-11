import React, { useState } from 'react';
import { budgetEffects, combineBudget } from './models.js';
import { Controls, Curve, ExactValues, Metrics, ModelNote, Plot, Slider, color, displayUnit } from './views.jsx';

const rows = [
  { id: 'repeat', name: 'Repeat mean', evidence: 'Type A, repeat study' },
  { id: 'reference', name: 'Reference', evidence: 'Type B, certificate' },
  { id: 'enclosure', name: 'Enclosure', evidence: 'Type B, uniform bound' },
];
const temperatureLabel = displayUnit('°C', 3);
const midpoint = 20.06;
const threshold = 21;

export default function BudgetLab() {
  const [effects, setEffects] = useState(budgetEffects);
  const [correlation, setCorrelation] = useState(0);
  const [factor, setFactor] = useState(2);
  const activePair = effects.repeat > 0 && effects.reference > 0;
  const appliedCorrelation = activePair ? correlation : 0;
  const sum = combineBudget(appliedCorrelation, factor, 1, effects);
  const difference = combineBudget(appliedCorrelation, factor, -1, effects);
  const upper = midpoint + sum.expanded;
  const dependence = !activePair ? 'No active correlated pair'
    : appliedCorrelation === 0 ? 'Zero input correlation'
    : 'Correlation ' + appliedCorrelation.toFixed(1) + ' for the first two rows';
  const showShare = sum.variance > 0 && appliedCorrelation === 0;

  return <div className="extra-lab instrumentation-lab">
    <ModelNote>Synthetic standard effects are already in output units. The first two rows can share an effect. The enclosure row is independent of both. The first-order model forms a symmetric expanded half-width with the chosen factor and assigns no coverage probability.</ModelNote>
    <Controls>
      {rows.map(({ id, name }) => <Slider key={id} name={name + ' standard effect'}
        value={effects[id]} min={0} max={0.5} step={0.01} format={displayUnit('°C', 2)}
        onChange={value => setEffects(previous => ({ ...previous, [id]: value }))} />)}
      <Slider name="Input correlation" value={correlation} min={-1} max={1} step={0.1} format={value => activePair ? value.toFixed(1) : 'Pair inactive'} onChange={setCorrelation} />
      <Slider name="Coverage factor" value={factor} min={1} max={3} step={0.5} format={value => 'k = ' + value.toFixed(1)} onChange={setFactor} />
    </Controls>
    <Metrics items={[
      ['Propagation assumptions', dependence],
      ['Combined standard uncertainty · sum', temperatureLabel(sum.combined)],
      ['Expanded uncertainty · sum', temperatureLabel(sum.expanded) + ' at k = ' + factor.toFixed(1)],
      ['Combined standard uncertainty · difference', temperatureLabel(difference.combined)],
      ['Expanded uncertainty · difference', temperatureLabel(difference.expanded) + ' at k = ' + factor.toFixed(1)],
      ['Station upper-end decision', upper < threshold ? 'Below 21.00 °C under the rule' : 'Below threshold unconfirmed'],
    ]} />
    <p className="lab-caption">Row 1 shows the station estimate with the expanded sum budget. Its upper endpoint must be below the dash-dot 21 °C limit. Row 2 centres the difference budget at zero to compare half-widths on the same offset scale.</p>
    <Plot label={'Offsets from model centres. Row 1 is sum, row 2 is difference. ' + dependence + ', k = ' + factor.toFixed(1) + '.'}
      xLabel="Offset (°C)" yLabel="Model row" xDomain={[-3.6, 3.6]} yDomain={[0.5, 2.5]}
      xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, -1, 0, 1, 3]} yTicks={[1, 2]}>
      {(x, y, _top, bottom) => <>
        <line x1={x(threshold - midpoint)} x2={x(threshold - midpoint)} y1={y(1.45)} y2={bottom}
          stroke={color.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
        {[sum, difference].map(({ expanded }, index) => <g key={index + 1}>
          <rect x={x(-expanded)} y={y(index + 1) - 7} width={x(expanded) - x(-expanded)} height="14" fill={color.lime} fillOpacity="0.16" />
          <Curve points={[[-expanded, index + 1], [expanded, index + 1]]} x={x} y={y} />
          <circle cx={x(0)} cy={y(index + 1)} r="4" fill={color.lime} />
        </g>)}
      </>}
    </Plot>
    {showShare && <ul className="instrumentation-variance" aria-label="Variance shares at zero correlation">
      {rows.toSorted((a, b) => effects[b.id] - effects[a.id]).map(({ id, name }) => {
        const share = effects[id] ** 2 / sum.variance;
        return <li key={id}>
          <span>{name}</span>
          <meter aria-label={name + ' variance share'} min={0} max={1} value={share} />
          <span>{(100 * share).toFixed(1)}%</span>
        </li>;
      })}
    </ul>}
    <ExactValues title="Inspect uncertainty budget"
      columns={['Source', 'Evidence', 'Standard (°C)', 'Variance (°C²)', ...(showShare ? ['Sum share'] : [])]}
      rows={[
        ...rows.map(({ id, name, evidence }) => [
          name, evidence, effects[id].toFixed(3), (effects[id] ** 2).toFixed(4),
          ...(showShare ? [(100 * effects[id] ** 2 / sum.variance).toFixed(1) + '%'] : []),
        ]),
        ...(appliedCorrelation ? [['Pair contribution to sum variance', 'Twice the covariance between effects', '—', sum.covarianceTerm.toFixed(4)]] : []),
        ['Combined sum', sum.variance === 0 ? 'No active variance' : dependence, sum.combined.toFixed(3), sum.variance.toFixed(4), ...(showShare ? ['100%'] : [])],
      ]} />
  </div>;
}
