import React from 'react';

export function Ledger({ label, headers, rows }) {
  return <details className="cedar-ledger">
    <summary>{label}</summary>
    <div role="region" aria-label={label} tabIndex={0}>
      <table>
        <thead><tr>{headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
        <tbody>{rows.map(([key, ...cells]) => <tr key={key}>
          <th scope="row">{key}</th>
          {cells.map((cell, index) => <td key={headers[index + 1]}>{cell}</td>)}
        </tr>)}</tbody>
      </table>
    </div>
  </details>;
}
