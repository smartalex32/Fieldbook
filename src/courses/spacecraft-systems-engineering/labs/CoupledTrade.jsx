import React, { useState } from 'react';
import { HaloLabel, Lab, Legend, PlotStage, Slider, fixed, format, percent, tone, useMeasuredWidth } from './LabParts.jsx';
import { coupledTrade } from './models.js';


function marginText(margin) {
  if (!Number.isFinite(margin)) return 'no demand';
  return (margin >= 0 ? '+' : '−') + fixed(Math.abs(margin) * 100, 1) + '%';
}

/** Five normalised margins on a container-fitted SVG (one viewBox unit per CSS pixel). */
function ResourceMargins({ checks, binding }) {
  const [ref, width] = useMeasuredWidth();
  const valueWidth = 86;
  const left = 14;
  const right = Math.max(left + 150, width - valueWidth - 10);
  const zero = (left + right) / 2;
  const half = (right - left) / 2;
  const x = value => zero + Math.max(-1, Math.min(1, value)) * half;
  const narrow = right - left < 260;
  const ticks = narrow ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1];
  const top = 26;
  const rowH = 52;
  const axisY = top + checks.length * rowH + 4;
  const height = axisY + 40;
  return <figure ref={ref} className="lab-figure spacecraft-bars">
    <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Five normalised margins shown as passing to the right or failing to the left of zero">
      <rect x={left} y={top - 6} width={zero - left} height={axisY - top + 6} fill={tone.danger} fillOpacity="0.05" />
      <rect x={zero} y={top - 6} width={right - zero} height={axisY - top + 6} fill={tone.success} fillOpacity="0.05" />
      {ticks.map(tick => <g key={tick}>
        {tick !== 0 && <line x1={x(tick)} x2={x(tick)} y1={top - 6} y2={axisY} stroke={tone.grid} />}
        <text x={x(tick)} y={axisY + 17} textAnchor={tick === -1 ? 'start' : tick === 1 ? 'end' : 'middle'} className="spacecraft-tick">
          {(tick > 0 ? '+' : tick < 0 ? '−' : '') + Math.abs(tick * 100) + '%'}
        </text>
      </g>)}
      <line x1={left} x2={right} y1={axisY} y2={axisY} stroke={tone.axis} />
      <HaloLabel x={left} y={14} anchor="start" size={11} weight={600} mono fill={tone.danger} halo={tone.plot}>← FAIL</HaloLabel>
      {!narrow && <HaloLabel x={zero} y={14} size={11} weight={600} mono fill={tone.signal} halo={tone.plot}>0% · limit</HaloLabel>}
      <HaloLabel x={right} y={14} anchor="end" size={11} weight={600} mono fill={tone.success} halo={tone.plot}>PASS →</HaloLabel>
      {checks.map((check, index) => {
        const rowTop = top + index * rowH;
        const barY = rowTop + 20;
        const isBinding = check.key === binding.key;
        const fill = check.pass ? tone.success : tone.danger;
        const end = x(Number.isFinite(check.margin) ? check.margin : 1);
        const capped = !Number.isFinite(check.margin) || Math.abs(check.margin) > 1;
        return <g key={check.key}>
          {isBinding && <rect x={2} y={rowTop - 2} width={width - 4} height={rowH - 4} rx="6"
            fill={tone.amber} fillOpacity="0.12" stroke={tone.amber} strokeWidth="1.2" />}
          <HaloLabel x={left} y={rowTop + 13} anchor="start" size={width < 300 ? 11.5 : 12.5} weight={650} fill={tone.ink}
            halo={isBinding ? 'transparent' : tone.plot} strokeWidth={isBinding ? 0 : 3.5}>
            {check.label + (isBinding ? ' · binding' : '')}
          </HaloLabel>
          <line x1={zero} x2={zero} y1={barY - 4} y2={barY + 24} stroke={tone.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
          <rect x={Math.min(zero, end)} y={barY} width={Math.max(1.5, Math.abs(end - zero))} height="20" rx="2"
            fill={fill} fillOpacity="0.8" stroke={fill} strokeWidth="1.2" />
          {capped && <path d={check.margin < 0
            ? `M${end + 7} ${barY + 3}l-6 7 6 7`
            : `M${end - 7} ${barY + 3}l6 7 -6 7`} fill="none" stroke={tone.plot} strokeWidth="2" />}
          <rect x={width - valueWidth} y={barY - 1} width={valueWidth - 6} height="22" rx="5"
            fill={check.pass ? 'var(--lab-success-soft, transparent)' : 'var(--lab-danger-soft, transparent)'}
            stroke={check.pass ? 'var(--lab-success-line, currentColor)' : 'var(--lab-danger-line, currentColor)'} />
          <text x={width - 9 - valueWidth / 2 + 3} y={barY + 14.5} textAnchor="middle" className="spacecraft-value"
            style={{ fill: fill, fontSize: 12 }}>{marginText(check.margin)}</text>
        </g>;
      })}
    </svg>
    <div className="spacecraft-legend"><Legend items={[
      ['Pass margin', tone.success, 'band'], ['Fail margin', tone.danger, 'band'],
      ['Binding constraint', tone.amber, 'band'], ['Zero-margin limit', tone.amber, 'dashdot'],
    ]} /></div>
  </figure>;
}

