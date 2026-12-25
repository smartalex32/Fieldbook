import React from 'react';
import './process-labs.css';

export * from '../../../components/lab/ProjectLab.jsx';
export { Commits, MixBlocks, Requests, work } from '../figures/parts.jsx';
export { default as ScrollableTable } from './ScrollableTable.jsx';

/** Named choices as a native list, which keeps long names readable at 200% text. */
export function Pick({ name, value, options, onChange }) {
  return <label>{name}
    <select value={value} onChange={event => onChange(event.target.value)}>
      {options.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
    </select>
  </label>;
}
