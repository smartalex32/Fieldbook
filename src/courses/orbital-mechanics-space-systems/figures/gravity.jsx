import React from 'react';
import { acceleration, conicState, EARTH_RADIUS, norm, period } from '../labs/orbit-model.js';
import { circularDrop, energyTerms, orbitElements, sweptArc } from '../labs/orbit-geometry.js';
import { Arrow, c, Craft, Dot, Label, Line, Sector, Span, Track, Turn, view } from './parts.jsx';

function Falling() {
  // Magnify the departure from the tangent. The ground is schematic.
  const end = circularDrop(7000, 10);
  const arc = Array.from({ length: 41 }, (_, i) => {
    const { drop, along } = circularDrop(7000, i / 4);
    return [44 + 246 * along / end.along, 46 + 83 * drop / end.drop];
  });
  return <>
    <path d="M10 128 Q200 115 390 238V248H10Z" fill={c.secondary} fillOpacity=".13" />
    <path d="M10 128 Q200 115 390 238" stroke={c.secondary} strokeWidth="2" fill="none" />
    <Label x={130} y={200}>Earth’s surface</Label>
    <Line from={[44, 46]} to={[290, 46]} color={c.muted} dash="6 5" width={2.2} />
    <Label x={204} y={31}>Tangent</Label>
    <polyline points={arc.join(' ')} stroke={c.primary} strokeWidth="3.4" fill="none" />
    <Arrow x1={44} y1={46} x2={44} y2={110} color={c.accent} width={3} head={11} />
    <Craft at={arc[0]} /><Label x={44} y={26}>Start</Label>
    <Label x={60} y={106} anchor="start">Gravity</Label>
    <Dot at={arc.at(-1)} /><Dot at={[290, 46]} color={c.muted} />
    <path d="M301 46h10m-5 0V129m-5 0h10" stroke={c.muted} strokeWidth="1.8" />
    <Label x={319} y={93} anchor="start">{Math.round(end.drop)} m</Label>
    <Label x={278} y={155}>After 10 s</Label>
  </>;
}

function QuarterTurn() {
  const centre = [165, 170];
  const radius = 124;
  const project = view(...centre, radius / 7e6);
  const orbit = orbitElements(7000, 0);
  const arc = sweptArc(orbit, 0, 0, 0.25);
  const start = project(arc[0]);
  const end = project(arc.at(-1));
  return <>
    <Line from={centre} to={start} dash="4 4" />
    <Line from={centre} to={end} dash="4 4" />
    <Turn centre={centre} r={46} start={0} end={90} color={c.secondary} />
    <Label x={220} y={121}>90°</Label>
    <Track vectors={arc} project={project} width={3.4} />
    <Dot at={centre} color={c.ink} />
    <Label x={150} y={194}>Earth’s centre</Label>
      <Arrow x1={289} y1={170} x2={289} y2={80} width={3} color={c.accent} head={11} />
      <Arrow x1={165} y1={46} x2={75} y2={46} width={3} color={c.accent} head={11} />
      <Dot at={start} /><Dot at={end} />
      <Label x={117} y={28}>7.55 km/s</Label><Label x={302} y={122} anchor="start">7.55 km/s</Label>
      <Label x={296} y={195}>0°</Label>

  </>;
}

function Fork() {
  return <>
    <path d="M20 15A103 103 0 0 1 20 221" stroke={c.secondary} fill={c.secondary} fillOpacity=".13" strokeWidth="2" />
    <Line from={[20, 118]} to={[190, 118]} dash="5 4" />
    <Label x={70} y={104}>7000 km</Label>
    <Dot at={[20, 118]} color={c.ink} /><Label x={29} y={145} anchor="start">Centre</Label>
    <Arrow x1={190} y1={118} x2={190} y2={32} color={c.primary} width={3.2} head={11} />
    <Arrow x1={190} y1={118} x2={190} y2={204} color={c.accent} dashed="7 5" width={3.2} head={11} />
    <Craft at={[190, 118]} />
    <Label x={207} y={36} anchor="start">North</Label><Label x={207} y={59} anchor="start">+7.55 km/s</Label>
    <Label x={207} y={182} anchor="start">−7.55 km/s</Label><Label x={207} y={205} anchor="start">South</Label>
    <path d="M310 32h14v172h-14" stroke={c.muted} strokeWidth="1.7" fill="none" />
    <Label x={281} y={112}>15.1 km</Label><Label x={281} y={134}>in 1 s</Label>
  </>;
}

