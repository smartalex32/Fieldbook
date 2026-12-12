import React, { useState } from 'react';
import { holdoverBudget, timingDecision, TIMESTAMP_REQUIREMENT_NS } from './models.js';
import {
  ExactValues, Lab, Legend, Metrics, Plot, PlotStage, Select, signed, Slider, StatusBanner, unit,
} from './views.jsx';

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

const tones = { accepted: 'success', holdover: 'signal', withhold: 'danger' };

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
  // Inclusive crossing of the requirement by the linear allowance ε₀ + |ḟ|·t.
  const expiryS = rate > 0 ? (TIMESTAMP_REQUIREMENT_NS - initialNs) / rate : null;
  const expiryInView = expiryS !== null && expiryS <= 120;
  const within = timing.usable;
  const tone = tones[timing.status];

  return <Lab
    visual={<PlotStage formula="|ε(t)| ≤ ε₀ + |ḟ|·t" status={within ? 'WITHIN ' + TIMESTAMP_REQUIREMENT_NS + ' ns' : 'EXCEEDS REQUIREMENT'}
      tone={within ? 'success' : 'danger'}
      captionLeft={expiryInView ? 'Allowance reaches ' + TIMESTAMP_REQUIREMENT_NS + ' ns at ' + Number(expiryS.toFixed(1)) + ' s'
        : 'Allowance stays inside the requirement to 120 s'}
      captionRight={'ε₀ = ' + initialNs + ' ns · |ḟ| = ' + rate + ' ppb'}>
      <Plot label="Magnitude of independent clock checks, holdover allowance and timestamp requirement"
        xLabel="Time since acceptance (s)" yUnit="Time magnitude (ns)"
        xDomain={[0, 120]} yDomain={[0, extent]} xTicks={[0, 30, 60, 90, 120]} yTicks={yTicks}>
        {(x, y, top, bottom, left, right) => {
          const requirementY = y(TIMESTAMP_REQUIREMENT_NS);
          const expiryX = expiryInView ? x(expiryS) : null;
          const calloutLeft = expiryX !== null && expiryX > (left + right) / 2;
          return <>
            <rect x={left} y={requirementY} width={right - left} height={bottom - requirementY}
              fill="var(--lab-success)" opacity="0.08" />
            <rect x={left} y={top} width={right - left} height={requirementY - top}
              fill="var(--lab-danger)" opacity="0.06" />
            <text x={right - 6} y={Math.min(bottom - 4, requirementY + 15)} textAnchor="end"
              style={{ fill: 'var(--lab-success)', fontWeight: 600 }}>
              WITHIN {TIMESTAMP_REQUIREMENT_NS} ns
            </text>
            <text x={right - 6} y={top + 14} textAnchor="end" style={{ fill: 'var(--lab-danger)', fontWeight: 600 }}>
              EXCEEDS REQUIREMENT
            </text>
            <path d={`M${x(first)} ${y(initialNs)}L${x(120)} ${y(initialNs)}L${x(120)} ${y(end)}Z`}
              fill="var(--chart-primary)" opacity="0.1" />
            <line x1={x(first)} x2={x(120)} y1={y(initialNs)} y2={y(initialNs)}
              stroke="var(--lab-muted)" strokeWidth="1" strokeDasharray="2 3" />
            <line className="station-limit" x1={x(first)} x2={x(120)} y1={requirementY} y2={requirementY} />
            <line className="station-model-line" x1={x(first)} y1={y(initialNs)} x2={x(120)} y2={y(end)} />
            {expiryX !== null && <g>
              <line x1={expiryX} x2={expiryX} y1={requirementY} y2={bottom} stroke="var(--lab-danger)" strokeWidth="1.2"
                strokeDasharray="3 3" />
              <circle cx={expiryX} cy={requirementY} r="4.5" fill="var(--lab-danger)" />
              <text x={calloutLeft ? expiryX - 6 : expiryX + 6} y={bottom - 6} textAnchor={calloutLeft ? 'end' : 'start'}
                style={{ fill: 'var(--lab-danger)', fontWeight: 600 }}>
                expires {Number(expiryS.toFixed(1))} s
              </text>
            </g>}
            <line x1={x(elapsed)} x2={x(elapsed)} y1={top} y2={bottom} stroke="var(--chart-primary)" strokeWidth="1.2"
              opacity="0.6" />
            <circle className="station-model-point" cx={x(elapsed)} cy={y(timing.allowanceNs)} r="5.5" />
            {timing.checked.map(point => {
              const future = point.elapsedS > elapsed;
              const color = point.withinBound ? 'var(--lab-success)' : 'var(--lab-danger)';
              return <rect key={point.elapsedS} className="station-observation"
                x={x(point.elapsedS) - 4.5} y={y(Math.abs(point.offsetNs)) - 4.5} width="9" height="9"
                style={{ fill: future ? 'var(--lab-plot)' : color, stroke: color, strokeWidth: 2 }} />;
            })}
          </>;
        }}
      </Plot>
    </PlotStage>}
    controls={<>
      <Slider name="Time since last accepted update" value={elapsed} onChange={setElapsed}
        min={0} max={120} format={unit('s')} />
      <Slider name="Maximum rate error" value={rate} onChange={setRate}
        min={0} max={10} format={unit('ppb')} />
      <Select name="Recorded receiver report" value={report} onChange={setReport}
        options={[['valid', 'Valid'], ['unavailable', 'Unavailable'], ['inconsistent', 'Inconsistent']]} />
    </>}
    status={<StatusBanner tone={tone}>{statuses[timing.status]} {reasons[timing.reason]}</StatusBanner>}
    metrics={<Metrics items={[
      ['Last accepted update', elapsed === 0 ? 'At the starting epoch' : elapsed + ' s ago'],
      ['Initial magnitude allowance', initialNs + ' ns'],
      ['Growth allowance', timing.growthNs + ' ns'],
      ['Total magnitude allowance', timing.allowanceNs + ' ns', within ? 'success' : 'danger'],
      ['Inclusive requirement', TIMESTAMP_REQUIREMENT_NS + ' ns', 'signal'],
    ]} />}>
    <Legend items={[
      ['Allowance ε₀ + |ḟ|·t', 'var(--chart-primary)', 'dashed'],
      ['Requirement', 'var(--chart-warning)', 'dashdot'],
      ['Check inside bound', 'var(--lab-success)', 'marker'],
      ['Check exceeds bound', 'var(--lab-danger)', 'marker'],
      ['Growth fan', 'var(--chart-primary)', 'band'],
    ]} />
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
    <p className="lab-caption">The dashed line and hollow point show a magnitude allowance under a bounded rate error, and the shaded fan is its growth above the initial allowance. The dash-dot line marks the inclusive timestamp requirement and the red marker shows where the allowance reaches it. The two squares are magnitudes of fixed synthetic observations from an independent clock. A hollow square is a check later than the selected time. This example needs comparable independent evidence to confirm performance at any other time.</p>
  </Lab>;
}
