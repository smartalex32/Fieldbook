import React from 'react';
import './compression-labs.css';

export {
  ChipToggle, ControlGroup, Drawing, Lab, Legend, Metrics, PlotStage, Segmented, Select, Slider, StagePair,
} from '../../../components/lab/LabParts.jsx';
export * from '../figures/parts.jsx';

/** Names as options of a Select. */
export const asOptions = names => names.map(name => [name, name]);
export const plural = (count, noun) => `${count} ${noun}${count === 1 ? '' : 's'}`;

/** Largest cell that fits `cols` cells into `width`, and the left edge that centres them. */
export function fitCells(width, cols, most = 40) {
  const cell = Math.min(most, (width - 12) / cols);
  return { cell, left: (width - cell * cols) / 2 };
}

/** Closed tables behind the drawings. Each table is [caption, column names, rows]. */
export function DataTables({ summary, label, tables }) {
  return <details className="compression-details">
    <summary>{summary}</summary>
    <div className="compression-table" tabIndex={0} role="region" aria-label={label}>
      {tables.map(([caption, columns, rows]) => <table key={caption}><caption>{caption}</caption>
        <thead><tr>{columns.map(name => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>{rows.map(([head, ...cells]) => <tr key={head}><th scope="row">{head}</th>{cells.map((cell, k) => <td key={k}>{cell}</td>)}</tr>)}</tbody>
      </table>)}
    </div>
  </details>;
}
