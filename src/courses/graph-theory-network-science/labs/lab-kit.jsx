import React, { useId } from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './graph-labs.css';

export const tones = ['var(--chart-secondary)', 'var(--chart-blue)', 'var(--chart-warning)', 'var(--danger)'];

export function Select({ name, value, onChange, options }) {
  return <label className="lab-control graph-select">
    <span>{name}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([key, label]) => <option value={key} key={key}>{label}</option>)}
    </select>
  </label>;
}

export function Toggle({ checked, onChange, children }) {
  return <label className="graph-toggle"><input type="checkbox" checked={checked}
    onChange={event => onChange(event.target.checked)} />{children}</label>;
}

export function DataTable({ label, columns, rows }) {
  return <details className="graph-data">
    <summary>Inspect tabular data · {label}</summary>
    <div className="graph-table" tabIndex={0} role="region" aria-label={label} onFocus={revealFocusedTable}
      onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...data]) => <tr key={label}><th scope="row">{label}</th>
          {data.map((value, index) => <td key={index}>{value}</td>)}</tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function circlePositions(nodes, cx = 280, cy = 130, rx = 200, ry = 98) {
  return Object.fromEntries(nodes.map((node, i) => {
    const angle = -Math.PI / 2 + 2 * Math.PI * i / nodes.length;
    return [node, [cx + rx * Math.cos(angle), cy + ry * Math.sin(angle)]];
  }));
}

function NodeShape({ shape, ...style }) {
  if (shape === 1) return <rect x={-19} y={-19} width={38} height={38} rx={3} {...style} />;
  if (shape === 2) return <path d="M0 -25 23 0 0 25 -23 0Z" {...style} />;
  if (shape === 3) return <path d="M0 -23 19 -12 19 12 0 23 -19 12 -19 -12Z" {...style} />;
  return <circle r={20} {...style} />;
}

export function GraphMarks({ nodes, edges, positions, directed = false, group = {}, selected, marks = {}, edgeStyle, compact = false }) {
  const arrow = useId();
  const copies = new Map();
  return <g className="graph-marks">
    {directed && <defs><marker id={arrow} viewBox="0 0 10 10" markerWidth="5" markerHeight="5" refX="8" refY="5" orient="auto">
      <path d="M0 0 10 5 0 10Z" fill="context-stroke" />
    </marker></defs>}
    {edges.map(([u, v, label], index) => {
      const [x1, y1] = positions[u];
      const [x2, y2] = positions[v];
      const dx = x2 - x1;
      const dy = y2 - y1;
      const distance = Math.hypot(dx, dy) || 1;
      const key = [u, v].sort().join('–');
      const copy = copies.get(key) ?? 0;
      copies.set(key, copy + 1);
      const offset = copy * 30;
      const radius = compact ? 4 : 22;
      const pad = Math.min(radius, distance * 0.35);
      const midX = (x1 + x2) / 2 - offset * dy / distance;
      const midY = (y1 + y2) / 2 + offset * dx / distance;
      const style = edgeStyle?.(u, v) ?? {};
      const path = `M${x1 + pad * dx / distance} ${y1 + pad * dy / distance}Q${midX} ${midY} ${x2 - pad * dx / distance} ${y2 - pad * dy / distance}`;
      return <g key={index}>
        <path d={path} fill="none" stroke={style.stroke ?? 'var(--muted)'} opacity={style.opacity ?? 0.8}
          strokeWidth={style.strokeWidth ?? (compact ? 0.8 : 2)} strokeDasharray={style.strokeDasharray}
          markerEnd={directed ? `url(#${arrow})` : undefined} />
        {label !== undefined && <text x={midX} y={midY - 9} textAnchor="middle" className="graph-halo">{label}</text>}
      </g>;
    })}
    {nodes.map(node => {
      const [x, y] = positions[node];
      const category = group[node];
      const label = marks[node] ?? node;
      const tone = category === undefined ? 'var(--muted)' : tones[category % tones.length];
      return <g key={node} transform={`translate(${x} ${y})`}>
        {compact ? <circle r={3.8} fill={tone} stroke="var(--text)" strokeWidth={0.7} /> : <>
          {selected === node && <circle r={25} fill="none" stroke="var(--text)" strokeWidth={2.5} strokeDasharray="4 3" />}
          <NodeShape shape={category === undefined ? 0 : category % tones.length} fill="var(--plot)" stroke={tone} strokeWidth={2.5} />
          <text textAnchor="middle" y="6" className="graph-halo" style={{ fontSize: label.length > 3 ? 14 : 19 }}>{label}</text>
        </>}
      </g>;
    })}
  </g>;
}

export function GraphView({ label, ...marks }) {
  return <figure className="lab-figure graph-view"><svg viewBox="0 0 560 260" role="img" aria-label={label}>
    <GraphMarks {...marks} />
  </svg></figure>;
}

export function ChartLines({ series, x, y }) {
  return series.map(({ label, data, index = 0 }) => <polyline key={label}
    points={data.filter(([, value]) => value !== null).map(([t, value]) => `${x(t)},${y(value)}`).join(' ')}
    fill="none" stroke={tones[index]} strokeWidth="2.7" strokeDasharray={index === 0 ? undefined : index === 1 ? '8 4' : '2 4'} />);
}
