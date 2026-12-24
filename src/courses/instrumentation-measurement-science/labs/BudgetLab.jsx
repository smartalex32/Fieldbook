import React, { useState } from 'react';
import { budgetEffects, pairedBudget, pairedRepeat, stationBudget } from './models.js';
import { c, ControlGroup, Drawing, FigurePlot, Interval, inUnit, Lab, Label, Ledger, Legend, Mark, Metrics, NumberLine, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';

const stationRows = [
  { id: 'repeat', name: 'Repeat mean', short: 'repeats', evidence: 'Type A, repeat study' },
  { id: 'reference', name: 'Reference and calibration', short: 'reference', evidence: 'Reference chain and local correction study' },
  { id: 'enclosure', name: 'Enclosure', short: 'box', evidence: 'Type B, uniform bound' },
];
const stationMean = 20.06;
const threshold = 21;
const factorText = factor => `k = ${factor.toFixed(1)}`;

/** Each square has one standard effect as its side, so its area is a variance. The areas add. */
function VarianceSquares({ effects, combined }) {
  return <Drawing height={width => 128 + 1.37 * Math.min(170, (width - 60) / 1.5)} maxWidth={440} label={`Squares for the three effects add up to a square with a side of ${show(combined, 3)} degrees.`}>{(width, height) => {
    const scale = Math.min(170, (width - 60) / 1.5); const cell = width / 3; const base = 30 + 0.5 * scale; const side = combined * scale;
    return <>{stationRows.map(({ id, short }, k) => { const size = effects[id] * scale; const x = cell * (k + 0.5); return <g key={id}>{size > 0 ? <rect x={x - size / 2} y={base - size} width={size} height={size} fill={tone.spread} fillOpacity=".26" stroke={tone.spread} strokeWidth="1.8" /> : <path d={`M${x - 8} ${base}h16`} stroke={c.axis} strokeWidth="2" />}<Mark x={x} y={base + 18}>{short}</Mark><Mark x={x} y={base + 35}>{show(effects[id] ** 2, 4)}</Mark>{k < 2 && <Label x={cell * (k + 1)} y={base + 18} size={16}>+</Label>}</g>; })}
      {side > 0 && <rect x={width / 2 - side / 2} y={height - 28 - side} width={side} height={side} fill={tone.spread} fillOpacity=".5" stroke={tone.spread} strokeWidth="2.4" />}<Mark x={width / 2} y={height - 9}>{`total area ${show(combined ** 2, 4)} °C²`}</Mark></>;
  }}</Drawing>;
}

function StationBudget({ factor }) {
  const [effects, setEffects] = useState(budgetEffects);
  const { variance, combined, expanded } = stationBudget(factor, effects);
  const upper = stationMean + expanded;
  const below = upper < threshold;
  const share = id => variance > 0 ? show(100 * effects[id] ** 2 / variance, 1, '%') : 'none';
  return <>
    <StagePair>
      <PlotStage formula="areas add"><VarianceSquares effects={effects} combined={combined} /></PlotStage>
      <PlotStage formula={`half-width ${show(expanded, 2)} °C`} status={below ? 'below 21 °C' : 'not confirmed'} tone={below ? 'primary' : 'warning'}><Drawing height={190} maxWidth={460} label={`The interval reaches from ${show(stationMean - expanded, 2)} to ${show(upper, 2)} degrees. ${below ? 'It ends below the limit.' : 'It touches or crosses the limit.'}`}>{width => { const x = value => 20 + (value - 17) * (width - 40) / 6; return <>
        <rect x={x(threshold)} y="34" width={x(23) - x(threshold)} height="100" fill={tone.limit} fillOpacity=".18" /><path d={`M${x(threshold)} 34V134`} stroke={tone.limit} strokeWidth="2.6" strokeDasharray="8 4" /><Mark x={x(threshold)} y={24} color={tone.limit}>limit 21.00</Mark><Interval x1={x(stationMean - expanded)} x2={x(upper)} y={86} color={below ? tone.spread : tone.fault} h={22} /><NumberLine y={138} x1={20} x2={width - 20} domain={[17, 23]} ticks={[17, 18, 19, 20, 21, 22, 23].map(v => [v, String(v)])} /><Mark x={width / 2} y={182}>Stream temperature (°C)</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <ControlGroup title="Standard effects on the temperature">
      {stationRows.map(({ id, name }) => <Slider key={id} name={name + ' standard effect'} value={effects[id]} min={0} max={0.5} step={0.01} format={inUnit('°C', 2)} onChange={value => setEffects(previous => ({ ...previous, [id]: value }))} />)}
    </ControlGroup>
    <Metrics items={[['Combined standard uncertainty', show(combined, 3, '°C')], ['Expanded uncertainty', `${show(expanded, 3, '°C')} at ${factorText(factor)}`], ['Upper end', show(upper, 3, '°C')], ['Decision under the rule', below ? 'Below 21.00 °C' : 'Below 21.00 °C is not confirmed']]} />
    <Ledger label="Inspect station uncertainty budget" columns={['Source', 'Evidence', 'Standard (°C)', 'Variance (°C²)', 'Share of variance']} rows={[...stationRows.map(({ id, name, evidence }) => [name, evidence, show(effects[id], 3), show(effects[id] ** 2, 4), share(id)]), ['Combined standard uncertainty', 'Independent effects', show(combined, 3), show(variance, 4), variance > 0 ? '100%' : 'none'], ['Expanded uncertainty', factorText(factor), show(expanded, 3), '—', '—']]} />
  </>;
}

/** Running total of the variance: each block starts where the one before it ended. A part of zero is a grey line. */
function Steps({ parts, top, ticks, title, y, width }) {
  let total = 0; const names = ['A', 'B', 'link', 'repeats', 'total'];
  return <FigurePlot x={46} y={y} w={width - 60} h={82} xDomain={[0, 5]} yDomain={[0, top]} yTicks={ticks} yLabel={title}>{(px, py) => <>{[...parts, null].map((part, k) => { const from = part === null ? 0 : total; total += part ?? 0; const color = part === null ? tone.spread : part < 0 ? tone.truth : k === 2 ? tone.fault : tone.reading; return <g key={k}>{Math.abs(total - from) < 1e-9 ? <path d={`M${px(k + 0.18)} ${py(total)}H${px(k + 0.82)}`} stroke={c.axis} strokeWidth="1.4" /> : <rect x={px(k + 0.18)} y={py(Math.max(from, total))} width={px(0.64) - px(0)} height={Math.max(1.5, Math.abs(py(from) - py(total)))} fill={color} fillOpacity=".45" stroke={color} strokeWidth="1.4" />}<Mark x={px(k + 0.5)} y={y + 100}>{names[k]}</Mark></g>; })}</>}</FigurePlot>;
}

function PairedComparison({ factor }) {
  const [referenceA, setReferenceA] = useState(0.2);
  const [referenceB, setReferenceB] = useState(0.3);
  const [correlation, setCorrelation] = useState(0);
  const active = referenceA > 0 && referenceB > 0;
  const { covariance, average, difference } = pairedBudget(referenceA, referenceB, active ? correlation : 0, factor);
  const pair = active ? show(correlation, 1) : 'no pair, one effect is zero';
  const results = [['Bath average', average], ['A minus B', difference]];
  return <>
    <StagePair>
      <PlotStage formula="variance, step by step"><Drawing height={280} maxWidth={460} label={`Variance of the average is ${show(average.variance, 4)} and of the difference ${show(difference.variance, 4)} square degrees.`}>{width => <>
        <Steps width={width} y={34} title="average (°C²)" top={0.1} ticks={[[0, '0'], [0.05, '0.05'], [0.1, '0.10']]} parts={[referenceA ** 2 / 4, referenceB ** 2 / 4, average.crossTerm, pairedRepeat ** 2 / 2]} />
        <Steps width={width} y={176} title="A minus B (°C²)" top={0.4} ticks={[[0, '0'], [0.2, '0.2'], [0.4, '0.4']]} parts={[referenceA ** 2, referenceB ** 2, difference.crossTerm, 2 * pairedRepeat ** 2]} /></>}</Drawing></PlotStage>
      <PlotStage formula={`intervals at ${factorText(factor)}`}><Drawing height={280} maxWidth={460} label={`Half-widths are ${show(average.expanded, 2)} degrees for the average and ${show(difference.expanded, 2)} degrees for A minus B.`}>{width => { const x = value => width / 2 + value * (width - 40) / 4; return <>
        {results.map(([name, result], k) => <g key={name}><Mark x={width / 2} y={50 + 92 * k}>{`${name}: ±${show(result.expanded, 2, '°C')}`}</Mark><Interval x1={x(-result.expanded)} x2={x(result.expanded)} y={78 + 92 * k} h={22} color={k ? tone.model : tone.spread} /></g>)}<NumberLine y={222} x1={20} x2={width - 20} domain={[-2, 2]} ticks={[[-2, '−2'], [-1, '−1'], [0, '0'], [1, '1'], [2, '2']]} /><Mark x={width / 2} y={264}>Distance from each result (°C)</Mark></>; }}</Drawing></PlotStage>
    </StagePair>
    <Legend items={[['One input', tone.reading], ['Link adds', tone.fault], ['Link removes', tone.truth], ['Total', tone.spread]]} />
    <ControlGroup title="Two probes and one reference">
      <Slider name="Probe A reference standard uncertainty" value={referenceA} min={0} max={0.3} step={0.01} format={inUnit('°C', 2)} onChange={setReferenceA} />
      <Slider name="Probe B reference standard uncertainty" value={referenceB} min={0} max={0.3} step={0.01} format={inUnit('°C', 2)} onChange={setReferenceB} />
      {active && <Slider name="Reference error correlation" value={correlation} min={-1} max={1} step={0.1} format={value => show(value, 1)} onChange={setCorrelation} />}
    </ControlGroup>
    <Metrics items={[['Correlation used', pair], ['Average: combined', show(average.combined, 3, '°C')], ['Average: expanded', show(average.expanded, 3, '°C')], ['A minus B: combined', show(difference.combined, 3, '°C')], ['A minus B: expanded', show(difference.expanded, 3, '°C')]]} />
    <Ledger label="Inspect paired uncertainty budgets" columns={['Quantity', 'Bath average', 'A minus B']} rows={[
      ['Sensitivity to A', '+0.5', '+1'], ['Sensitivity to B', '+0.5', '−1'],
      ['Probe A reference variance (°C²)', show(referenceA ** 2 / 4, 4), show(referenceA ** 2, 4)], ['Probe B reference variance (°C²)', show(referenceB ** 2 / 4, 4), show(referenceB ** 2, 4)],
      ['Independent repeat variance (°C²)', show(pairedRepeat ** 2 / 2, 4), show(2 * pairedRepeat ** 2, 4)], ['Input covariance (°C²)', show(covariance, 4), show(covariance, 4)],
      ['Link term in result variance (°C²)', show(average.crossTerm, 4), show(difference.crossTerm, 4)], ['Combined variance (°C²)', show(average.variance, 4), show(difference.variance, 4)],
      ['Combined standard uncertainty (°C)', show(average.combined, 3), show(difference.combined, 3)], ['Expanded uncertainty (°C)', show(average.expanded, 3), show(difference.expanded, 3)]]} />
  </>;
}

export default function BudgetLab() {
  const [mode, setMode] = useState('station');
  const [factor, setFactor] = useState(2);
  return <Lab caption={mode === 'station'
    ? 'The estimate is the corrected stream mean of 20.06 °C. The three effects are independent in this example. The factor sets the width that you report. It does not by itself give a probability.'
    : 'Both probes sit in the same stirred bath and were corrected with the same reference thermometer. The link between their remaining errors can be positive or negative. Each probe also has its own repeat effect of 0.10 °C. In real work the correlation must come from data or from the calibration model.'}>
    <Select name="Measurement case" value={mode} onChange={setMode} options={[['station', 'Single stream station'], ['paired', 'Two probes in one bath']]} />
    {mode === 'station' ? <StationBudget factor={factor} /> : <PairedComparison factor={factor} />}
    <ControlGroup title="Reporting"><Slider name="Coverage factor" value={factor} min={1} max={3} step={0.5} format={factorText} onChange={setFactor} /></ControlGroup>
  </Lab>;
}
