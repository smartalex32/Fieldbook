import React, { useState } from 'react';
import { Lab, Slider, color, fixed, format, percent } from './LabParts.jsx';
import { coupledTrade } from './models.js';

function ResourceMargins({ checks }) {
  const zero = 280;
  const extent = 126;
  const signWidth = value => Math.min(1, Math.abs(value)) * extent;
  return <figure className="lab-figure extra-plot">
    <svg viewBox="0 0 425 220" role="img" aria-label="Five normalised margins shown as passing to the right or failing to the left of zero">
      <line x1={zero} x2={zero} y1="30" y2="195" stroke={color.amber} strokeWidth="2" strokeDasharray="8 3 2 3" />
      <text x={zero} y="17" textAnchor="middle">0% · limit</text>
      {checks.map((check, index) => {
        const y = 35 + index * 33;
        const w = signWidth(check.margin);
        const tone = check.pass ? color.teal : 'var(--chart-rose)';
        return <g key={check.key}>
          <text x="14" y={y + 13}>{check.label}</text>
          <rect x={check.pass ? zero : zero - w} y={y} width={w} height="18" fill={tone}
            fillOpacity="0.22" stroke={tone} strokeDasharray="6 4" />
        </g>;
      })}
      <text x="185" y="214" textAnchor="middle">Fail ←</text>
      <text x="365" y="214" textAnchor="middle">→ Pass</text>
    </svg>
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
  return <Lab scope="Inputs: orbit, instrument needs and supplied contact scenario. Model: five coupled resource checks. Decision: a feasible imaging schedule."
    controls={<>
      <Slider name="Imaging per orbit" min={0} max={20} value={imagingMinPerOrbit} onChange={setImaging} format={format('min')} />
      <Slider name="Solar array area" min={0.24} max={0.75} step={0.01} value={arrayAreaM2} onChange={setArray} format={format('m²', 2)} />
      <Slider name="Battery capacity" min={65} max={200} value={batteryWh} onChange={setBattery} format={format('Wh')} />
      <Slider name="Instrument radiator area" min={0.03} max={0.11} step={0.005} value={radiatorAreaM2} onChange={setRadiator} format={format('m²', 3)} />
      <Slider name="Supplied daily contact" min={0} max={60} value={contactMinPerDay} onChange={setContact} format={format('min/day')} />
    </>}
    metrics={[
      ['Decision', trade.feasible ? 'All five checks pass' : 'At least one check fails'],
      ['Binding check', trade.binding.label],
      ['Binding margin', percent(trade.binding.margin)],
      ['Planned science time', fixed(trade.scienceMinPerDay, 1) + ' min/day'],
      ['Continuous heater estimate', fixed(trade.heaterW, 2) + ' W'],
    ]}
    assumptions="Input scenario uses a 550 km circular orbit with 35.6 min worst-case eclipse. Instrument heating is an orbit-average, one-node estimate. The 48 W base load includes 8 W of payload standby. Both power checks use 85% direct-path, 85% charge and 90% discharge efficiency. The battery starts full and is followed for three orbits. Bars are capped at ±100%; the table preserves exact margins. Contact availability and confirmation are external."
    headers={['Check', 'Model or supply', 'Limit or demand', 'Margin', 'Decision']}
    rows={trade.checks.map(check => [
      check.label, shownValue(check, check.value), shownValue(check, check.limit),
      Number.isFinite(check.margin) ? percent(check.margin) : 'No science demand',
      check.pass ? 'Pass' : 'Fail',
    ])}>
    <ResourceMargins checks={trade.checks} />
  </Lab>;
}
