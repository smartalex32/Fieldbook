import React, { useState } from 'react';
import { budgetEffects, pairedBudget, pairedRepeat, stationBudget } from './models.js';
import { Controls, Curve, ExactValues, Legend, Metrics, ModelNote, Plot, Select, Slider, color, displayUnit } from './views.jsx';

const stationRows = [
  { id: 'repeat', name: 'Repeat mean', evidence: 'Type A, repeat study' },
  { id: 'reference', name: 'Reference and calibration', evidence: 'Reference chain and local correction study' },
  { id: 'enclosure', name: 'Enclosure', evidence: 'Type B, uniform bound' },
];
const temperatureLabel = displayUnit('°C', 3);
const effectLabel = displayUnit('°C', 2);
const stationMean = 20.06;
const threshold = 21;

export default function BudgetLab() {
  const [mode, setMode] = useState('station');
  const [factor, setFactor] = useState(2);

  return <div className="extra-lab instrumentation-lab">
    <Controls>
      <Select name="Measurement case" value={mode} onChange={setMode}
        options={[['station', 'Single stream station'], ['paired', 'Two probes in one bath']]} />
      <Slider name="Coverage factor" value={factor} min={1} max={3} step={0.5}
        format={value => 'k = ' + value.toFixed(1)} onChange={setFactor} />
    </Controls>
    {mode === 'station' ? <StationBudget factor={factor} /> : <PairedComparison factor={factor} />}
  </div>;
}

function Interval({ centre, expanded, row, x, y }) {
  const low = x(centre - expanded);
  const high = x(centre + expanded);
  return <g>
    <rect x={low} y={y(row) - 7} width={high - low} height="14" fill={color.lime} fillOpacity="0.16" />
    <Curve points={[[centre - expanded, row], [centre + expanded, row]]} x={x} y={y} />
    <circle cx={x(centre)} cy={y(row)} r="4" fill={color.lime} />
  </g>;
}

