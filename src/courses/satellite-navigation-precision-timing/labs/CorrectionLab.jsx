import React, { useState } from 'react';
import { correctionBudget } from './models.js';
import {
  ChipToggle, ExactValues, Lab, Legend, Metrics, PlotStage, Select, signed, Slider, StatusBanner, useMeasuredWidth,
} from './views.jsx';

const metres = value => value === null ? 'Unavailable' : signed(value) + ' m';
const shortNames = {
  'Satellite clock': 'Sat clock',
  'Satellite orbit': 'Orbit',
  Ionosphere: 'Ionosphere',
  'Lower atmosphere': 'Lower atm',
};

const ink = {
  positive: 'var(--chart-warning)',
  negative: 'var(--chart-blue)',
  raw: 'var(--chart-violet)',
  applied: 'var(--chart-primary)',
  remaining: 'var(--lab-success)',
  danger: 'var(--lab-danger)',
};

// Signed waterfall: each named term starts where the previous one ended.
function Waterfall({ budget, uncertainty }) {
  const [ref, width] = useMeasuredWidth(420, 270);
  const left = 84;
  const right = width - 18;
  const top = 30;
  const rowH = 26;
  const terms = [...budget.errorTerms.map(([name, value]) => [shortNames[name] ?? name, value]), ['Local', budget.localM]];
  const rows = terms.length + 3;
  const bottom = top + rows * rowH + 4;
  const rssTop = bottom + 52;
  const height = uncertainty ? rssTop + 104 : bottom + 46;
  const x = value => left + (value + 15) / 30 * (right - left);
  const ticks = right - left > 250 ? [-15, -10, -5, 0, 5, 10, 15] : [-10, 0, 10];
  const rowY = index => top + rowH * (index + 0.5);
  const barH = 15;
  let running = 0;

  // Label beyond the bar end, or just inside it when the plot edge is too close.
  const valueLabel = (value, end, yy, color) => {
    const ex = x(end);
    const after = value >= 0 ? ex + 30 <= right : ex - 30 < left;
    return <text className="station-tag" x={after ? ex + 6 : ex - 6} y={yy + 4} textAnchor={after ? 'start' : 'end'}
      style={{ fill: color }}>{signed(value)}</text>;
  };

  return <figure className="station-figure" ref={ref}>
    <svg viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={'Signed range error waterfall: raw ' + metres(budget.rawM) + ', applied ' + metres(budget.appliedM)
        + ', remaining ' + metres(budget.correctedM) + '.'}>
      <text className="station-note" x={left} y="16">Range effect (m)</text>
      {ticks.map(tick => <g key={tick}>
        <line className="station-gridline" x1={x(tick)} x2={x(tick)} y1={top - 4} y2={bottom} />
        <text className="station-tick" x={x(tick)} y={bottom + 17} textAnchor="middle">{tick > 0 ? '+' + tick : tick}</text>
      </g>)}
      <line className="station-axis" x1={x(0)} x2={x(0)} y1={top - 4} y2={bottom} />
      <line className="station-axis" x1={left} x2={right} y1={bottom} y2={bottom} />
      <line className="station-gridline" x1={8} x2={right} y1={top + terms.length * rowH} y2={top + terms.length * rowH}
        strokeDasharray="3 3" />
      {terms.map(([name, value], index) => {
        const start = running;
        running += value;
        const yy = rowY(index);
        const color = value >= 0 ? ink.positive : ink.negative;
        return <g key={name}>
          <text className="station-tag" x={left - 8} y={yy + 4} textAnchor="end">{name}</text>
          <rect x={Math.min(x(start), x(running))} y={yy - barH / 2} width={Math.abs(x(running) - x(start))} height={barH}
            rx="2" fill={color} fillOpacity="0.72" />
          {index > 0 && <line x1={x(start)} x2={x(start)} y1={yy - rowH + barH / 2} y2={yy - barH / 2}
            stroke="var(--lab-muted)" strokeDasharray="2 2" />}
          {valueLabel(value, running, yy, 'var(--lab-ink)')}
        </g>;
      })}
      {(() => {
        const rawY = rowY(terms.length);
        const appliedY = rowY(terms.length + 1);
        const remainY = rowY(terms.length + 2);
        const { rawM, appliedM, correctedM } = budget;
        return <>
          <text className="station-tag" x={left - 8} y={rawY + 4} textAnchor="end">Raw</text>
          <rect x={x(0)} y={rawY - barH / 2} width={x(rawM) - x(0)} height={barH} rx="2" fill={ink.raw} fillOpacity="0.8" />
          {valueLabel(rawM, rawM, rawY, ink.raw)}
          <line x1={x(rawM)} x2={x(rawM)} y1={rawY + barH / 2} y2={appliedY - barH / 2} stroke="var(--lab-muted)" strokeDasharray="2 2" />
          <text className="station-tag" x={left - 8} y={appliedY + 4} textAnchor="end">Applied</text>
          <text className="station-tag" x={left - 8} y={remainY + 4} textAnchor="end">Remaining</text>
          {appliedM === null
            ? <>
              <rect x={left} y={appliedY - barH / 2} width={right - left} height={barH * 2 + rowH - barH} rx="3"
                fill="var(--lab-danger-soft, transparent)" stroke={ink.danger} strokeDasharray="4 3" />
              <text className="station-flag" x={(left + right) / 2} y={appliedY + rowH / 2 + 4} textAnchor="middle">NO REFERENCE</text>
            </>
            : <>
              {appliedM === 0
                ? <circle className="station-model-point" cx={x(rawM)} cy={appliedY} r="5" />
                : <rect className="station-model-bar" x={Math.min(x(rawM), x(rawM + appliedM))} y={appliedY - barH / 2}
                  width={Math.abs(x(rawM + appliedM) - x(rawM))} height={barH} rx="2"
                  style={{ fill: 'var(--chart-primary)', fillOpacity: 0.16 }} />}
              {appliedM === 0
                ? <text className="station-note" x={x(rawM) + 10} y={appliedY + 4}>none</text>
                : valueLabel(appliedM, rawM + appliedM, appliedY, ink.applied)}
              <line x1={x(correctedM)} x2={x(correctedM)} y1={appliedY + barH / 2} y2={remainY - barH / 2}
                stroke="var(--lab-muted)" strokeDasharray="2 2" />
              {correctedM === 0
                ? <circle className="station-model-point" cx={x(0)} cy={remainY} r="5" />
                : <rect x={Math.min(x(0), x(correctedM))} y={remainY - barH / 2} width={Math.abs(x(correctedM) - x(0))}
                  height={barH} rx="2" fill={appliedM === 0 ? ink.raw : ink.remaining} fillOpacity="0.8" />}
              {valueLabel(correctedM, correctedM, remainY, appliedM === 0 ? ink.raw : ink.remaining)}
            </>}
        </>;
      })()}
      {uncertainty && <RssBars budget={budget} top={rssTop} left={left} right={right} />}
    </svg>
  </figure>;
}

