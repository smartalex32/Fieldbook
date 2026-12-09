import React from 'react';
import './risk-labs.css';

export const percent = (value, digits = 0) => (100 * value).toFixed(digits) + '%';

export function LabData({ label, columns, rows }) {
  return <details className="lab-data-disclosure">
    <summary>{label}</summary>
    <div className="risk-table-scroll" tabIndex={0} role="region" aria-label={label}>
      <table>
        <thead><tr>{columns.map(column => <th key={column} scope="col">{column}</th>)}</tr></thead>
        <tbody>{rows.map(([name, ...values]) => <tr key={name}>
          <th scope="row">{name}</th>
          {values.map((value, i) => <td key={columns[i + 1]}>{value}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}
