import React, { useId } from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';

export const integer = new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format;

export function Select({ label, value, options, onChange }) {
  return <label className="lab-control extra-control">
    <span>{label}</span>
    <select value={value} onChange={event => onChange(event.target.value)}>
      {Object.entries(options).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
    </select>
  </label>;
}

export function Check({ label, checked, onChange }) {
  return <label className="messaging-check">
    <input type="checkbox" checked={checked} onChange={event => onChange(event.target.checked)} />
    <span>{label}</span>
  </label>;
}

export function Ledger({ title, headings, rows, activeRow }) {
  const hint = useId();
  return <details className="messaging-details">
    <summary>{title}</summary>
    <p className="visually-hidden" id={hint}>Use Left, Right, Home or End to scroll the table.</p>
    <div className="messaging-table" role="region" aria-label={title} aria-describedby={hint} tabIndex={0}
      onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table>
        <thead><tr>{headings.map(heading => <th key={heading} scope="col">{heading}</th>)}</tr></thead>
        <tbody>{rows.map(([label, ...cells], index) => <tr key={label} data-active={index === activeRow}>
          <th scope="row">{label}</th>{cells.map((cell, column) => <td key={headings[column + 1]}>{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export function Limits({ children }) {
  return <p className="messaging-ledger"><strong>Model assumptions and limits.</strong> {children}</p>;
}