// Independent zero-mean spreads add as variances, not as signed metres.
function RssBars({ budget, top, left, right }) {
  const [a, b, c] = budget.independentSpreadM;
  const variance = budget.independentSpreadM.reduce((sum, value) => sum + value * value, 0);
  const linear = a + b + c;
  const span = right - left;
  const colors = ['var(--chart-cyan)', 'var(--chart-blue)', 'var(--chart-violet)'];
  let cursor = left;
  const metresX = value => left + value / 20 * span;
  return <g>
    <text className="station-note" x={8} y={top - 22}>Independent spread</text>
    <text className="station-tag" x={left - 8} y={top + 4} textAnchor="end">Variance</text>
    {budget.independentSpreadM.map((value, index) => {
      const w = value * value / variance * span;
      const x0 = cursor;
      cursor += w;
      return <g key={value}>
        <rect x={x0} y={top - 8} width={Math.max(1, w - 1)} height="16" fill={colors[index]} fillOpacity="0.7" />
        {w > 26 && <text className="station-ring-label" x={x0 + w / 2} y={top + 4} textAnchor="middle">{value}²</text>}
      </g>;
    })}
    <text className="station-note" x={right} y={top + 24} textAnchor="end">{a}² + {b}² + {c}² = {variance} m²</text>
    <text className="station-tag" x={left - 8} y={top + 50} textAnchor="end">RSS</text>
    <rect x={left} y={top + 42} width={metresX(budget.rangeStdM) - left} height="16" rx="2" fill="var(--chart-primary)" fillOpacity="0.8" />
    <text className="station-tag" x={metresX(budget.rangeStdM) + 6} y={top + 54}>{budget.rangeStdM} m</text>
    <text className="station-tag" x={left - 8} y={top + 76} textAnchor="end">Plain sum</text>
    <rect x={left} y={top + 68} width={metresX(linear) - left} height="16" rx="2" fill="none"
      stroke="var(--lab-muted)" strokeDasharray="4 3" />
    <text className="station-note" x={Math.min(right, metresX(linear) + 6)} y={top + 80}
      textAnchor={metresX(linear) + 40 > right ? 'end' : 'start'}>{linear} m</text>
  </g>;
}

