import React from 'react';
import { sunlight } from '../labs/solar.js';
import { Arrow, c, Line, Mark, Reading, Spot, Sun } from './parts.jsx';

function Surface() {
  return <>
    <circle cx="125" cy="115" r="105" fill={c.accent} fillOpacity=".09" stroke={c.accent} strokeDasharray="4 5" />
    <Sun x={125} y={115} r={81}>
      <Spot x={26} y={-37} r={10} />
      <Spot x={44} y={-29} r={4} />
      <circle r="3" fill={c.ink} />
      <Arrow x1={0} y1={0} x2={-57.28} y2={57.28} color={c.ink} head={10} />
    </Sun>
    <Line d="M164 71L236 45H257M206 115H257M215 168L237 186H257" />
    <Mark x={267} y={50} anchor="start">Sunspot</Mark>
    <Mark x={267} y={120} anchor="start">Photosphere</Mark>
    <Mark x={267} y={191} anchor="start">Corona</Mark>
    <Line d="M68 179L48 209V224" />
    <Mark x={14} y={244} anchor="start">1 solar radius</Mark>
  </>;
}

function Clocks() {
  return <>
    <Mark x={20} y={23} anchor="start">X-ray brightness during one flare</Mark>
    <Line d="M26 87H374M26 82v10M374 82v10" />
    <Line d="M26 82C55 82 60 81 73 52S112 47 153 61S240 80 374 82" color={c.accent} width={3} />
    <Mark x={26} y={111} anchor="start">0</Mark>
    <Mark x={374} y={111} anchor="end">10 minutes</Mark>
    <Line d="M15 126H385" color={c.grid} />
    <Mark x={20} y={150} anchor="start">Sunspots over a cycle</Mark>
    <Line d="M26 219H374M26 214v10M374 214v10" />
    <Line d="M26 215C83 214 92 184 128 174S163 178 185 169S223 178 240 184S281 211 374 215" color={c.primary} width={3} />
    <Mark x={26} y={242} anchor="start">0</Mark>
    <Mark x={374} y={242} anchor="end">11 years ≈ 4,015 days</Mark>
  </>;
}

function Interior() {
  return <>
    <Sun x={120} y={118} r={99}>
      {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`rotate(${22.5 * i})`}>
        <Line d="M-12 -78Q-18 -98 0 -94T12 -78Q0 -69 -12 -78" color={c.accent} width={1.4} />
        {i === 15 && <Arrow x1={0} y1={-76} x2={0} y2={-91} color={c.accent} head={9} />}
        {i === 0 && <Arrow x1={0} y1={-91} x2={0} y2={-76} color={c.accent} head={9} />}
      </g>)}
      <circle r="70" fill={c.plot} stroke={c.secondary} strokeWidth="1.8" />
      <circle r="70" fill={c.secondary} fillOpacity=".17" />
      <circle r="28" fill={c.accent} fillOpacity=".55" stroke={c.accent} strokeWidth="2" />
      <Line d="M-27 -9L-38 -7 -35 -18 -45 -21 -43 -33 -55 -30" color={c.ink} />
      <Arrow x1={-55} y1={-30} x2={-52} y2={-43} color={c.ink} />
    </Sun>
    {[[179, 52, 37, 'Convection zone'], [174, 92, 87, 'Radiative zone'], [128, 126, 137, 'Core'], [192, 186, 188, 'Photosphere']].map(([x, y, end, label]) =>
      <g key={label}>
        <Line d={`M${x} ${y}L232 ${end}H248`} color={c.ink} />
        <circle cx={x} cy={y} r="3.3" fill={c.ink} />
        <Mark x={256} y={end + 5} anchor="start">{label}</Mark>
      </g>)}
  </>;
}

