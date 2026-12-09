import React, { useId } from 'react';
import './project-labs.css';

function revealColumnHeadings(event) {
  const region = event.currentTarget;
  if (event.target !== region) return;
  requestAnimationFrame(() => {
    if (document.activeElement !== region || !region.matches(':focus-visible')) return;
    const style = getComputedStyle(region);
    const siteHeight = parseFloat(style.getPropertyValue('--site-header-height')) || 0;
    const tabsHeight = parseFloat(style.getPropertyValue('--lesson-tabs-height')) || 0;
    if (region.getBoundingClientRect().top < siteHeight + tabsHeight + 8) {
      region.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'instant' });
    }
  });
}

function scrollEvidence(event) {
  const region = event.currentTarget;
  if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (region.scrollWidth <= region.clientWidth) return;

  const offsets = {
    ArrowLeft: region.scrollLeft - region.clientWidth / 2,
    ArrowRight: region.scrollLeft + region.clientWidth / 2,
    Home: 0,
    End: region.scrollWidth - region.clientWidth,
  };
  if (!Object.hasOwn(offsets, event.key)) return;
  event.preventDefault();
  region.scrollLeft = offsets[event.key];
}

export default function EvidenceTable({ label, columns, rows }) {
  const hint = useId();
  return <section className="tpm-evidence">
    <h4>{label}</h4>
    <p className="lab-caption" id={hint}>If the table scrolls sideways, swipe or focus it and use Left and Right. Home and End jump to either edge.</p>
    <div className="tpm-table-scroll" role="region" aria-label={label} aria-describedby={hint} tabIndex={0} onFocus={revealColumnHeadings} onKeyDown={scrollEvidence}>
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