function SlantPath({ budget, apply }) {
  const available = budget.appliedM !== null;
  const sat = [36, 26];
  const reference = [150, 204];
  const rover = [262, 204];
  const linkColor = !available ? ink.danger : apply ? ink.remaining : 'var(--lab-muted)';
  const segment = (target, y1, y2) => {
    const t1 = (y1 - sat[1]) / (target[1] - sat[1]);
    const t2 = (y2 - sat[1]) / (target[1] - sat[1]);
    return [sat[0] + (target[0] - sat[0]) * t1, y1, sat[0] + (target[0] - sat[0]) * t2, y2];
  };
  const antenna = ([ax, ay], label) => <g>
    <path d={`M${ax - 8} ${ay + 10}L${ax} ${ay}L${ax + 8} ${ay + 10}`} fill="none" stroke="var(--lab-ink)" strokeWidth="1.4" />
    <ellipse cx={ax} cy={ay - 1} rx="8" ry="3.5" fill="var(--lab-card)" stroke="var(--lab-ink)" strokeWidth="1.4" />
    <text className="station-tag" x={ax} y="238" textAnchor="middle">{label}</text>
  </g>;
  return <figure className="station-figure station-square">
    <svg viewBox="0 0 320 250" role="img"
      aria-label="Slant signal paths from one satellite through the ionosphere and lower atmosphere to a reference station and a rover">
      <rect x="0" y="48" width="320" height="36" fill="var(--chart-violet)" opacity="0.1" />
      <rect x="0" y="150" width="320" height="46" fill="var(--chart-cyan)" opacity="0.12" />
      <text className="station-note" x="312" y="70" textAnchor="end" style={{ fill: 'var(--chart-violet)' }}>Ionosphere +5 m</text>
      <text className="station-note" x="10" y="170" style={{ fill: 'var(--chart-cyan)' }}>Lower atm +2 m</text>
      <line x1="0" x2="320" y1="214.5" y2="214.5" stroke="var(--lab-axis)" strokeWidth="1.5" />
      {[reference, rover].map(target => <g key={target[0]}>
        <line x1={sat[0]} y1={sat[1]} x2={target[0]} y2={target[1]} stroke="var(--chart-blue)" strokeWidth="1.4" opacity="0.75" />
        {[segment(target, 48, 84), segment(target, 150, 196)].map(([x1, y1, x2, y2], index) =>
          <line key={index} x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth="4" strokeLinecap="round"
            stroke={index === 0 ? 'var(--chart-violet)' : 'var(--chart-cyan)'} opacity="0.85" />)}
      </g>)}
      <g transform={`translate(${sat[0]} ${sat[1]}) rotate(-30)`}>
        <rect x="-18" y="-4" width="10" height="8" fill="var(--chart-violet)" opacity="0.8" />
        <rect x="8" y="-4" width="10" height="8" fill="var(--chart-violet)" opacity="0.8" />
        <rect x="-6" y="-6" width="12" height="12" fill="var(--lab-card)" stroke="var(--lab-ink)" strokeWidth="1.2" />
      </g>
      <text className="station-note" x="60" y="22">Sat clock −3 · orbit +2</text>
      <rect x="290" y="172" width="16" height="42" fill="var(--lab-card)" stroke="var(--lab-axis)" />
      <path d="M235 137L290 180L266 201" fill="none" stroke="var(--chart-warning)" strokeWidth="1.5" strokeDasharray="4 3" />
      <text className="station-note" x="312" y="140" textAnchor="end" style={{ fill: 'var(--lab-signal-ink)' }}>Local +2 m</text>
      <path d={`M${reference[0]} ${reference[1] - 6}Q206 168 ${rover[0]} ${rover[1] - 6}`} fill="none" stroke={linkColor}
        strokeWidth="2" strokeDasharray={available && apply ? undefined : '5 4'} />
      {!available && <path d="M200 180l10 10M210 180l-10 10" stroke={ink.danger} strokeWidth="2" />}
      <text className="station-tag" x="206" y="211" textAnchor="middle" style={{ fill: linkColor }}>
        {!available ? 'no reference' : apply ? 'applied ' + signed(budget.appliedM) + ' m' : 'not applied'}
      </text>
      {antenna(reference, 'Reference')}
      {antenna(rover, 'Rover')}
    </svg>
  </figure>;
}

