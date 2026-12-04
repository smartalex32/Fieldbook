import React from 'react';

const xAt = (time, duration) => 95 + time * 494 / duration;

export function scrollTrace(event) {
  const panel = event.currentTarget;
  if (event.target !== panel || panel.scrollWidth <= panel.clientWidth) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  panel.scrollLeft += event.key === 'ArrowLeft' ? -48 : 48;
}

export function Trace({ label, duration, rows, markers = [], units, cursor = null, ticks }) {
  const bottom = rows.length * 34 + 34;
  return (
    <figure className="lab-figure extra-plot emb-trace" tabIndex={0} aria-label="Scrollable timing diagram" onKeyDown={scrollTrace}>
      <svg viewBox={'0 0 612 ' + (bottom + 36)} role="img" aria-label={label}>
        {ticks.map(tick => (
          <g key={tick}>
            <line className="gridline" x1={xAt(tick, duration)} x2={xAt(tick, duration)} y1={18} y2={bottom} />
            <text x={xAt(tick, duration)} y={bottom + 16} textAnchor="middle">{tick}</text>
          </g>
        ))}
        {rows.map(({ name, draw }, row) => {
          const y = row * 34 + 28;
          return (
            <g key={name}>
              <text x="87" y={y + 7} textAnchor="end">{name}</text>
              <line className="gridline" x1="95" x2="589" y1={y + 12} y2={y + 12} />
              {draw(time => xAt(time, duration), y)}
            </g>
          );
        })}
        {markers.map(({ time, label }, index) => (
          <g key={index}>
            <line x1={xAt(time, duration)} x2={xAt(time, duration)} y1={18} y2={bottom}
              stroke="var(--text)" strokeDasharray="3 3" opacity=".65" />
            <text x={xAt(time, duration)} y="13" textAnchor="middle">{label}</text>
          </g>
        ))}
        {cursor !== null && (
          <line x1={xAt(cursor, duration)} x2={xAt(cursor, duration)} y1="7" y2={bottom}
            stroke="var(--text)" strokeWidth="2" />
        )}
        <text x="342" y={bottom + 32} textAnchor="middle">{units}</text>
      </svg>
      <figcaption>Scroll horizontally or focus the trace and use the Left and Right arrow keys.</figcaption>
    </figure>
  );
}

export function levelsPath(edges, end, x, levelY) {
  const [[start, initial], ...rest] = edges;
  return 'M' + x(start) + ' ' + levelY(initial)
    + rest.map(([time, level]) => 'H' + x(time) + 'V' + levelY(level)).join('')
    + 'H' + x(end);
}
