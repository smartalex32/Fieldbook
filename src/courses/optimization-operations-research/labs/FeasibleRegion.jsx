import React, { useState } from 'react';
import { Axes, color, Slider } from '../../../components/lab/PlotKit.jsx';
import { ControlGroup } from '../../../components/lab/LabBench.jsx';
import { bindingRows, evaluateMix, largestTotal, regionShape } from './linear-model.js';
import { shiftScores } from './illustrations.js';
import { Arrow, OptLab, Tag, clipLine, num, plotLabels } from './OptLab.jsx';

const point = ([x, y]) => `(${num(x)}, ${num(y)})`;
const signed = value => (value > 1e-9 ? '+' : '') + num(value);

const rowStyles = {
  operator: { name: 'Operator', legend: 'Operator 2x + y ≤ 8 (solid)', tone: color.blue, dash: undefined, pattern: undefined },
  instrument: { name: 'Instrument', legend: 'Instrument x + 2y ≤ b₂ (dashed)', tone: color.teal, dash: '7 4', pattern: 'dashed' },
  minimum: { name: 'Minimum', legend: 'Minimum x + y ≥ m (dotted)', tone: color.amber, dash: '2 4', pattern: 'dotted' },
  'repair-limit': { name: 'Repair cap', legend: 'Repair cap y ≤ r (dash-dot)', tone: color.muted, dash: '9 3 2 3', pattern: 'dashdot' },
};

const shapeStatus = {
  empty: ['Empty · no feasible mix', 'danger'],
  point: ['Single feasible point', 'signal'],
  segment: ['Feasible segment · no area', 'signal'],
};

function names(ids) {
  const words = ids.map(id => rowStyles[id]?.name ?? (id === 'inspection-domain' ? 'x ≥ 0' : 'y ≥ 0'));
  return words.length > 2 ? `${words.slice(0, -1).join(', ')} and ${words.at(-1)}` : words.join(' and ');
}

