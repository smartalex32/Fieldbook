import React from 'react';
import { blue, teal, warm, ink, label, path, guide, repeat, dot } from './parts.jsx';
import { candidates } from '../labs/models.js';

const x = (density) => 58 + (300 * Math.log(density)) / Math.log(4);
const y = (modulus) => 226 - 178 * Math.log10(modulus / 10);
function Guide({ through, geometry, lab }) {
  const panel = geometry === 'panel';
  const power = panel ? 3 : 1;
  const rho = (value) => through.density * (value / through.lower) ** (1 / power);
  const e = (density) => through.lower * (density / through.density) ** power;
  const start = Math.max(1, rho(10)),
    end = Math.min(4, rho(100));
  return (
    <line
      data-index-guide={(panel ? 'Panel' : 'Tie') + ' equal-index guide'}
      x1={x(start)}
      x2={x(end)}
      y1={y(e(start))}
      y2={y(e(end))}
      stroke={lab ? 'var(--chart-primary)' : panel ? blue : teal}
      strokeWidth={3}
      strokeDasharray={lab || !panel ? '7 4' : undefined}
    />
  );
}
export function IndexMap({ children, best, geometry, floor }) {
  return (
    <>
      {label(20, 24, 'Dry modulus (GPa)', ink, 'start')}
      {[10, 30, 100].map((v) => (
        <g key={v}>
          {guide('M58 ' + y(v) + 'H358')}
          {label(46, y(v) + 5, v, ink, 'end')}
        </g>
      ))}
      {[1, 2, 4].map((v) => (
        <g key={v}>
          {guide('M' + x(v) + ' 48V226')}
          {label(x(v), 249, v)}
        </g>
      ))}
      {path('M58 48V226H358')}
      {label(208, 278, 'Density (Mg/m³)')}
      {floor && path('M58 ' + y(floor) + 'H358', warm, 2, '8 3 2 3')}
      {best && <Guide through={best} geometry={geometry} lab />}
      {children(x, y)}
    </>
  );
}
export default function Index() {
  const laminate = candidates[0];
  return (
    <IndexMap>
      {(px, py) => (
        <>
          {repeat(2, (i) => (
            <Guide through={laminate} geometry={i ? 'tie' : 'panel'} />
          ))}
          {dot(px(laminate.density), py(laminate.lower), warm, 6)}
          {label(127, 63, 'Panel, slope 3', blue)}
          {label(295, 112, 'Tie, slope 1', teal)}
          {label(257, 175, 'Laminate', warm)}
          {path('M158 129L215 166', warm, 1.6)}
        </>
      )}
    </IndexMap>
  );
}
