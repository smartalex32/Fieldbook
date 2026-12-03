import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color, fixed } from '../../../components/lab/PlotKit.jsx';
import { conicState, EARTH_RADIUS, maximumDrawnAnomaly, MU, norm, orbitPath, period, projectOrbit, RAD, specificEnergy } from './orbit-model.js';

const degrees = value => value + '°';
const km = value => value.toLocaleString('en-GB') + ' km';

export default function OrbitElementsLab({ spatial = true }) {
  const [periapsis, setPeriapsis] = useState(7000);
  const [eccentricity, setEccentricity] = useState(0.2);
  const [inclination, setInclination] = useState(55);
  const [raan, setRaan] = useState(35);
  const [argument, setArgument] = useState(25);
  const [phase, setPhase] = useState(45);
  const [azimuth, setAzimuth] = useState(220);
  const [elevation, setElevation] = useState(30);
  const elements = {
    periapsis: periapsis * 1000,
    eccentricity,
    inclination: spatial ? inclination * RAD : 0,
    raan: spatial ? raan * RAD : 0,
    argument: spatial ? argument * RAD : 0,
  };
  const maxPhase = Math.floor(maximumDrawnAnomaly(eccentricity) / RAD + 1e-10);
  const displayedPhase = Math.max(-maxPhase, Math.min(maxPhase, phase));
  const track = orbitPath(elements);
  const { position, velocity } = conicState(elements, displayedPhase * RAD);
  const limit = 1.08 * Math.max(...track.map(norm)) / 1000;
  const earthRadiusKm = EARTH_RADIUS / 1000;
  const domain = [-limit, limit];
  const ticks = [-1, 0, 1].map(sign => sign * Math.floor(limit / 1000) * 1000);
  const projection = vector => spatial ? projectOrbit(vector, azimuth * RAD, elevation * RAD) : vector;
  const category = eccentricity === 0 ? 'Circular'
    : eccentricity < 1 ? 'Elliptic' : eccentricity === 1 ? 'Parabolic' : 'Hyperbolic';
  const semimajor = elements.periapsis / (1 - eccentricity);

  return <div className="extra-lab">
    <div className="lab-controls">
      <Slider name="Periapsis radius" value={periapsis} min={6500} max={14000} step={100} format={km} onChange={setPeriapsis} />
      <Slider name="Eccentricity" value={eccentricity} min={0} max={1.6} step={0.01} format={value => fixed(value, 2)} onChange={setEccentricity} />
      {spatial && <>
        <Slider name="Inclination" value={inclination} min={0} max={180} format={degrees} onChange={setInclination} />
        <Slider name="RAAN" value={raan} min={0} max={360} format={degrees} onChange={setRaan} />
        <Slider name="Argument of periapsis" value={argument} min={0} max={360} format={degrees} onChange={setArgument} />
      </>}
      <Slider name="True anomaly" value={displayedPhase} min={-maxPhase} max={maxPhase} format={degrees} onChange={setPhase} />
      {spatial && <>
        <Slider name="Camera azimuth" value={azimuth} min={0} max={360} format={degrees} onChange={setAzimuth} />
        <Slider name="Camera elevation" value={elevation} min={-90} max={90} format={degrees} onChange={setElevation} />
      </>}
    </div>
    <Axes label={spatial ? 'Three-dimensional Earth orbit in an orthographic view' : 'Two-dimensional orbit path with Earth at the attracting focus'}
      xLabel={spatial ? 'Screen horizontal (km)' : 'Perifocal x (km)'}
      yLabel={spatial ? 'Screen vertical (km)' : 'Perifocal y (km)'}
      xTicks={ticks} yTicks={ticks} xDomain={domain} yDomain={domain} square>
      {(x, y) => {
        const point = vector => {
          const [horizontal, vertical] = projection(vector);
          return [x(horizontal / 1000), y(vertical / 1000)];
        };
        const [px, py] = point(position);
        const [nodeX, nodeY] = point([750 * limit * Math.cos(elements.raan), 750 * limit * Math.sin(elements.raan), 0]);
        const equator = Array.from({ length: 97 }, (_, index) => {
          const angle = index * Math.PI / 48;
          return point([750 * limit * Math.cos(angle), 750 * limit * Math.sin(angle), 0]);
        }).join(' ');
        return <>
          {spatial && <polyline points={equator} fill="none" stroke={color.muted} strokeDasharray="3 4" />}
          <circle cx={x(0)} cy={y(0)} r={x(earthRadiusKm) - x(0)} fill="var(--surface-muted)" stroke={color.teal} />
          {spatial && inclination > 0 && inclination < 180 &&
            <line x1={x(0)} y1={y(0)} x2={nodeX} y2={nodeY} stroke={color.blue} strokeDasharray="5 3" strokeWidth="1.6" />}
          <polyline points={track.map(point).join(' ')} fill="none" stroke={color.lime} strokeWidth="2" />
          <circle cx={px} cy={py} r="4" fill={color.lime} stroke="var(--plot)" strokeWidth="1.5" />
        </>;
      }}
    </Axes>
    <Legend items={[
      ['Conic and current position', color.lime], ['Earth', color.teal],
      ...(spatial ? [['Reference plane', color.muted], ['Ascending node direction (if defined)', color.blue]] : []),
    ]} />
    <Metrics items={[
      ['Conic', category],
      ['Radius', km(Math.round(norm(position) / 1000))],
      ['Speed', fixed(norm(velocity) / 1000, 3) + ' km/s'],
      ['Specific energy', fixed(specificEnergy({ position, velocity }) / 1e6, 2) + ' MJ/kg'],
      eccentricity < 1
        ? ['Apoapsis radius', km(Math.round(semimajor * (1 + eccentricity) / 1000))]
        : ['Drawing limit', km(4 * periapsis)],
      ['Period', eccentricity < 1 ? fixed(period(semimajor) / 60) + ' min' : 'Open path'],
      ['Escape speed here', fixed(Math.sqrt(2 * MU / norm(position)) / 1000, 3) + ' km/s'],
      ['Inertial position x, y, z', position.map(value => fixed(value / 1000, 1)).join(', ') + ' km'],
      ['Inertial velocity x, y, z', velocity.map(value => fixed(value / 1000, 3)).join(', ') + ' km/s'],
    ]} />
    {eccentricity >= 1 && <p className="lab-caption">Open paths extend beyond the plot and have no apoapsis. A rounded energy of 0.00 MJ/kg at the parabolic threshold represents zero.</p>}
  </div>;
}