const shownValue = (check, value) => {
  if (check.key === 'thermal') return format('°C', 2)(value - 273.15);
  if (check.key === 'battery') return percent(value);
  return format(check.unit + (check.key === 'data' ? '/day' : ''), 2)(value);
};

export default function CoupledTrade() {
  const [imagingMinPerOrbit, setImaging] = useState(6);
  const [arrayAreaM2, setArray] = useState(0.45);
  const [batteryWh, setBattery] = useState(120);
  const [radiatorAreaM2, setRadiator] = useState(0.05);
  const [contactMinPerDay, setContact] = useState(32);
  const trade = coupledTrade({ imagingMinPerOrbit, arrayAreaM2, batteryWh, radiatorAreaM2, contactMinPerDay });
  if (!trade) return <p role="status">Choose a positive battery and radiator size and an imaging duration within sunlight.</p>;
  const failures = trade.checks.filter(check => !check.pass).length;
  return <Lab scope="Inputs: orbit, instrument needs and supplied contact scenario. Model: five coupled resource checks. Decision: does the proposed imaging time fit these budgets?"
    controls={<>
      <Slider name="Imaging per orbit" min={0} max={20} value={imagingMinPerOrbit} onChange={setImaging} format={format('min')} />
      <Slider name="Solar array area" min={0.24} max={0.75} step={0.01} value={arrayAreaM2} onChange={setArray} format={format('m²', 2)} />
      <Slider name="Battery capacity" min={65} max={200} value={batteryWh} onChange={setBattery} format={format('Wh')} />
      <Slider name="Instrument radiator area" min={0.03} max={0.11} step={0.005} value={radiatorAreaM2} onChange={setRadiator} format={format('m²', 3)} />
      <Slider name="Supplied daily contact" min={0} max={60} value={contactMinPerDay} onChange={setContact} format={format('min/day')} />
    </>}
    metrics={[
      ['Decision', trade.feasible ? 'All five checks pass' : 'At least one check fails', trade.feasible ? 'success' : 'danger'],
      ['Binding check', trade.binding.label, 'signal'],
      ['Binding margin', percent(trade.binding.margin), trade.binding.pass ? 'success' : 'danger'],
      ['Planned science time', fixed(trade.scienceMinPerDay, 1) + ' min/day', 'primary'],
      ['Continuous heater estimate', fixed(trade.heaterW, 2) + ' W'],
    ]}
    assumptions="Input scenario uses a 550 km circular orbit with 35.6 min worst-case eclipse. Instrument heating is an orbit-average, one-node estimate. The 48 W base load includes 8 W of payload standby. Both power checks use 85% direct-path, 85% charge and 90% discharge efficiency. The battery starts full and is followed for three orbits. Bars are capped at ±100%; the table preserves exact margins. The data check uses daily totals. Confirm the contacts and check recorder fill between them separately."
    headers={['Check', 'Model or supply', 'Limit or demand', 'Margin', 'Decision']}
    rows={trade.checks.map(check => [
      check.label, shownValue(check, check.value), shownValue(check, check.limit),
      Number.isFinite(check.margin) ? percent(check.margin) : 'No science demand',
      check.pass ? 'Pass' : 'Fail',
    ])}>
    <PlotStage formula="margin = (supply − demand) / demand"
      status={trade.feasible ? 'ALL FIVE CHECKS PASS' : 'CONSTRAINT BINDING · ' + failures + ' FAILING'}
      tone={trade.feasible ? 'success' : 'danger'}
      captionLeft={'Binding: ' + trade.binding.label + ' ' + marginText(trade.binding.margin)}
      captionRight={fixed(trade.scienceMinPerDay, 0) + ' min/day science'}>
      <ResourceMargins checks={trade.checks} binding={trade.binding} />
    </PlotStage>
  </Lab>;
}
