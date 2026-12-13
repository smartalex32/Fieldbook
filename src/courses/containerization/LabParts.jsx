import React from 'react';
import { LabInstrument } from '../../components/lab/LabBench.jsx';
import { danger, plotFill, secondary, signal } from '../../components/lab/SystemPlot.jsx';
import './labs.css';

export { axis, danger, grid, ink, muted, secondary, signal, SectionPlot as FitDrawing, T, wave } from '../../components/lab/SystemPlot.jsx';

export function ContainerLab({ children }) {
  return <LabInstrument className="ctr-lab">{children}</LabInstrument>;
}

export function Controls({ children }) {
  return <div className="ctr-controls">{children}</div>;
}

export function Scope({ children }) {
  return <p className="lab-caption ctr-scope"><strong>Teaching model.</strong> {children}</p>;
}

/** Status mark drawn as a shape: tick, cross or clock. */
export function Mark({ x, y, kind, r = 7 }) {
  const tone = kind === 'ok' ? secondary : kind === 'no' ? danger : signal;
  return <g>
    <circle cx={x} cy={y} r={r} fill={plotFill} stroke={tone} strokeWidth="1.6" />
    {kind === 'ok' && <path d={`M${x - r * 0.45} ${y}l${r * 0.3} ${r * 0.35}l${r * 0.6} -${r * 0.7}`} fill="none" stroke={tone} strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />}
    {kind === 'no' && <path d={`M${x - r * 0.38} ${y - r * 0.38}l${r * 0.76} ${r * 0.76}M${x + r * 0.38} ${y - r * 0.38}l-${r * 0.76} ${r * 0.76}`} stroke={tone} strokeWidth="1.9" strokeLinecap="round" />}
    {kind === 'wait' && <path d={`M${x} ${y - r * 0.5}V${y}l${r * 0.4} ${r * 0.28}`} fill="none" stroke={tone} strokeWidth="1.7" strokeLinecap="round" />}
  </g>;
}

/** Diagonal hatch fill for shortfalls and cached content. */
export function Hatch({ id, tone }) {
  return <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill={tone} fillOpacity="0.1" />
    <path d="M0 0V6" stroke={tone} strokeWidth="2" strokeOpacity="0.6" />
  </pattern>;
}
