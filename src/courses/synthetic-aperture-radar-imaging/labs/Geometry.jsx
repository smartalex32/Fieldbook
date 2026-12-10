import React, { useState } from 'react';
import { color, Metrics } from '../../../components/lab/PlotKit.jsx';
import { DataTable, Lab, Range, Select, Strips } from './LabParts.jsx';
import { curvedGeometry, groundRangeResolution, horizonLookDeg, roundTripDelay, slantRangeResolution } from './models/geometry.js';
import { EARTH_RADIUS, fixed, toRadians } from './models/common.js';

const presets = {
  sentinel: { altitude: 693, bandwidth: 50 },
  nisar: { altitude: 747, bandwidth: 40 },
  custom: { altitude: 12, bandwidth: 50 },
};

function CrossSection({ altitude, look, geometry }) {
  const horizon = horizonLookDeg(altitude);
  const radius = EARTH_RADIUS;
  const arc = (geometry?.groundRange ?? radius * toRadians(90 - horizon)) / radius;
  const length = Math.max(altitude, radius * Math.sin(arc));
  const scale = 178 / length;
  const x = (angle, height = 0) => 62 + (radius + height) * Math.sin(angle) * scale;
  const y = (angle, height = 0) => 215 - ((radius + height) * Math.cos(angle) - radius) * scale;
  const rayAngle = toRadians(look);
  const track = y(0, altitude);
  const ring = Array.from({ length: 25 }, (_, i) => {
    const angle = (-0.2 + 1.55 * i / 24) * length / radius;
    return `${x(angle)},${y(angle)}`;
  }).join(' ');
  const tx = geometry ? x(arc) : 331;
  const ty = geometry ? y(arc) : track + (tx - 62) / Math.tan(rayAngle);
  return <figure className="sar-diagram">
    <svg viewBox="0 0 350 300" role="img" aria-label="Cross-track section through the spherical reference surface and radar ray">
      <polyline points={ring} fill="none" stroke={color.teal} strokeWidth="3" />
      <line x1="62" x2="62" y1={track} y2="215" stroke={color.muted} strokeDasharray="5 4" />
      <line x1="62" y1={track} x2={tx} y2={ty} stroke={color.lime} strokeWidth="3" />
      <circle cx="62" cy={track} r="4" fill={color.lime} />
      <text x="16" y={track - 9}>Radar</text>
      <text x="15" y="241">Nadir</text>
      {geometry && <>
        <line x1={tx} y1={ty} x2={x(arc, length * 0.26)} y2={y(arc, length * 0.26)}
          stroke={color.muted} strokeDasharray="5 4" />
        <circle cx={tx} cy={ty} r="4" fill={color.teal} />
        <text x={Math.max(85, tx - 53)} y={Math.min(283, ty + 29)}>Surface return</text>
      </>}
      {!geometry && <text x="170" y="196">Ray misses Earth</text>}
    </svg>
  </figure>;
}

export default function Geometry({ initialView = 'geometry' }) {
  const [preset, setPreset] = useState('sentinel');
  const [altitude, setAltitude] = useState(693);
  const [look, setLook] = useState(35);
  const [bandwidth, setBandwidth] = useState(50);
  const [view, setView] = useState(initialView);
  const geometry = curvedGeometry({ altitude: altitude * 1000, lookDeg: look });
  const slantResolution = slantRangeResolution(bandwidth * 1e6);
  const groundResolution = geometry ? groundRangeResolution(bandwidth * 1e6, geometry.incidenceDeg) : null;
  const rayRows = [
    ['Horizon look', fixed(horizonLookDeg(altitude * 1000), 2) + '°'],
    ['Spherical incidence', geometry ? fixed(geometry.incidenceDeg, 2) + '°' : 'Ray misses Earth'],
    ['Spherical slant range', geometry ? fixed(geometry.slantRange / 1000, 2) + ' km' : 'Unavailable'],
    ['Flat slant range', fixed(altitude / Math.cos(toRadians(look)), 2) + ' km'],
    ['Spherical ground range', geometry ? fixed(geometry.groundRange / 1000, 2) + ' km' : 'Unavailable'],
    ['Round-trip delay', geometry ? fixed(roundTripDelay(geometry.slantRange) * 1000, 3) + ' ms' : 'Unavailable'],
  ];
  const resRows = [
    ['Slant resolution', slantResolution, color.lime],
    ['Ground resolution', groundResolution, color.teal],
    ['Example grid spacing', 10, color.muted],
  ];
  return <Lab frame="Cross-track section · spherical mean Earth, 6,371 km radius · c = 299,792,458 m/s"
    assumptions="Mission settings illustrate geometry. Bandwidths are teaching inputs. The resolution model uses an ideal unweighted spectrum and a locally level surface. Terrain and ellipsoid shape are the main geometry omissions.">
    <div className="sar-controls">
      <Select name="Platform preset" value={preset} options={[
        ['sentinel', 'Sentinel-1 altitude'], ['nisar', 'NISAR altitude'], ['custom', 'Custom airborne start'],
      ]} onChange={next => {
        setPreset(next);
        setAltitude(presets[next].altitude);
        setBandwidth(presets[next].bandwidth);
      }} />
      <Select name="View" value={view} onChange={setView} options={[['geometry', 'Ray geometry'], ['resolution', 'Range resolution']]} />
      <Range name="Altitude" value={altitude} min={1} max={850} unit="km" onChange={value => { setAltitude(value); setPreset('custom'); }} />
      <Range name="Look angle from nadir" value={look} min={0} max={80} unit="°" onChange={setLook} />
      {view === 'resolution' && <Range name="Processed bandwidth" value={bandwidth} min={10} max={100} unit="MHz" onChange={setBandwidth} />}
    </div>
    {view === 'geometry'
      ? <CrossSection altitude={altitude * 1000} look={look} geometry={geometry} />
      : <Strips rows={resRows} max={Math.max(10, groundResolution ?? 0, slantResolution)} unit="m" />}
    <Metrics items={view === 'geometry' ? rayRows.slice(1) : [rayRows[1], ['Ground resolution', fixed(groundResolution, 2, 'Unavailable') + (groundResolution === null ? '' : ' m')]]} />
    <DataTable name="ray and resolution" headers={['Quantity', 'Value']} rows={[
      ...rayRows, ...resRows.map(([name, value]) => [name, value === null ? 'Unavailable' : fixed(value, 3) + ' m']),
    ]} />
  </Lab>;
}