function Radius() {
  const x = 51;
  const surface = x + 259 * EARTH_RADIUS / 7e6;
  return <>
    <path d={`M51 14H` + (surface - 23) + 'A236 236 0 0 1 ' + (surface - 23) + ' 218H51Z'} fill={c.secondary} fillOpacity=".1" />
    <path d={`M` + (surface - 23) + ' 14A236 236 0 0 1 ' + (surface - 23) + ' 218'} stroke={c.secondary} strokeWidth="2" fill="none" />
    <Arrow x1={x} y1={116} x2={371} y2={116} color={c.axis} />
    <Arrow x1={x} y1={116} x2={x} y2={26} color={c.axis} />
    <Label x={29} y={34}>+y</Label><Label x={377} y={139}>+x</Label>
    <Dot at={[x, 116]} color={c.ink} /><Label x={x} y={141}>Centre</Label>
    <Arrow x1={310} y1={116} x2={310} y2={26} width={3} color={c.accent} head={11} />
    <Label x={242} y={36} anchor="end">7.55 km/s</Label>
    <Arrow x1={310} y1={116} x2={195} y2={116} width={3} head={11} />
    <Label x={224} y={101}>Gravity</Label><Dot at={[310, 116]} r={6} />
    <Line from={[310, 124]} to={[310, 215]} dash="3 4" />
    <Span x1={surface} x2={310} y={138} color={c.accent} />
    <Label x={274} y={142} anchor="end">621.863 km up</Label>
    <Span x1={x} x2={surface} y={173} color={c.secondary} />
    <Label x={169} y={166}>6378.137 km</Label>
    <Span x1={x} x2={310} y={209} color={c.primary} />
    <Label x={180} y={202}>7000 km</Label>
  </>;
}

export function RadiusPlot({ timing = false }) {
  const end = timing ? 10000 : 15000;
  const x = r => 62 + 312 * (r - 6500) / (end - 6500);
  const y = r => 204 - (timing ? period(r * 1000) / 65 : norm(acceleration([r * 1000, 0, 0])) * 17);
  const samples = Array.from({ length: 101 }, (_, i) => 6500 + i * (end - 6500) / 100);
  return <>
    <Label x={62} y={22} anchor="start">{timing ? 'Period (s)' : 'Inward acceleration (m/s²)'}</Label>
    {(timing ? [0, 5000, 10000] : [0, 5, 10]).map(tick => {
      const row = 204 - tick * (timing ? 1 / 65 : 17);
      return <g key={tick}>
        <Line from={[62, row]} to={[374, row]} color={tick ? c.grid : c.axis} />
        <Label x={53} y={row + 5} anchor="end" size={15}>{tick}</Label>
      </g>;
    })}
    <Line from={[62, 34]} to={[62, 204]} />
    <polyline points={samples.map(r => [x(r), y(r)]).join(' ')} stroke={c.primary} strokeWidth="3" fill="none" />
    {[7000, timing ? 8000 : 14000].map((r, i) => <g key={r}>
      <Line from={[x(r), y(r)]} to={[x(r), 205]} dash="4 4" />
      <Dot at={[x(r), y(r)]} color={i ? c.accent : c.primary} />
      <Label x={x(r)} y={225}>{r}</Label>
      <Label x={x(r) + (timing ? -8 : i ? -15 : 32)} y={y(r) - (timing || i ? 16 : 10)}>
        {timing ? Math.round(period(r * 1000)) : norm(acceleration([r * 1000, 0, 0])).toFixed(3)}
      </Label>
    </g>)}
    {timing && <Label x={361} y={225}>10000</Label>}
    <Label x={218} y={251}>{timing ? 'Semimajor axis (km)' : 'Radius (km)'}</Label>
  </>;
}

