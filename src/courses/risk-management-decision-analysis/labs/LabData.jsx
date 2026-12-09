import React, { useId } from 'react';
import './risk-labs.css';

export const percent = (value, digits = 0) => (100 * value).toFixed(digits) + '%';

function scrollEvidence(event) {
  const region = event.currentTarget;
  if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (region.scrollWidth <= region.clientWidth) return;

  const positions = {
    ArrowLeft: region.scrollLeft - region.clientWidth / 2,
    ArrowRight: region.scrollLeft + region.clientWidth / 2,
    Home: 0,
    End: region.scrollWidth - region.clientWidth,
  };
  if (!Object.hasOwn(positions, event.key)) return;
  event.preventDefault();
  region.scrollLeft = positions[event.key];
}

export function LabData({ label, columns, rows }) {
  const scrollHint = useId();
  return <details className="lab-data-disclosure">
    <summary>{label}</summary>
    <p id={scrollHint} className="lab-caption">When the table scrolls sideways, focus it and use Left or Right to scroll. Home and End jump to either edge.</p>
    <div className="risk-table-scroll" tabIndex={0} role="region" aria-label={label} aria-describedby={scrollHint} onKeyDown={scrollEvidence}>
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
