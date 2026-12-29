import React from 'react';
import { Arrow, HaloLabel, svgColors as c } from '../../../components/lab/FigureKit.jsx';
import { orbitPath, projectOrbit, RAD } from '../labs/orbit-model.js';

export { Arrow, c };

export function Label(props) {
  return <HaloLabel size={16} weight={650} {...props} />;
}

export function Line({ from, to, color = c.axis, width = 1.6, dash }) {
  return <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={color} strokeWidth={width} strokeDasharray={dash} />;
}

export function Dot({ at: [x, y], color = c.primary, r = 5, surface = c.plot }) {
  return <circle cx={x} cy={y} r={r} fill={color} stroke={surface} strokeWidth="1.6" />;
}

export function Craft({ at: [x, y], turn = 0 }) {
  return <g transform={`translate(` + x + ' ' + y + ') rotate(' + turn + ')'} stroke={c.primary} strokeWidth="1.8">
    <path d="M-16 0H16" />
    <path d="M-20 -5H-9V5H-20Z M9 -5H20V5H9Z" fill={c.primary} fillOpacity=".24" />
    <path d="M-14.5 -5V5M14.5 -5V5" strokeWidth="1.2" />
    <rect x="-6" y="-7" width="12" height="14" rx="2" fill={c.surface} />
    <circle r="2.5" fill={c.primary} stroke="none" />
  </g>;
}

// Project metre vectors about the attracting focus, using the same scale in both directions.
export function view(cx, cy, pixelsPerMetre, azimuth = 0, elevation = 90) {
  return vector => {
    const [x, y] = projectOrbit(vector, azimuth * RAD, elevation * RAD);
    return [cx + x * pixelsPerMetre, cy - y * pixelsPerMetre];
  };
}

export function Track({ elements, project, vectors, color = c.primary, width = 2.5, dash }) {
  return <polyline points={(vectors ?? orbitPath(elements)).map(project).join(' ')}
    fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" />;
}

export function Sector({ arc, project, color = c.primary }) {
  return <polygon points={[[0, 0, 0], ...arc].map(project).join(' ')} fill={color} fillOpacity=".2" stroke={color} strokeWidth="1.8" />;
}

export function polar([x, y], r, angle) {
  return [x + r * Math.cos(angle * RAD), y - r * Math.sin(angle * RAD)];
}

// Positive angles turn anticlockwise from the specified baseline.
export function Turn({ centre, r, start, end, color = c.accent, dash }) {
  const path = Array.from({ length: 49 }, (_, i) => polar(centre, r, start + (end - start) * i / 48));
  const [x1, y1] = polar(centre, r, end - 6 * Math.sign(end - start) * 57.3 / r);
  const [x2, y2] = path.at(-1);
  return <>
    <polyline points={path.slice(0, -1).join(' ')} stroke={color} fill="none" strokeWidth="2.4" strokeDasharray={dash} />
    <Arrow {...{ x1, y1, x2, y2, color }} head={9} />
  </>;
}

export function Span({ x1, x2, y, color = c.muted }) {
  return <path d={`M` + x1 + ' ' + y + 'H' + x2 + 'm0 -6v12M' + x1 + ' ' + (y - 6) + 'v12'} stroke={color} fill="none" strokeWidth="1.8" />;
}
