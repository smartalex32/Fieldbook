import React from 'react';
import { arrow, bar, blue, c, dot, guide, ink, label, path, repeat, span, teal, warm } from './parts.jsx';

export function Overlap() {
  const x = (t) => 35 + 2 * t;
  return (
    <>
      {label(200, 27, 'Film thickness acceptable', blue)}
      {bar(x(80), 42, 120, 25, blue)}
      {bar(x(0), 119, 240, 25, teal)}
      {label(24, 107, 'Support undamaged', teal, 'start')}
      {bar(x(80), 36, 80, 115, warm, 0.19)}
      {guide('M195 36V169M275 36V169M315 69V169')}
      {path('M35 169H355')}
      {[0, 80, 120, 140].map((t) => (
        <g key={t}>{label(x(t), 193, t)}</g>
      ))}
      {label(200, 218, 'Process temperature (°C)')}
      {span(195, 80, 275, 80)}
      {label(104, 64, 'Process window', warm)}
      {arrow(154, 71, 193, 80, warm, 2)}
    </>
  );
}
function Vapour() {
  return repeat(2, (i) => (
    <g transform={'translate(' + i * 196 + ' 0)'}>
      {label(103, 28, i ? 'Chemical' : 'Physical')}
      {bar(23, 189, 158, 22, ink, 0.3)}
      {label(102, 237, 'Substrate')}
      {repeat(6, (j) => dot(36 + 26 * j, 180, teal, 7))}
      {i === 0 ? (
        <>
          {bar(38, 51, 128, 20, teal)}
          {label(102, 67, 'Source')}
          {repeat(3, (j) => (
            <>
              {dot(56 + j * 46, 91, teal)}
              {arrow(56 + j * 46, 103, 45 + j * 53, 161, teal, 2)}
            </>
          ))}
        </>
      ) : (
        <>
          {label(100, 62, 'Reactive gases')}
          {repeat(3, (j) => (
            <>
              {dot(41 + 52 * j, 89, blue)}
              {dot(59 + 52 * j, 89, warm)}
              {arrow(50 + 52 * j, 102, 50 + 52 * j, 131, ink, 2)}
            </>
          ))}
          {label(102, 153, 'React at surface')}
        </>
      )}
    </g>
  ));
}
function Cycle() {
  return repeat(4, (i) => (
    <g transform={'translate(0 ' + i * 85 + ')'}>
      {label(19, 46, ['Gas A', 'Purge', 'Gas B', 'Purge'][i], ink, 'start')}
      {bar(134, 63, 240, 11, ink, 0.35)}
      {repeat(6, (j) => (
        <g transform={'translate(' + (155 + 39 * j) + ' 0)'}>
          {dot(0, 54, teal, 7)}
          {i > 1 && dot(0, 39, blue, 6)}
          {i % 2 === 0 && (
            <>
              {dot(0, 11, i === 0 ? teal : blue)}
              {arrow(0, 19, 0, i === 0 ? 41 : 30, ink, 2)}
            </>
          )}
        </g>
      ))}
      {i % 2 === 1 && (
        <>
          {arrow(260, 14, 372, 14, warm)}
          {label(204, 20, 'Excess out', warm)}
        </>
      )}
    </g>
  ));
}
export function Pattern() {
  return repeat(4, (i) => (
    <g transform={'translate(0 ' + (12 + i * 82) + ')'}>
      {label(17, 50, ['Film', 'Expose', 'Resist stripes', 'Etched'][i], ink, 'start')}
      {bar(150, 55, 222, 14, ink, 0.34)}
      {i < 3 && bar(150, 42, 222, 13, teal)}
      {i === 1 && bar(150, 28, 222, 14, blue, 0.42)}
      {repeat(3, (j) =>
        bar(
          150 + j * 88,
          i === 1 ? 9 : i === 2 ? 28 : 42,
          46,
          i === 1 ? 6 : 14,
          i === 1 ? ink : i === 2 ? blue : teal,
          i === 0 ? 0 : 1,
        ),
      )}
      {i === 1 && repeat(2, (j) => arrow(217 + j * 88, 1, 217 + j * 88, 37, warm, 2))}
      {i === 2 && label(261, 20, 'Resist', blue)}
    </g>
  ));
}
export function Slice() {
  return (
    <>
      {label(200, 25, '10 × 0.05 mm = 0.50 mm')}
      {repeat(2, (i) => (
        <g transform={'translate(' + (28 + i * 181) + ' 0)'}>
          {repeat(10, (j) => bar(0, 54 + 14 * j, 161, 13, teal, 0.43))}
          {label(80, 223, i ? 'Hidden flaws' : 'Sound layers')}
          {i === 1 && (
            <>
              {path('M7 110H95', warm, 6)}
              {dot(114, 158, warm, 11, c.plot)}
              {label(54, 88, 'Flat gap')}
              {path('M54 94v12')}
              {label(60, 164, 'Pore')}
              {path('M85 158H101')}
            </>
          )}
        </g>
      ))}
    </>
  );
}
function Span() {
  return repeat(3, (i) => (
    <g transform={'translate(0 ' + 104 * i + ')'}>
      {label(200, 22, ['Isolated clump', 'Spread apart', 'More flakes · path spans film'][i])}
      {bar(28, 35, 12, 60, ink)}
      {bar(360, 35, 12, 60, ink)}
      {repeat(i === 2 ? 10 : 6, (j) => {
        const x = i === 0 ? 45 + (j % 3) * 21 : i === 1 ? 48 + j * 52 : 40 + j * 32;
        const y = i === 0 ? 46 + Math.floor(j / 3) * 20 : i === 1 ? 47 + (j % 2) * 31 : 55 + (j % 2) * 20;
        return path('M' + x + ' ' + y + 'l32 ' + (j % 2 ? -20 : 20), i === 2 ? teal : blue, 6);
      })}
    </g>
  ));
}
export default {
  vapour: [
    258,
    Vapour,
    'Two ways to build a film from vapour',
    'On the left the source releases material that settles on the support. On the right gases react at the surface to make a film.',
  ],
  'surface-cycle': [
    350,
    Cycle,
    'A reaction stops when the sites are full',
    'Gas A occupies the available sites. A purge clears excess gas. Gas B reacts with the bound material. A second purge removes unused gas and by-products before the cycle repeats.',
  ],
  connected: [
    318,
    Span,
    'Trace a path between contacts',
    'The upper two films each have six flakes. Neither spans the contacts. The lower example uses ten overlapping flakes, enough here for a continuous conducting path.',
  ],
};
