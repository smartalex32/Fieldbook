import React, { useId } from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import { GraphDrawing } from '../Graph.jsx';
import '../graph.css';

export function Select({ label, value, onChange, choices, disabled }) {
  return <label className="kg-select">
    <span>{label}</span>
    <select value={value} disabled={disabled} onChange={event => onChange(event.target.value)}>
      {choices.map(([id, name, unavailable]) => <option key={id} value={id} disabled={unavailable}>{name}</option>)}
    </select>
  </label>;
}

export function Checkbox({ label, checked, onChange, disabled }) {
  return <label className="kg-checkbox">
    <input type="checkbox" checked={checked} disabled={disabled} onChange={event => onChange(event.target.checked)} />
    <span>{label}</span>
  </label>;
}

export function ExactTable({ title, columns, rows }) {
  return <div className="kg-table" role="region" aria-label={title} tabIndex={0}
    onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
    <table>
      <caption>{title}</caption>
      <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
      <tbody>{rows.map(([key, first, ...values]) => <tr key={key}>
        <th scope="row">{first}</th>
        {values.map((value, index) => <td key={index}>{value}</td>)}
      </tr>)}</tbody>
    </table>
  </div>;
}

export function LabGraph({ label, caption, nodes, edges, height }) {
  const id = useId();
  return <figure className="kg-lab-graph">
    <svg role="img" aria-label={label} aria-describedby={id} viewBox={`0 0 320 ${height}`}>
      <GraphDrawing nodes={nodes} edges={edges} />
    </svg>
    <figcaption id={id}>{caption}</figcaption>
  </figure>;
}
