import React from 'react';
import { arrow, bar, blue, c, dot, guide, ink, label, path, repeat, span, teal, warm } from './parts.jsx';

function Bonds() {
  return (
    <>
      {label(78, 30, 'Ionic')}
      {label(202, 30, 'Covalent')}
      {label(328, 30, 'Metallic')}
      {repeat(9, (i) => {
        const x = (i % 3) * 34,
          y = Math.floor(i / 3) * 34;
        return (
          <>
            {dot(42 + x, 68 + y, i % 2 ? blue : teal, 14, c.plot)}
            {label(42 + x, 74 + y, i % 2 ? '−' : '+')}
            {dot(293 + x, 68 + y, teal, 11, c.plot)}
            {label(293 + x, 74 + y, '+')}
            {dot(308 + x, 81 + y, blue, 3)}
          </>
        );
      })}
      {arrow(276, 86, 352, 86, blue, 1.7)}
      {dot(175, 102, teal, 31, c.plot)}
      {dot(228, 102, teal, 31, c.plot)}
      {dot(201, 97, blue, 3)}
      {dot(201, 107, blue, 3)}
      {label(75, 190, 'Opposite ions')}
      {label(202, 190, 'Shared pair')}
      {label(328, 190, 'Mobile charge')}
    </>
  );
}
function Order() {
  return repeat(2, (i) => {
    const pts = Array.from({ length: 25 }, (_, j) => [
      36 + 200 * i + (j % 5) * 32 + i * 11 * Math.sin(7 * j),
      56 + Math.floor(j / 5) * 33 + i * 11 * Math.cos(11 * j),
    ]);
    return (
      <>
        {label(100 + 200 * i, 24, i ? 'Glass' : 'Crystal')}
        {repeat(25, (j) => (
          <>
            {[1, 5].map((n) =>
              pts[j + n] && (n === 5 || j % 5 !== 4) ? (
                <g key={n}>{path('M' + pts[j] + 'L' + pts[j + n], c.axis)}</g>
              ) : null,
            )}
          </>
        ))}
        {pts.map(([x, y], j) => (
          <g key={j}>{dot(x, y, i ? blue : teal)}</g>
        ))}
        {label(100 + i * 200, 230, i ? 'No long repeat' : 'Rows repeat')}
      </>
    );
  });
}
function Defects() {
  return (
    <>
      {repeat(3, (i) => (
        <g transform={'translate(' + i * 131 + ' 0)'}>
          {label(69, 27, ['Vacancy', 'Extra half-row', 'Blocked'][i])}
          {i === 2 && path('M97 44V194', warm, 3)}
          {repeat(7, (r) =>
            repeat(7, (j) => {
              const y = 61 + 20 * r;
              const x = 16 + 17 * j;
              if (!i)
                return r === 3 && j === 3
                  ? path('M61 121a6 6 0 1 0 12 0a6 6 0 1 0 -12 0', warm, 2, '3 3')
                  : dot(x, y, blue, 4);
              if (i === 2 && j > 4) return dot(x + (r % 2) * 6, y - 4, teal, 4);
              const end = i === 1 ? 3 : 4;
              if (j === end && r > 2) return null;
              return dot(
                x + (r > 2 ? (j < end ? 1 : -1) * Math.max(0, 9 - 2 * Math.abs(j - end)) : 0),
                y,
                j === end ? warm : blue,
                4,
              );
            }),
          )}
          {i > 0 && path('M' + (i === 1 ? 67 : 84) + ' 50v58h-9h18', warm, 2)}
          {label(68, 220, ['Missing atom', 'Can move', 'Boundary'][i])}
        </g>
      ))}
      {arrow(210, 44, 328, 44, warm, 2)}
    </>
  );
}
function Bands() {
  return (
    <>
      {arrow(25, 228, 25, 30, ink, 2)}
      {label(38, 28, 'Energy', ink, 'start')}
      {repeat(2, (i) => (
        <g transform={'translate(0 ' + (57 + 112 * i) + ')'}>
          {path('M42 18H112', blue, 3)}
          {repeat(5, (j) => path('M150 ' + (2 + 8 * j) + 'H224', blue, 2))}
          {bar(266, 0, 108, 36, teal)}
          {label(320, 23, 'Band')}
        </g>
      ))}
      {span(280, 94, 280, 168)}
      {label(338, 136, 'Gap')}
      {label(79, 245, 'One atom')}
      {label(186, 245, 'Five atoms')}
      {label(318, 245, 'Solid')}
    </>
  );
}
function Scatter() {
  return (
    <>
      {label(20, 27, 'Diffusive · long strip', ink, 'start')}
      {bar(20, 48, 360, 92, teal, 0.14)}
      {path('M22 102L74 66L124 122L193 73L253 118L318 66', blue, 3)}
      {arrow(318, 66, 378, 96)}
      {[
        [74, 66],
        [124, 122],
        [193, 73],
        [253, 118],
        [318, 66],
      ].map(([x, y]) => (
        <g key={x}>{dot(x, y, warm)}</g>
      ))}
      {path('M124 132V150', warm)}
      {label(124, 170, 'Scattering event', warm)}
      {label(20, 212, 'Ballistic · short strip', ink, 'start')}
      {bar(20, 226, 55, 70, teal, 0.14)}
      {arrow(21, 261, 74, 261)}
      {span(203, 252, 279, 252)}
      {label(241, 281, 'Mean free path')}
    </>
  );
}
function Panel() {
  return (
    <>
      {path('M40 66H359V175H40Z', teal, 3, undefined, teal)}
      {repeat(5, (j) => path('M40 ' + (75 + 22 * j) + 'h40q15 -30 30 0t30 0h84', teal, 2))}
      {path('M224 66V175M233 66V175', blue, 3)}
      {dot(301, 121, ink, 19, c.plot)}
      {label(98, 27, 'Wrinkle')}
      {path('M98 35V52')}
      {label(229, 27, 'Join')}
      {path('M229 35V61')}
      {label(301, 212, 'Bolt hole')}
      {path('M301 145V191')}
      {arrow(40, 120, 8, 120, warm)}
      {arrow(359, 120, 392, 120, warm)}
    </>
  );
}
export default {
  'bond-types': [
    210,
    Bonds,
    'Where are the electrons?',
    'Read the signs as charges. Opposite ions attract. The pair between two atoms holds them together. In the metal, electrons move between many positive ions.',
  ],
  'crystal-glass': [
    252,
    Order,
    'Look along the rows',
    'In these flat sketches, copying one square builds the crystal. The glass has local links but no repeating tile.',
  ],
  defects: [
    242,
    Defects,
    'A missing site and a moving dislocation',
    'The extra row ends inside the grain. As bonds rearrange, the end can move to the right. A grain with differently oriented rows can block it.',
  ],
  bands: [
    268,
    Bands,
    'From separate levels to bands',
    'Each single-atom level splits when atoms interact. In a solid many closely spaced levels form each shaded range. The gap between them has no allowed levels in this model.',
  ],
  scatter: [
    315,
    Scatter,
    'Count the changes of direction',
    'The distance between successive collisions varies. The span shows an illustrative average. A strip shorter than that distance can let a carrier cross without scattering.',
  ],
  'panel-details': [
    232,
    Panel,
    'Follow the pull across a real panel',
    'A wrinkle can straighten, a join can slip and the load must pass around a bolt hole. None of these appears in the ideal sheet calculation.',
  ],
};