function StationBudget({ factor }) {
  const [effects, setEffects] = useState(budgetEffects);
  const { variance, combined, expanded } = stationBudget(factor, effects);
  const upper = stationMean + expanded;
  const decision = upper < threshold ? 'Below 21.00 °C under the rule' : 'Below threshold unconfirmed';
  const share = id => effects[id] ** 2 / variance;

  return <>
    <ModelNote>This ten-minute stream mean is already corrected for the local calibration discrepancy. The three standard effects are in temperature units and independent in this teaching case. The coverage factor sets the symmetric half-width. A coverage probability requires additional evidence.</ModelNote>
    <Controls>
      {stationRows.map(({ id, name }) => <Slider key={id} name={name + ' standard effect'}
        value={effects[id]} min={0} max={0.5} step={0.01} format={effectLabel}
        onChange={value => setEffects(previous => ({ ...previous, [id]: value }))} />)}
    </Controls>
    <Metrics items={[
      ['Combined standard uncertainty', temperatureLabel(combined)],
      ['Expanded uncertainty', temperatureLabel(expanded) + ' at k = ' + factor.toFixed(1)],
      ['Upper endpoint', temperatureLabel(upper)],
      ['Station upper-end decision', decision],
    ]} />
    <Plot label={'Stream mean and its expanded interval. ' + decision + '.'}
      xLabel="Stream temperature (°C)" xDomain={[17, 23]} yDomain={[0, 2]}
      xTicks={[17, 18, 19, 20, 21, 22, 23]} compactXTicks={[17, 19, 21, 23]} yTicks={[]}>
      {(x, y, top, bottom) => <>
        <line x1={x(threshold)} x2={x(threshold)} y1={top} y2={bottom}
          stroke={color.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
        <Interval centre={stationMean} expanded={expanded} row={1} x={x} y={y} />
      </>}
    </Plot>
    <Legend items={[[ 'Dashed interval and estimate dot', color.lime ], [ 'Dash-dot project limit', color.amber ]]} />
    {variance > 0 && <ul className="instrumentation-variance" aria-label="Independent variance shares">
      {stationRows.toSorted((a, b) => effects[b.id] - effects[a.id]).map(({ id, name }) => <li key={id}>
        <span>{name}</span>
        <meter aria-label={name + ' variance share'} min={0} max={1} value={share(id)} />
        <span>{(100 * share(id)).toFixed(1)}%</span>
      </li>)}
    </ul>}
    <ExactValues title="Inspect station uncertainty budget"
      columns={['Source', 'Evidence', 'Standard (°C)', 'Variance (°C²)', ...(variance > 0 ? ['Variance share'] : [])]}
      rows={[
        ...stationRows.map(({ id, name, evidence }) => [
          name, evidence, effects[id].toFixed(3), (effects[id] ** 2).toFixed(4),
          ...(variance > 0 ? [(100 * share(id)).toFixed(1) + '%'] : []),
        ]),
        ['Combined standard uncertainty', variance > 0 ? 'Independent effects' : 'No active variance', combined.toFixed(3),
          variance.toFixed(4), ...(variance > 0 ? ['100%'] : [])],
        ['Expanded uncertainty', 'k = ' + factor.toFixed(1), expanded.toFixed(3), '—', ...(variance > 0 ? ['—'] : [])],
      ]} />
  </>;
}

function PairedComparison({ factor }) {
  const [referenceA, setReferenceA] = useState(0.2);
  const [referenceB, setReferenceB] = useState(0.3);
  const [correlation, setCorrelation] = useState(0);
  const activePair = referenceA > 0 && referenceB > 0;
  const { covariance, average, difference } = pairedBudget(referenceA, referenceB, activePair ? correlation : 0, factor);
  const dependence = !activePair ? 'Pair inactive because one reference effect is zero'
    : correlation === 0 ? 'Zero input correlation'
    : 'Reference error correlation ' + correlation.toFixed(1);

  return <>
    <ModelNote>Probes A and B measure the same steady, stirred bath at the same time and depth. Averaging their temperatures gives a bath estimate. Subtracting B from A tests probe agreement under those conditions.</ModelNote>
    <ModelNote>The two related inputs are the remaining calibration errors in A and B after transfer from the same reference thermometer near this bath temperature. A’s correction used a reading just below the test temperature and B’s used one just above it. A reference offset can shift both corrections the same way. An error in the reference slope can shift them in opposite directions. Try hypothetical correlations here. In practice, use the calibration model or paired data to justify the correlation. Each probe also has an independent {effectLabel(pairedRepeat)} repeat-mean effect.</ModelNote>
    <Controls>
      <Slider name="Probe A reference standard uncertainty" value={referenceA} min={0} max={0.5} step={0.01}
        format={effectLabel} onChange={setReferenceA} />
      <Slider name="Probe B reference standard uncertainty" value={referenceB} min={0} max={0.5} step={0.01}
        format={effectLabel} onChange={setReferenceB} />
      <Slider name="Reference error correlation" value={correlation} min={-1} max={1} step={0.1}
        format={value => activePair ? value.toFixed(1) : 'Pair inactive'} onChange={setCorrelation} />
    </Controls>
    <Metrics items={[
      ['Propagation assumption', dependence],
      ['Combined standard uncertainty · average', temperatureLabel(average.combined)],
      ['Expanded uncertainty · average', temperatureLabel(average.expanded) + ' at k = ' + factor.toFixed(1)],
      ['Combined standard uncertainty · A minus B', temperatureLabel(difference.combined)],
      ['Expanded uncertainty · A minus B', temperatureLabel(difference.expanded) + ' at k = ' + factor.toFixed(1)],
    ]} />
    <p className="lab-caption">Each dashed interval is centred at zero offset from its own result. Compare the widths. Use measured readings to test agreement in a real comparison.</p>
    <Plot label={'Expanded uncertainty offsets for the bath average and the probe difference A minus B. ' + dependence + '.'}
      xLabel="Offset from each result (°C)" xDomain={[-3.3, 3.3]} yDomain={[0.5, 2.5]}
      xTicks={[-3, -2, -1, 0, 1, 2, 3]} compactXTicks={[-3, -1.5, 0, 1.5, 3]} yTicks={[]}>
      {(x, y) => <>
        <text x={x(-3)} y={y(2) - 14}>Bath average</text>
        <Interval centre={0} expanded={average.expanded} row={2} x={x} y={y} />
        <text x={x(-3)} y={y(1) - 14}>A minus B</text>
        <Interval centre={0} expanded={difference.expanded} row={1} x={x} y={y} />
      </>}
    </Plot>
    <Legend items={[[ 'Dashed expanded interval and centre dot', color.lime ]]} />
    <ExactValues title="Inspect paired uncertainty budgets"
      columns={['Quantity', 'Bath average', 'A minus B']}
      rows={[
        ['Sensitivity to A', '+0.5', '+1'],
        ['Sensitivity to B', '+0.5', '−1'],
        ['Probe A reference variance contribution (°C²)', formatVariance(referenceA ** 2 / 4), formatVariance(referenceA ** 2)],
        ['Probe B reference variance contribution (°C²)', formatVariance(referenceB ** 2 / 4), formatVariance(referenceB ** 2)],
        ['Independent repeat variance contribution (°C²)', formatVariance(pairedRepeat ** 2 / 2), formatVariance(2 * pairedRepeat ** 2)],
        ['Input covariance (°C²)', formatVariance(covariance), formatVariance(covariance)],
        ['Cross term in result variance (°C²)', formatVariance(average.crossTerm), formatVariance(difference.crossTerm)],
        ['Combined variance (°C²)', formatVariance(average.variance), formatVariance(difference.variance)],
        ['Combined standard uncertainty (°C)', average.combined.toFixed(3), difference.combined.toFixed(3)],
        ['Expanded uncertainty (°C)', average.expanded.toFixed(3), difference.expanded.toFixed(3)],
      ]} />
    <p className="lab-caption">The cross term is twice the input covariance times both signed sensitivities. The paired calculations use first-order propagation with the stated independent repeat effects. Justify any coverage probability separately from the choice of half-width.</p>
  </>;
}

const formatVariance = value => value.toFixed(4).replace(/^-0\.0000$/, '0.0000');
