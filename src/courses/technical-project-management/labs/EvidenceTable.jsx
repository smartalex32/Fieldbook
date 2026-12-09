import React, { useId } from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import { scrollHorizontally } from '../../../components/scroll-horizontal.js';
import './project-labs.css';

export default function EvidenceTable({ label, columns, rows }) {
  const hint = useId();
  return <section className="tpm-evidence">
    <h4>{label}</h4>
    <p className="lab-caption" id={hint}>If the table scrolls sideways, swipe or focus it and use Left and Right. Home and End jump to either edge.</p>
    <div className="tpm-table-scroll" role="region" aria-label={label} aria-describedby={hint} tabIndex={0} onFocus={revealFocusedTable} onKeyDown={scrollHorizontally}>
      <table aria-label={label}>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([name, ...values]) => <tr key={name}>
          <th scope="row">{name}</th>
          {values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </section>;
}
