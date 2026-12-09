import React, { useId } from 'react';
import './antenna-labs.css';
import { color } from '../../../components/lab/PlotKit.jsx';

export function SelectControl({ label, value, options, onChange }) {
  return <label className="lab-control extra-control">
    <span>{label}</span>
    <select className="antenna-select" value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, name]) => <option key={key} value={key}>{name}</option>)}
    </select>
  </label>;
}

/** Equivalent tabular data for a visual, inside a keyboard-reachable scroll region. */
export function DataDisclosure({ summary = 'Inspect tabular data', caption, columns, rows }) {
  return <details className="lab-data-disclosure">
    <summary>{summary}</summary>
    <div className="lab-table-scroll" tabIndex={0} role="region" aria-label={caption ?? summary}>
      <table>
        {caption && <caption className="lab-note">{caption}</caption>}
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

const pathOf = (points, mapPoint) => points.map((point, index) => {
  const [x, y] = mapPoint(point);
  return (index === 0 ? 'M' : 'L') + x.toFixed(2) + ',' + y.toFixed(2);
}).join(' ');

export function Line({ points, map, tone = color.lime, dash, width = 2, opacity }) {
  return <path d={pathOf(points, map)} fill="none" stroke={tone} strokeWidth={width} strokeDasharray={dash}
    strokeLinejoin="round" opacity={opacity} vectorEffect="non-scaling-stroke" />;
}

/**
 * Square polar plot. Angles are in degrees counter-clockwise from the right-hand axis (broadside).
 * Radius encodes level: dB values map from the floor at the centre to 0 dB at the outer ring, or linear power 0 to 1.
 */
export function PolarPlot({ label, series, scale = 'db', floorDb = -30, sector }) {
  const cx = 150; const cy = 150; const radius = 112;
  const radiusOf = value => radius * (scale === 'db' ? Math.max(0, 1 + value / -floorDb) : value);
  const map = ([angle, db]) => {
    const r = radiusOf(db);
    const a = angle * Math.PI / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };
  const rings = scale === 'db' ? [[-10, '−10 dB'], [-20, '−20 dB']] : [[0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75']];
  return <figure className="lab-figure extra-plot square-plot antenna-plot">
    <svg viewBox="0 0 300 300" role="img" aria-label={label}>
      {rings.map(([db, text]) => <g key={text}>
        <circle className="ring" cx={cx} cy={cy} r={radiusOf(db)} />
        <text className="plot-tick" x={cx + 3} y={cy - radiusOf(db) - 2}>{text}</text>
      </g>)}
      <circle className="ring ring-outer" cx={cx} cy={cy} r={radius} />
      {Array.from({ length: 12 }, (_, i) => i * 30).map(angle => {
        const [x, y] = [cx + (radius + 14) * Math.cos(angle * Math.PI / 180), cy - (radius + 14) * Math.sin(angle * Math.PI / 180)];
        return <g key={angle}>
          <line className="spoke" x1={cx} y1={cy} x2={cx + radius * Math.cos(angle * Math.PI / 180)} y2={cy - radius * Math.sin(angle * Math.PI / 180)} />
          <text className="plot-label" x={x} y={y + 3} textAnchor="middle">{angle}°</text>
        </g>;
      })}
      {sector && sector.map(([angle, text], i) => {
        const a = angle * Math.PI / 180;
        return <g key={text + i}>
          <line x1={cx} y1={cy} x2={cx + radius * Math.cos(a)} y2={cy - radius * Math.sin(a)} stroke={color.amber}
            strokeWidth="1.5" strokeDasharray="4 3" vectorEffect="non-scaling-stroke" />
        </g>;
      })}
      {series.map(({ id, points, tone, dash, width }) => <Line key={id} points={points} map={map} tone={tone} dash={dash} width={width} />)}
    </svg>
  </figure>;
}

/** Square Smith chart in the reflection-coefficient plane. */
export function SmithChart({ label, traces = [], markers = [], showAdmittance = true }) {
  const clipId = useId();
  const cx = 150; const cy = 150; const radius = 120;
  const map = ([re, im]) => [cx + radius * re, cy - radius * im];
  const resistances = [0.2, 0.5, 1, 2, 5];
  const reactances = [0.2, 0.5, 1, 2, 5];
  const arcs = (sign, mirror) => reactances.map(x => {
    const centreX = mirror ? -1 : 1;
    return <circle key={sign + x + mirror} className="spoke" cx={cx + radius * centreX} cy={cy - radius * sign * (mirror ? -1 : 1) / x} r={radius / x}
      clipPath={'url(#' + clipId + ')'} opacity={mirror ? 0.45 : 1} strokeDasharray={mirror ? '2 3' : undefined} />;
  });
  const shapes = {
    circle: (x, y, tone) => <circle cx={x} cy={y} r="5" fill={tone} stroke="var(--text)" strokeWidth="1" />,
    diamond: (x, y, tone) => <path d={`M${x} ${y - 6}L${x + 6} ${y}L${x} ${y + 6}L${x - 6} ${y}Z`} fill={tone} stroke="var(--text)" strokeWidth="1" />,
    square: (x, y, tone) => <rect x={x - 5} y={y - 5} width="10" height="10" fill={tone} stroke="var(--text)" strokeWidth="1" />,
  };
  return <figure className="lab-figure extra-plot square-plot antenna-plot">
    <svg viewBox="0 0 300 300" role="img" aria-label={label}>
      <defs><clipPath id={clipId}><circle cx={cx} cy={cy} r={radius} /></clipPath></defs>
      <circle className="ring ring-outer" cx={cx} cy={cy} r={radius} />
      <line className="spoke" x1={cx - radius} y1={cy} x2={cx + radius} y2={cy} />
      {resistances.map(r => <circle key={r} className="ring" cx={cx + radius * r / (1 + r)} cy={cy} r={radius / (1 + r)} />)}
      {arcs(1, false)}{arcs(-1, false)}
      {showAdmittance && <>
        {resistances.map(g => <circle key={'g' + g} className="ring" cx={cx - radius * g / (1 + g)} cy={cy} r={radius / (1 + g)}
          stroke={color.muted} strokeDasharray="2 3" opacity="0.45" />)}
        {arcs(1, true)}{arcs(-1, true)}
      </>}
      {traces.map(({ id, points, tone, dash }) => <Line key={id} points={points} map={map} tone={tone} dash={dash} width={2.2} />)}
      {markers.map(({ id, point, shape = 'circle', tone = color.lime, text }) => {
        const [x, y] = map(point);
        return <g key={id}>{shapes[shape](x, y, tone)}
          {text && <text className="plot-label" x={x + 8} y={y - 7}>{text}</text>}</g>;
      })}
    </svg>
  </figure>;
}

export const fixed = (value, digits = 2) => (Number.isFinite(value) ? value.toFixed(digits) : '—');
export const signed = (value, digits = 1) => (value >= 0 ? '+' : '−') + Math.abs(value).toFixed(digits);
export const dbText = (db, digits = 2) => {
  if (db === -Infinity) return '−∞ dB';
  if (db === Infinity) return '∞ dB';
  if (!Number.isFinite(db)) return '—';
  if (db < -60) return '< −60 dB';
  return db.toFixed(digits).replace('-', '−') + ' dB';
};
export { color };
