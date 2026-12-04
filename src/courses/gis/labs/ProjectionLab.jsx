import React, { useState } from 'react';
import { Metrics, color } from '../../../components/lab/PlotKit.jsx';
import { cities, cityPaths, geodesicDistance, indicatrix, project, projections, rhumbDistance } from './projection-model.js';

// Schematic continental silhouettes drawn for the course. Segment sampling
// before projection keeps parallels and meridians curved where appropriate.
const continents = [
  [[-168, 67], [-144, 70], [-123, 72], [-100, 70], [-81, 72], [-63, 59], [-54, 49], [-69, 44], [-82, 30], [-97, 18], [-113, 29], [-125, 50], [-149, 60]],
  [[-81, 9], [-64, 10], [-50, 1], [-35, -7], [-42, -23], [-54, -33], [-68, -55], [-75, -37], [-79, -12]],
  [[-73, 78], [-54, 83], [-23, 77], [-20, 66], [-47, 60], [-59, 66]],
  [[-17, 36], [10, 37], [31, 32], [43, 12], [51, 11], [41, -13], [33, -28], [18, -35], [8, -17], [-8, 4], [-17, 14]],
  [[-10, 36], [-12, 54], [15, 71], [48, 70], [69, 74], [119, 75], [164, 66], [179, 65], [157, 50], [138, 41], [120, 27], [107, 5], [97, 17], [77, 8], [64, 25], [51, 25], [39, 38], [23, 41]],
  [[113, -21], [129, -13], [144, -14], [153, -25], [147, -40], [129, -32], [115, -35]],
];
const latitudes = [-75, -60, -30, 0, 30, 60, 75];
const meridians = [-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150];
const axis = length => Array.from({ length }, (_, i) => i);
const grid = [
  ...latitudes.map(lat => axis(73).map(i => [-180 + i * 5, lat])),
  ...meridians.map(lon => axis(35).map(i => [lon, -85 + i * 5])),
];

function segments(vertices) {
  return vertices.flatMap(([lon, lat], i) => {
    const [nextLon, nextLat] = vertices[(i + 1) % vertices.length];
    return axis(8).map(j => [lon + j / 8 * (nextLon - lon), lat + j / 8 * (nextLat - lat)]);
  });
}

function mapCoordinates(projection) {
  const points = grid.flat().map(([lon, lat]) => project(projection, lon, lat));
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(612 / (Math.max(...xs) - Math.min(...xs)), 390 / (Math.max(...ys) - Math.min(...ys)));
  return ([x, y]) => [320 + (x - midX) * scale, 205 - (y - midY) * scale];
}

function CitySelect({ label, index, onChange }) {
  return <label className="lab-control">{label}
    <select value={index} onChange={event => onChange(Number(event.target.value))}>
      {cities.map(({ name }, i) => <option key={name} value={i}>{name}</option>)}
    </select>
  </label>;
}

export default function ProjectionLab() {
  const [projection, setProjection] = useState('mercator');
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(3);
  const [selectFrom, setSelectFrom] = useState(true);
  const from = cities[first];
  const to = cities[second];
  const { greatCircle, rhumb } = cityPaths(from, to);
  const screen = mapCoordinates(projection);
  const positions = coordinates => coordinates.map(([lon, lat]) => screen(project(projection, lon, lat)).join(',')).join(' ');
  const distance = geodesicDistance(from, to);
  const p1 = project(projection, from.lon, from.lat);
  const p2 = project(projection, to.lon, to.lat);
  const chord = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const km = value => value === null ? 'Unavailable' : (value / 1000).toFixed(1) + ' km';

  return <div className="extra-lab">
    <div className="lab-controls">
      <label className="lab-control">Projection
        <select value={projection} onChange={event => setProjection(event.target.value)}>
          {Object.entries(projections).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
        </select>
      </label>
      <CitySelect label="From city" index={first} onChange={setFirst} />
      <CitySelect label="To city" index={second} onChange={setSecond} />
    </div>
    <figure className="lab-figure extra-plot">
      <svg viewBox="0 0 640 410" style={{ width: '100%', display: 'block' }} role="group"
        aria-label="Schematic world map with projection indicatrices and two city paths">
        {grid.map((line, i) => <polyline key={i} points={positions(line)} fill="none" className="gridline" />)}
        {continents.map((polygon, i) => <polygon key={i} points={positions(segments(polygon))}
          fill="var(--surface-muted)" stroke="var(--muted)" strokeWidth=".9" />)}
        {[-60, -30, 0, 30, 60].flatMap(lat => [-140, -70, 0, 70, 140].map(lon => {
          const [x, y] = project(projection, lon, lat);
          const { east, north } = indicatrix(projection, lon, lat);
          const points = axis(48).map(i => {
            const angle = i / 48 * 2 * Math.PI;
            return screen([x, y].map((value, j) => value + 400000 * (east[j] * Math.cos(angle) + north[j] * Math.sin(angle)))).join(',');
          });
          return <polygon key={lon + ':' + lat} points={points.join(' ')} fill="none" stroke={color.teal} strokeWidth="1.4" />;
        }))}
        <polyline points={positions(greatCircle)} fill="none" stroke={color.amber} strokeWidth="2.5" />
        <polyline points={positions(rhumb)} fill="none" stroke={color.blue} strokeWidth="2.5" strokeDasharray="4 3" />
        {cities.map(({ name, lon, lat }, i) => {
          const [x, y] = screen(project(projection, lon, lat));
          const selected = i === first || i === second;
          function choose() {
            if (selectFrom) setFirst(i);
            else setSecond(i);
            setSelectFrom(!selectFrom);
          }
          return <circle key={name} cx={x} cy={y} r={selected ? 5 : 3.5} fill={selected ? color.amber : 'var(--text)'}
            stroke="var(--plot)" role="button" tabIndex={0} aria-label={'Choose ' + name + ' as ' + (selectFrom ? 'origin' : 'destination')}
            style={{ cursor: 'pointer' }} onClick={choose}
            onKeyDown={event => {
              if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); choose(); }
            }}><title>{name}</title></circle>;
        })}
      </svg>
      <figcaption>Solid route shows the spherical great circle for display. Dashed route shows the spherical rhumb line. Ellipses show local ground-circle distortion. Map picks alternate origin and destination.</figcaption>
    </figure>
    <Metrics items={[
      ['WGS84 geodesic', km(distance)],
      ['Spherical rhumb line', km(rhumbDistance(from, to))],
      ['Projected chord', km(chord)],
      ['Chord vs. geodesic', distance ? ((chord / distance - 1) * 100).toFixed(1) + '%' : 'Undefined'],
      ['Area scale on equator', indicatrix(projection, -96, 0).areaScale.toFixed(3) + '×'],
      ['Area scale at 60° N', indicatrix(projection, -96, 60).areaScale.toFixed(3) + '×'],
    ]} />
  </div>;
}
