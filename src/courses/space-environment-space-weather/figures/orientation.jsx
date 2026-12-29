import React from 'react';
import { CONSTANTS } from '../labs/models.js';
import { particleExposure } from '../labs/solar.js';
import { Arrow, c, EarthGlyph, Kittiwake, Line, Mark, Reading, Sun } from './parts.jsx';
import { FluxPlot } from './exposure.jsx';

// Magnify the altitudes equally above a curved section of Earth.
function layer(height) {
  const r = 310 + height;
  const edge = 500 - Math.sqrt(r ** 2 - 200 ** 2);
  return `M0 ${edge}A${r} ${r} 0 0 1 400 ${edge}`;
}

function Ground() {
  return <>
    <path d={layer(0) + 'V270H0Z'} fill={c.secondary} fillOpacity=".16" stroke={c.secondary} strokeWidth="2" />
    <Mark x={200} y={220} strokeWidth={0}>Earth</Mark>
  </>;
}

function Orbits() {
  return <>
    <Ground />
    {[[450, -105, c.primary], [700, 105, c.secondary]].map(([km, dx, color]) => {
      const height = km / 5;
      const r = 310 + height;
      return <g key={km}>
        <Line d={layer(height)} color={color} width={2.6} dash={km === 700 ? '8 5' : undefined} />
        <Kittiwake x={200 + dx} y={500 - Math.sqrt(r ** 2 - dx ** 2)} tilt={Math.asin(dx / r) * 180 / Math.PI} scale={.82} />
      </g>;
    })}
    <Mark x={306} y={25} fill={c.secondary}>B · 700 km</Mark>
    <Mark x={97} y={163} fill={c.primary}>A · 450 km</Mark>
    <Arrow x1={190} y1={53} x2={190} y2={98} doubleEnded color={c.ink} />
    <Mark x={200} y={81} anchor="start">250 km</Mark>
  </>;
}

function DragPath() {
  return <>
    {[false, true].map(hot => <g key={String(hot)} transform={`translate(${hot ? 200 : 0} 0)`}>
      <Mark x={100} y={22}>{hot ? 'After heating' : 'Before heating'}</Mark>
      {hot && [18, 39, 60].map(x => <Arrow key={x} x1={x} y1={36} x2={x + 19} y2={77} color={c.accent} />)}
      {hot && <Mark x={91} y={51} anchor="start" fill={c.accent}>Sunlight</Mark>}
      {Array.from({ length: 132 }, (_, i) => {
        const x = 10 + (i * 107 % 181);
        const y = 201 - Math.pow((i * 31 % 133) / 132, 2.6) * (hot ? 124 : 95);
        return <circle key={i} cx={x} cy={y} r="2" fill={c.secondary} />;
      })}
      <Line d="M9 110H191" dash="4 5" />
      <Kittiwake x={103} y={110} scale={.65} />
      <Arrow x1={133} y1={110} x2={183} y2={110} head={10} width={2.5} />
      <Arrow x1={73} y1={110} x2={hot ? 14 : 51} y2={110} head={10} color={c.danger} width={3} />
      <Mark x={41} y={96} fill={c.danger}>Drag</Mark>
      <Mark x={158} y={96} fill={c.primary}>Motion</Mark>
      <Line d="M7 207H193" color={c.secondary} width={3} />
      <Mark x={100} y={228}>Earth</Mark>
    </g>)}
    <Line d="M200 10V230" color={c.grid} />
  </>;
}

function Paths() {
  const seconds = CONSTANTS.astronomicalUnit / CONSTANTS.speedOfLight;
  return <>
    <Sun x={40} y={115} r={32} />
    <Mark x={40} y={120} strokeWidth={0}>Sun</Mark>
    <EarthGlyph cx={361} cy={115} r={24} label="" />
    <Mark x={360} y={162}>Earth</Mark>
    <Arrow x1={66} y1={93} x2={340} y2={93} color={c.accent} width={3} head={11} />
    <Mark x={202} y={82} fill={c.accent}>Light · {Math.round(seconds)} s</Mark>
    <path d="M75 105H332V143H75Z" fill={c.secondary} fillOpacity=".1" />
    {[0, 1].map(row => <g key={row}>
      {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={82 + 15 * i + (row % 2) * 8} cy={108 + 29 * row} r="2" fill={c.secondary} />)}
    </g>)}
    <Arrow x1={85} y1={116} x2={326} y2={116} color={c.secondary} width={2.6} head={10} />
    <Line d="M73 122Q212 122 332 131" color={c.violet} dash="8 4" width={3} />
    <Mark x={118} y={181} fill={c.secondary}>Solar wind · 2.2–4.3 days</Mark>
    <Mark x={255} y={159} fill={c.violet}>Field in wind</Mark>
    <Line d="M49 82C109 3 281 4 350 86" color={c.primary} width={2.3} />
    <Arrow x1={335} y1={71} x2={350} y2={86} head={12} width={2.4} />
    {[[100, 43], [150, 28], [250, 30]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" fill={c.primary} />)}
    <Mark x={199} y={53} size={14} fill={c.primary}>Fast particles · minutes to hours</Mark>
    <Arrow x1={40} y1={199} x2={361} y2={199} doubleEnded color={c.muted} />
    <Mark x={200} y={221}>149.6 million km</Mark>
  </>;
}

function Ratio() {
  const x = ratio => 30 + 340 * ratio / 2;
  return <>
    <Mark x={200} y={24}>Reading ÷ prediction</Mark>
    <Line d="M30 100H370" />
    {[0, .5, 1, 1.5, 2].map(value => <g key={value}>
      <Line d={`M${x(value)} 95v12`} />
      <Mark x={x(value)} y={128}>{value}</Mark>
    </g>)}
    <Line d="M200 66V108" dash="5 4" color={c.secondary} width={2.5} />
    <Mark x={191} y={64} anchor="end" fill={c.secondary}>Agreement</Mark>
    <circle cx={x(4 / 3)} cy={100} r="6" fill={c.primary} />
    <Line d={`M${x(4 / 3)} 74v20`} color={c.primary} />
    <Mark x={x(4 / 3)} y={64} fill={c.primary}>1.33</Mark>
  </>;
}

export default {
  'kite-orbits': [240, Orbits],
  'kite-path': [240, DragPath],
  'solar-paths': [236, Paths],
  'flux-stairs': [228, () => <FluxPlot exposure={particleExposure()} fixed />],
  'density-point': [192, () => <Reading units="12:00 · 450 km · Density (10⁻¹² kg/m³)" name="Model" reading={4} reference={3} maximum={5} />],
  'ratio-check': [148, Ratio],
};