function Shells() {
  return <>
    <g transform="translate(29 110)">
      {[1, 1.5].map(d => <g key={d} transform={`scale(${d})`}>
        <Line d="M70 -71.414A100 100 0 0 1 70 71.414" color={d === 1 ? c.secondary : c.primary} width={2.4 / d} dash={d === 1 ? '5 4' : undefined} />
      </g>)}
      {[-18, 0, 18].map(deg => <g key={deg} transform={`rotate(${deg})`}>
        <Arrow x1={19} y1={0} x2={150} y2={0} color={c.accent} width={2.5} head={10} />
      </g>)}
      <Sun x={0} y={0} r={18} />
    </g>
    <Mark x={66} y={41} fill={c.secondary}>1 au</Mark>
    <Mark x={211} y={42} fill={c.primary}>1.5 au</Mark>
    <Mark x={278} y={25}>Area</Mark>
    <Mark x={350} y={25}>W/m²</Mark>
    {[[1, 66, c.secondary], [1.5, 152, c.primary]].map(([d, y, color]) =>
      <g key={d}>
        <rect x={278 - d * 26} y={y - d * 26} width={52 * d} height={52 * d} fill={color} fillOpacity=".16" stroke={color} strokeWidth="2" strokeDasharray={d === 1 ? '5 4' : undefined} />
        <Mark x={278} y={y + 5} strokeWidth={0}>{sunlight(d).areaRatio}×</Mark>
        <Mark x={350} y={y + 5} fill={color}>{Math.round(sunlight(d).irradiance)}</Mark>
      </g>)}
  </>;
}

function Bands() {
  return <>
    <Mark x={30} y={22} anchor="start">All wavelengths</Mark>
    <Line d="M30 37H372" width={10} color={c.secondary} />
    <Arrow x1={361} x2={388} y1={37} y2={37} color={c.secondary} head={21} />
    <Mark x={75} y={73} anchor="start" fill={c.violet}>Ultraviolet sample · 20–80 nm</Mark>
    <path d="M30 183C72 182 96 168 135 133S183 85 203 89S276 125 370 146V183Z" fill={c.primary} fillOpacity=".14" stroke={c.primary} strokeWidth="2" />
    <rect x="36.8" y="58" width="20.4" height="125" fill={c.violet} fillOpacity=".19" stroke={c.violet} strokeWidth="2" />
    <Line d="M30 183H370" />
    {[0, 250, 500, 750, 1000].map(nm => <g key={nm}>
      <Line d={`M${30 + nm * .34} 183v6`} />
      <Mark x={30 + nm * .34} y={207} size={14}>{nm}</Mark>
    </g>)}
    <Mark x={200} y={233}>Wavelength (nm)</Mark>
    <Mark x={219} y={163} strokeWidth={0}>Relative power per nm</Mark>
  </>;
}

function Spots() {
  const cluster = [[-17, -6], [-3, 6], [12, -6]];
  return <>
    {[1, 2].map(groups => <g key={groups} transform={`translate(${groups === 1 ? 101 : 299} 93)`}>
      <Sun x={0} y={0} r={77}>
        {[-1, 1].map(sign => <g key={sign} transform={groups === 1 ? `translate(0 ${sign * 13})` : `translate(${sign * 31} ${sign * 25})`}>
          {cluster.map(([x, y], i) => <Spot key={x} x={x} y={y} r={i === 0 ? 6 : 4.5} />)}
          {groups === 2 && <ellipse rx="33" ry="22" fill="none" stroke={c.ink} strokeDasharray="4 4" strokeWidth="1.6" />}
        </g>)}
        {groups === 1 && <circle r="37" stroke={c.ink} fill="none" strokeDasharray="4 4" strokeWidth="1.6" />}
      </Sun>
      <Mark x={0} y={108}>6 spots · {groups} {groups === 1 ? 'group' : 'groups'}</Mark>
    </g>)}
  </>;
}

export default {
  'sun-edge': [256, Surface],
  'sun-clocks': [258, Clocks],
  'sun-core': [236, Interior],
  'sphere-area': [232, Shells],
  'band-filter': [249, Bands],
  'spot-groups': [219, Spots],
  'radio-average': [192, () => <Reading units="Daily radio flux density (sfu)" name="81-day mean" reading={150} reference={120} maximum={200} />],
};