export default function FeasibleRegion({ initialCapacity = 8, mode = "score" }) {
  const fit = mode === "fit";
  const price = mode === "price";
  const [capacity, setCapacity] = useState(initialCapacity);
  const [minimum, setMinimum] = useState(0);
  const [maxRepairs, setMaxRepairs] = useState(8);
  const [inspectionValue, setInspectionValue] = useState(3);
  const inputs = { capacity, minimum, maxRepairs, inspectionValue };
  const { rows, vertices, maximizers, score } = evaluateMix(inputs);
  const shape = regionShape(vertices);
  const edge = !fit && maximizers.length > 1;
  const binding = maximizers.length === 1 ? bindingRows(rows, maximizers[0]) : [];
  const instrumentSlack = maximizers.length
    ? Math.min(...maximizers.map(([x, y]) => capacity - x - 2 * y))
    : null;
  const scoreAt = hours => evaluateMix({ ...inputs, capacity: hours }).score;
  const lower = score === null || capacity === 0 ? null : scoreAt(capacity - 1);
  const upper = score === null ? null : scoreAt(capacity + 1);
  const marginal = [lower === null ? '—' : signed(lower - score), upper === null ? '—' : signed(upper - score)];
  const capacityOnly = evaluateMix({ ...inputs, minimum: 0 }).vertices;
  const maximumTotal = largestTotal({ capacity, maxRepairs });

  const drawn = rows.filter(({ id }) => id in rowStyles);
  const domain = fit ? [0, 8] : [0, 10];
  const ticks = fit ? [0, 2, 4, 6, 8] : [0, 2, 4, 6, 8, 10];
  const contour = fit || score === null ? null : clipLine(inspectionValue, 2, score, domain, domain);

  let status = edge ? `Optimal edge · score ${num(score)}` : `Unique optimum · score ${num(score ?? 0)}`;
  let tone = edge ? 'signal' : 'success';
  if (shape in shapeStatus) {
    const [label, shapeTone] = shapeStatus[shape];
    status = shape === 'empty' ? label : `${label} · score ${num(score)}`;
    tone = shapeTone;
  }

  let finding;
  if (shape === 'empty') {
    finding = `No mix meets every row. The capacity rows allow a total of at most ${num(maximumTotal)} batches`
      + (maxRepairs >= 8 && capacity <= 16 && capacity >= 4 ? ` (add them: 3x + 3y ≤ 8 + ${capacity})` : '')
      + `, but the minimum asks for ${num(minimum)}. An empty set has no optimum.`;
  } else {
    const where = shape === 'point'
      ? `Only one mix, ${point(vertices[0])}, meets every row. The region has no area but is still feasible.`
      : shape === 'segment'
        ? `The feasible mixes form a line from ${point(vertices[0])} to ${point(vertices[1])}. It has no area, yet every point on it is feasible.`
        : '';
    const best = edge
      ? `Every point on the edge from ${point(maximizers[0])} to ${point(maximizers[1])} scores ${num(score)}, because the score contour lies along ${names(bindingRows(rows, maximizers[0]).filter(id => bindingRows(rows, maximizers[1]).includes(id)))}. The entire edge is optimal.`
      : `The best score, ${num(score)}, is at ${point(maximizers[0])}${binding.length ? `, where ${names(binding)} ${binding.length > 1 ? 'are' : 'is'} binding` : ''}. Moving from this point in the arrow’s direction raises the score but leaves the region.`;
    const degenerate = binding.length > 2
      ? ` ${binding.length} constraints bind at this vertex. Compare the changes on each side separately.`
      : '';
    const slack = instrumentSlack > 1e-7
      ? ` At least ${num(instrumentSlack)} instrument hours remain unused at every optimum.`
      : edge ? ' The instrument limit meets the optimal edge.' : '';
    const reduction = lower !== null
      ? ` One hour less changes the score by ${marginal[0]}.`
      : capacity > 0 ? ' One hour less leaves no feasible mix.' : '';
    const hours = `${slack}${reduction} One more instrument hour changes the score by ${marginal[1]}.`;
    finding = `${where} ${best}${price ? degenerate + hours : ""}`.trim();
  }

  if (fit && score !== null) {
    status = shapeStatus[shape]?.[0] ?? 'Feasible area';
    tone = 'success';
    finding = 'The limits allow up to ' + num(maximumTotal) + ' batches. The minimum is ' + num(minimum) + '. ' +
      (shape === 'segment' ? 'Every point between ' + point(vertices[0]) + ' and ' + point(vertices[1]) + ' fits.' :
      shape === 'point' ? 'Only ' + point(vertices[0]) + ' fits.' : 'For example, ' + point(vertices[0]) + ' meets every limit.');
  }
  const magnify = minimum === 0 && maxRepairs === 8 && inspectionValue === 3;
  const points = price ? shiftScores(12, 18, minimum, inspectionValue, maxRepairs) : [];

  return <OptLab
    formula={fit ? "Check all limits together" : `max ${num(inspectionValue)}x + 2y · x + 2y ≤ ${capacity} h`}
    status={status} tone={tone}
    caption="x inspections, y repairs (batches) · equal scales"
    legend={[
      ['Feasible mixes', color.lime, 'band'],
      ...drawn.map(({ id }) => [rowStyles[id].legend, rowStyles[id].tone, rowStyles[id].pattern]),
      ...(contour ? [['Best score contour (long dash)', 'var(--text)', 'dashdot']] : []),
      ...(edge ? [['Optimal edge (thick)', color.amber]] : []),
      ...(shape === 'empty' ? [['Capacity rows only (outline)', color.muted, 'dotted']] : []),
    ]}
    finding={finding}
    controls={<>
      <ControlGroup title="Constraint rows">
        <Slider name="Instrument capacity (h)" min={0} max={18} value={capacity} onChange={setCapacity} />
        <Slider name="Minimum total (batches)" min={0} max={8} step={0.25} value={minimum} onChange={setMinimum} />
        <Slider name="Maximum repairs (batches)" min={0} max={8} step={0.5} value={maxRepairs} onChange={setMaxRepairs} />
      </ControlGroup>
      {!fit && <ControlGroup title="Objective">
        <Slider name="Value of one inspection batch" min={1} max={6} step={0.5} value={inspectionValue} onChange={setInspectionValue} />
      </ControlGroup>}
    </>}
    after={price && <Axes fitContainer label={`Best score from hour 12 to 18. ${capacity < 12 ? 'The selected capacity lies below this range.' : 'The selected capacity is marked when feasible.'}`} xLabel={capacity < 12 ? 'Hours (selection below 12)' : 'Instrument hours (detail)'} yUnit={magnify ? "Score (points, enlarged)" : "Score (points, full range)"}
      xDomain={[12,18]} xTicks={[12,14,16,18]} yDomain={magnify?[14,17]:[0,24]} yTicks={magnify?[14,15,16,17]:[0,8,16,24]}>
      {(x,y) => {
        return <>
          <polyline points={points.map(([b,v])=>[x(b),y(v)].join(',')).join(' ')} stroke={color.blue} strokeWidth="3" fill="none" />
          {points.map(([b,v])=><circle key={b} cx={x(b)} cy={y(v)} r={b===capacity?7:3} fill={b===capacity?color.amber:color.blue} />)}
          {!points.length && <Tag x={x(15)} y={y(12)}>No feasible mix</Tag>}
        </>;
      }}
    </Axes>}
    metrics={[
      ['Status', score === null ? 'Infeasible' : fit ? 'Feasible' : 'Optimal by vertices', score === null ? 'danger' : undefined],
      ['Feasible set', shape === 'polygon' ? `Area, ${vertices.length} vertices` : shape === 'segment' ? 'Segment, 2 end points' : shape === 'point' ? 'Single point' : 'Empty', shape === 'empty' ? 'danger' : undefined],
      ...(fit ? [['Largest total (batches)', num(maximumTotal)]] : [
      ['Best score (points)', score === null ? '—' : num(score)],
      ['Best vertices', maximizers.length ? maximizers.map(point).join(' and ') : '—', edge ? 'signal' : undefined],
      ['Binding rows', maximizers.length === 1 ? names(binding) : edge ? 'Tie along an edge' : '—'],
      ...(price ? [['Score change for −1 h / +1 h instrument', score === null ? '—' : `${marginal[0]} / ${marginal[1]}`]] : []),
      ]),
    ]}>
    <Axes square fitContainer label={fit ? status : `Feasible mix and best score contour. ${status}.`}
      xLabel="Inspections x (batches)" yUnit="Repairs y (batches)"
      xDomain={domain} yDomain={domain} xTicks={ticks} compactXTicks={ticks} yTicks={ticks}>
      {(x, y, top, bottom, left, right) => {
        const toPoints = values => values.map(([a, b]) => `${x(a)},${y(b)}`).join(' ');
        const optimum = !fit && maximizers.length
          ? [maximizers.reduce((sum, [a]) => sum + a, 0) / maximizers.length, maximizers.reduce((sum, [, b]) => sum + b, 0) / maximizers.length]
          : null;
        const direction = Math.hypot(inspectionValue, 2);
        const [ux, uy] = [inspectionValue / direction, -2 / direction];
        const arrowStart = optimum ? [x(optimum[0]), y(optimum[1])] : [0, 0];
        const arrowLength = optimum ? Math.min(46, (arrowStart[1] - top - 7) / -uy, (right - 8 - arrowStart[0]) / ux) : 0;
        const arrowEnd = [arrowStart[0] + arrowLength * ux, arrowStart[1] + arrowLength * uy];
        const obstacles = drawn.map(row => clipLine(row.a, row.b, row.limit, domain, domain))
          .concat([contour]).filter(Boolean)
          .map(line => line.map(([a, b]) => [x(a), y(b)]));
        if (optimum) obstacles.push([arrowStart, arrowEnd]);
        const place = plotLabels(left, right, top, bottom, vertices.map(([a, b]) => [x(a), y(b)]), obstacles);
        const message = shape === 'empty' ? 'Empty set' : shape === 'point' ? fit ? point(vertices[0]) : 'Only one feasible point'
          : shape === 'segment' ? 'Feasible segment' : null;
        const topCorner = fit && shape === 'point' && vertices[0][1] === domain[1];
        const messageLabel = message && place(message, [
          ...(topCorner ? [[left + 69, top + 54, 'start'], [left + 106, top + 18, 'start']] : []),
          ...(fit && shape === 'point' ? [
            [x(vertices[0][0]) + 15, y(vertices[0][1]) - 18, 'start'],
            [x(vertices[0][0]) + 46, y(vertices[0][1]) + 18, 'start'],
            [right - 8, top + 18, 'end'],
            [left + 8, bottom - 8, 'start'],
          ] : []),
          [x(4.6), y(7.2)], [x(4), y(7)], [x(4.5), y(1.5)]]);
        const [ax, ay] = arrowEnd;
        const scoreLabel = optimum && place('score ↑', [[ax + 8, ay + 4, 'start'], [ax, ay - 9], [ax + 16, ay + 23, 'start'], [ax - 8, ay + 4, 'end'], [ax + 20, ay - 13, 'start'], [ax + 20, ay + 44, 'start']]);
        const rowLabels = drawn.flatMap(row => {
          const line = clipLine(row.a, row.b, row.limit, domain, domain);
          if (!line) return [];
          const style = rowStyles[row.id];
          const [[a, b], [c, d]] = line;
          const candidates = [
            [(x(a) + x(c)) / 2 + 8, (y(b) + y(d)) / 2 + 4, 'start'],
            [x(a) + 5, y(b) - 7, 'start'], [x(c) - 4, y(d) - 8, 'end'],
            [x(a) + 5, y(b) + 17, 'start'], [x(c) - 4, y(d) + 17, 'end'],
          ];
          if (row.id === 'operator') candidates.unshift([x(1.25) + 8, y(5.5), 'start']);
          if (row.id === 'instrument' && row.limit >= 7.1) {
            candidates.unshift([x(7.5), y((row.limit - 7.1) / 2) + 21, 'end'],
              [x(7.5), y((row.limit - 7.1) / 2) - 48, 'end']);
          }
          return [{ id: row.id, line, ...style, label: place(style.name, candidates) }];
        });
        return <>
          {shape === 'empty' && capacityOnly.length > 2 && <polygon points={toPoints(capacityOnly)} fill="none"
            stroke={color.muted} strokeWidth="1.5" strokeDasharray="2 4" />}
          {shape === 'polygon' && <polygon points={toPoints(vertices)} fill={color.lime} fillOpacity="0.2"
            stroke={color.lime} strokeWidth="2.5" strokeLinejoin="round" />}
          {rowLabels.map(({ id, line, tone, dash, name, label }) => <g key={id}>
            <line x1={x(line[0][0])} y1={y(line[0][1])} x2={x(line[1][0])} y2={y(line[1][1])}
              stroke={tone} strokeWidth="2" strokeDasharray={dash} />
            {label && <Tag {...label} tone={tone} size={11.5}>{name}</Tag>}
          </g>)}
          {contour && <line x1={x(contour[0][0])} y1={y(contour[0][1])} x2={x(contour[1][0])} y2={y(contour[1][1])}
            stroke="var(--text)" strokeWidth="1.6" strokeDasharray="12 5" />}
          {shape === 'segment' && <polyline points={toPoints(vertices)} stroke={color.lime} strokeWidth="6" strokeLinecap="round" />}
          {topCorner && messageLabel && <line x1={left} y1={top} x2={messageLabel.x - 4} y2={messageLabel.y - 5}
            stroke={color.lime} strokeWidth="1.5" />}
          {fit && shape === 'point' && <circle cx={x(vertices[0][0])} cy={y(vertices[0][1])} r="6" fill="none" stroke={color.lime} strokeWidth="2" />}
          {shape !== 'empty' && vertices.map(([a, b]) => <circle key={`${a},${b}`} cx={x(a)} cy={y(b)} r="3" fill={color.lime} />)}
          {edge && <line x1={x(maximizers[0][0])} y1={y(maximizers[0][1])} x2={x(maximizers[1][0])} y2={y(maximizers[1][1])}
            stroke={color.amber} strokeWidth="7" strokeLinecap="round" opacity="0.85" />}
          {!fit && maximizers.map(([a, b]) => <circle key={`best-${a},${b}`} cx={x(a)} cy={y(b)} r="6"
            stroke="var(--text)" strokeWidth="2" fill={color.lime} />)}
          {optimum && <>
            <Arrow x1={arrowStart[0]} y1={arrowStart[1]} x2={arrowEnd[0]} y2={arrowEnd[1]} color="var(--text)" width={1.8} />
            {scoreLabel && <Tag {...scoreLabel} size={11.5}>score ↑</Tag>}
          </>}
          {messageLabel && <Tag {...messageLabel} tone={shape === 'empty' ? color.rose : color.lime} size={13}>{message}</Tag>}
        </>;
      }}
    </Axes>
  </OptLab>;
}
