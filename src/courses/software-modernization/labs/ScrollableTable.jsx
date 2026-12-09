import React from 'react';

function scrollTable(event) {
  const table = event.currentTarget;
  if (event.target !== table || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (table.scrollWidth <= table.clientWidth) return;

  const distance = table.clientWidth / 3;
  if (event.key === 'ArrowRight') {
    event.preventDefault();
    table.scrollLeft += distance;
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault();
    table.scrollLeft -= distance;
  }
}

export default function ScrollableTable({ label, children }) {
  return <div className="modern-table" role="region" aria-label={label} tabIndex={0} onKeyDown={scrollTable}>
    {children}
  </div>;
}
