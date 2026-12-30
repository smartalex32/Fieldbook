import React, { useId } from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { ChipToggle } from '../../../components/lab/LabBench.jsx';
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
  return <ChipToggle checked={checked} label={children} onChange={onChange} />;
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

export function NodeShape({ shape, ...style }) {
  if (shape === 1) return <rect x={-21} y={-21} width={42} height={42} rx={4} {...style} />;
  if (shape === 2) return <path d="M0 -27 26 0 0 27 -26 0Z" {...style} />;
  if (shape === 3) return <path d="M0 -25 21 -12 21 12 0 25 -21 12 -21 -12Z" {...style} />;
  return <circle r={22} {...style} />;
}

export function GraphMarks({
  nodes, edges, positions, directed = false, group = {}, selected, marks = {}, edgeStyle, compact = false, overlay, faded,
}) {
  const arrow = useId();
  const copies = new Map();
  return <g>
    {directed && <defs><marker id={arrow} viewBox="0 0 10 10" markerWidth="12" markerHeight="12"
      markerUnits="userSpaceOnUse" refX="9" refY="5" orient="auto">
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
      const style = edgeStyle?.(u, v, index) ?? {};
      const bend = style.bend ?? copy * 44;
      const midX = (x1 + x2) / 2 - bend * dy / distance;
      const midY = (y1 + y2) / 2 + bend * dx / distance;
      // Trim along the end tangents so arrowheads meet the node even on curved links.
      const pad = Math.min(compact ? 4 : directed ? 25 : 20, distance * 0.35);
      const end = (x, y) => {
        const amount = pad / (Math.hypot(midX - x, midY - y) || 1);
        return [x + (midX - x) * amount, y + (midY - y) * amount];
      };
      // Horizontal shortcuts leave and arrive vertically, clearing nearby vertices.
      const arch = style.archY;
      const offset = arch === undefined ? 0 : Math.sign(arch - y1) * pad;
      const path = arch === undefined ? `M${end(x1, y1)}Q${midX} ${midY} ${end(x2, y2)}` :
        `M${x1} ${y1 + offset} C${x1} ${arch} ${x2} ${arch} ${x2} ${y2 + offset}`;
      return <g key={index}>
        <path d={path} fill="none"
          stroke={style.stroke ?? c.muted} opacity={style.opacity ?? (compact ? 0.58 : 0.88)}
          strokeWidth={style.strokeWidth ?? (compact ? 1.25 : 2.7)} strokeDasharray={style.strokeDasharray}
          markerEnd={directed ? `url(#${arrow})` : undefined} />
        {label !== undefined && <HaloLabel x={(x1 + 2 * midX + x2) / 4 + (style.labelX ?? 0)}
          y={(arch === undefined ? (y1 + 2 * midY + y2) / 4 : (y1 + offset + 3 * arch) / 4) + (style.labelY ?? -10)} size={22} strokeWidth={6}>{label}</HaloLabel>}
      </g>;
    })}
    {nodes.map(node => {
      const [x, y] = positions[node];
      const category = group[node];
      const tone = category === undefined ? c.primary : tones[category % tones.length];
      return <g key={node} opacity={faded === node ? 0.32 : 1} transform={`translate(${x} ${y})`}>
        {compact ? <circle r={nodes.length > 80 ? 3 : 5} fill={tone} stroke={c.plot} strokeWidth={0.8} /> : <>
          {selected === node && <circle r={29} fill="none" stroke={c.ink} strokeWidth={2.5} strokeDasharray="5 4" />}
          <NodeShape shape={category} fill={c.plot} stroke={tone} strokeWidth={3} />
          <NodeShape shape={category} fill={tone} fillOpacity={0.1} />
          <HaloLabel y={8} x={0} size={22} strokeWidth={0}>{marks[node] ?? node}</HaloLabel>
        </>}
        {overlay?.(node)}
      </g>;
    })}
  </g>;
}

export function GraphView({ label, children, viewBox = "0 -20 560 300", ...marks }) {
  return <svg className="graph-view" viewBox={viewBox} role="img" aria-label={label}>
    <GraphMarks {...marks} />
    {children}
  </svg>;
}

export function ScoreBars({ label, rows, maximum, selected, highlighted = [] }) {
  return <ol className="graph-score-list" aria-label={label}>
    {rows.map(([id, value, text]) => <li key={id} data-selected={id === selected} data-changed={highlighted.includes(id)}>
      <strong>{id}</strong>
      <span className="graph-track"><span style={{ width: (maximum && Number.isFinite(value) ? 100 * value / maximum : 0) + '%' }} /></span>
      <span>{text ?? value}</span>
    </li>)}
  </ol>;
}

export function ChartLines({ series, x, y }) {
  return series.map(({ label, data, index = 0 }) => <polyline key={label}
    points={data.filter(([, value]) => value !== null).map(([t, value]) => `${x(t)},${y(value)}`).join(' ')}
    fill="none" stroke={tones[index]} strokeWidth="2.7" strokeDasharray={index === 0 ? undefined : index === 1 ? '8 4' : '2 4'} />);
}
