import React from 'react';
import './analysis-labs.css';

export * from '../../../components/lab/ProjectLab.jsx';
export { station } from '../figures/parts.jsx';

/** Table of the records behind a drawing, closed until the learner wants it. */
export function EvidenceTable({ title, columns, rows }) {
  return <details className="rca-disclosure">
    <summary>{title}</summary>
    <div className="rca-table" role="region" aria-label={title} tabIndex={0}>
      <table>
        <caption>{title}</caption>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([heading, ...values]) => <tr key={heading}>
          <th scope="row">{heading}</th>{values.map((value, index) => <td key={columns[index + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}

export const named = entries => Object.entries(entries).map(([key, item]) => [key, item.label]);
export const rateText = value => value.toFixed(2) + '%';