function Energy() {
  return <>
    <Label x={200} y={23}>Energy per kilogram (MJ/kg)</Label>
    <Line from={[246, 37]} to={[246, 206]} />
    <Label x={246} y={226}>0</Label>
    {energyTerms(7000, 7.5).map((value, i) => {
      const y = 64 + 57 * i;
      const end = 246 + value * 3.85;
      const color = [c.accent, c.secondary, c.primary][i];
      return <g key={i}>
        <rect x={Math.min(end, 246)} y={y - 12} width={Math.abs(end - 246)} height={24} fill={color} fillOpacity=".23" stroke={color} strokeWidth="2" />
        <Label x={(246 + end) / 2} y={y + 5} halo="none">{value > 0 ? '+' : '−'}{Math.abs(value).toFixed(3)}</Label>
        <Label x={value > 0 ? 230 : 262} y={y + 5} anchor={value > 0 ? 'end' : 'start'}>{['Kinetic', 'Potential', 'Total'][i]}</Label>
      </g>;
    })}
  </>;
}

function Normal() {
  return <>
    <Arrow x1={77} y1={152} x2={299} y2={152} color={c.primary} width={3} head={11} />
    <Arrow x1={299} y1={152} x2={299} y2={30} color={c.accent} width={3} head={11} />
    <path d="M282 152v-17h17" stroke={c.axis} strokeWidth="1.8" fill="none" />
    <Label x={185} y={180}>+x · 7000 km</Label>
    <Label x={315} y={48} anchor="start">+y</Label><Label x={315} y={72} anchor="start">7.5 km/s</Label>
    <Turn centre={[77, 152]} start={0} end={90} r={72} color={c.secondary} />
    <Line from={[77, 152]} to={[77, 80]} dash="4 4" />
    <circle cx="77" cy="152" r="11" stroke={c.secondary} strokeWidth="2.5" fill={c.plot} />
    <Dot at={[77, 152]} color={c.secondary} />
    <Label x={78} y={54}>+z towards you</Label>
    <Label x={200} y={213}>h = 52,500 km²/s</Label>
  </>;
}

function EqualAreas() {
  const elements = orbitElements(7000, 1 / 3);
  const project = view(244, 153, 132 / 10.5e6);
  return <>
    <Track elements={elements} project={project} />
    {[0, Math.PI].map((angle, i) => {
      const arc = sweptArc(elements, angle, -1 / 16, 1 / 16);
      const state = conicState(elements, angle);
      const [x, y] = project(state.position);
      const v = state.velocity[1];
      return <g key={angle}>
        <Sector arc={arc} project={project} color={i ? c.secondary : c.accent} />
        <Arrow x1={x} y1={y} x2={x} y2={y - v / 100} color={c.ink} width={2.7} head={10} />
        <Dot at={[x, y]} color={c.ink} />
        <Label x={i ? 53 : 346} y={i ? 271 : 52}>{(Math.abs(v) / 1000).toFixed(2)} km/s</Label>
      </g>;
    })}
    <Dot at={[244, 153]} color={c.ink} />
    <Label x={53} y={294}>14,000 km</Label><Label x={346} y={28}>7000 km</Label>
  </>;
}

export default {
  'why-a-satellite-stays-up': [258, Falling],
  'turn-arrows': [210, QuarterTurn],
  'fork-state': [233, Fork],
  'gravity-and-state': [230, Radius],
  'radius-law': [264, RadiusPlot],
  'energy-ledger': [241, Energy],
  'normal-hand': [230, Normal],
  'equal-slices': [308, EqualAreas],
};