export default function CorrectionLab({ mode = 'range', estimatedCommonM = 6, applied = false }) {
  const initial = correctionBudget(estimatedCommonM, applied);
  const [estimate, setEstimate] = useState(initial ? estimatedCommonM : 6);
  const [apply, setApply] = useState(initial ? applied : false);
  const [reference, setReference] = useState('available');
  const available = reference === 'available';
  const budget = correctionBudget(estimate, apply, available);
  const uncertainty = mode === 'uncertainty';
  const remainingTone = !available ? 'danger' : apply ? 'success' : 'signal';
  const items = [
    ['Synthetic raw error', metres(budget.rawM), 'signal'],
    ['Applied adjustment', metres(budget.appliedM), available ? 'primary' : 'danger'],
    ['Synthetic remaining error', metres(budget.correctedM), remainingTone],
  ];
  if (uncertainty) items.push(['Independent range standard uncertainty', budget.rangeStdM + ' m']);

  const statusText = mode === 'reference'
    ? (available ? 'Reference available.' : 'Correction unavailable. The raw error remains available in the synthetic case.')
    : apply ? 'Reference estimate applied. The local rover term stays in the remaining error.'
      : 'No adjustment applied. The raw synthetic error remains.';
  const badge = !available ? 'UNAVAILABLE' : apply ? 'CORRECTED' : 'RAW';

  return <Lab
    visual={<div className="lab-dual-stage">
      <PlotStage formula="remaining = raw + applied" status={badge} tone={remainingTone}
        captionLeft="Signed terms in metres" captionRight={uncertainty ? 'Spread shown separately' : undefined}>
        <Waterfall budget={budget} uncertainty={uncertainty} />
      </PlotStage>
      <PlotStage formula="satellite → layers → receivers" status={available ? 'REFERENCE OK' : 'NO REFERENCE'}
        tone={available ? 'success' : 'danger'} captionLeft="Not to scale">
        <SlantPath budget={budget} apply={apply} />
      </PlotStage>
    </div>}
    controls={<>
      {mode === 'reference' && <Select name="Reference evidence" value={reference} onChange={setReference}
        options={[['available', 'Available'], ['missing', 'Missing']]} />}
      <Slider name="Estimated common contribution" value={estimate} onChange={setEstimate}
        min={-6} max={12} format={metres} />
      <ChipToggle label="Apply reference estimate" checked={apply} onChange={setApply} />
    </>}
    status={<StatusBanner tone={remainingTone === 'signal' ? 'primary' : remainingTone}>{statusText}</StatusBanner>}
    metrics={<Metrics items={items} />}>
    <Legend items={[
      ['Lengthens range', ink.positive, 'band'],
      ['Shortens range', ink.negative, 'band'],
      ['Raw total', ink.raw, 'band'],
      ['Applied adjustment', ink.applied, 'dashed'],
      ['Remaining', ink.remaining, 'band'],
    ]} />
    <ExactValues title="Inspect signed range terms" columns={['Term', 'Value']}
      rows={[
        ...budget.errorTerms.map(([name, value]) => [name, metres(value)]),
        ['Common contribution', metres(budget.commonM)], ['Local rover contribution', metres(budget.localM)],
        ['Raw', metres(budget.rawM)], ['Applied', metres(budget.appliedM)],
        ['Remaining', metres(budget.correctedM)],
      ]} />
    {uncertainty && <ExactValues title="Inspect independent spread terms" columns={['Term', 'Standard uncertainty']}
      rows={[
        ...budget.independentSpreadM.map((value, index) => ['Independent contributor ' + (index + 1), value + ' m']),
        ['Root-sum-square', budget.rangeStdM + ' m'],
      ]} />}
    <p className="lab-caption">Each named term starts where the previous one ended, so the five bars build the raw synthetic error. The applied row shows the signed adjustment from the raw total and the remaining row shows what is left. A circle marks a zero value. This one-satellite model keeps the receiver clock fixed and leaves the local rover contribution in place. {uncertainty && 'The independent zero-mean spread inputs add as variances and are separate from the signed terms.'}</p>
  </Lab>;
}
