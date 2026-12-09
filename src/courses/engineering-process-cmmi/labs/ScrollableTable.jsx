import React from 'react';
import { revealFocusedTable } from '../../../components/lab/reveal-focused-table.js';
import './process-labs.css';

function scrollTable(event) {
  const table = event.currentTarget;
  if (event.target !== table || table.scrollWidth <= table.clientWidth) return;
  const step = table.clientWidth * 0.75;
  switch (event.key) {
    case 'Home': table.scrollLeft = 0; break;
    case 'End': table.scrollLeft = table.scrollWidth; break;
    case 'ArrowLeft': table.scrollLeft -= step; break;
    case 'ArrowRight': table.scrollLeft += step; break;
    default: return;
  }
  event.preventDefault();
}

export default function ScrollableTable({ label, children }) {
  return <div className="process-table" role="region" aria-label={label} tabIndex={0} onFocus={revealFocusedTable} onKeyDown={scrollTable}>
    <table aria-label={label}>{children}</table>
  </div>;
}
