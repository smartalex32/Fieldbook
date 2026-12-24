import React, { useMemo, useState } from 'react';
import { Arrow, c, ControlGroup, Drawing, Key, Lab, Legend, Mark, Metrics, PlotStage, Select, show, Slider, StagePair, tone } from './LabParts.jsx';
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
const axis = length => Array.from({ length }, (_, i) => i);
const grid = [
  ...[-75, -60, -30, 0, 30, 60, 75].map(lat => axis(73).map(i => [-180 + i * 5, lat])),
  ...[-150, -120, -90, -60, -30, 0, 30, 60, 90, 120, 150].map(lon => axis(35).map(i => [lon, -85 + i * 5])),
];
const testLongitude = -96;
const patchMetres = 400000;
const km = value => value === null ? 'Unavailable' : show(value / 1000, 1, 'km');
const pathOf = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

function segments(vertices) {
  return vertices.flatMap(([lon, lat], i) => {
    const [nextLon, nextLat] = vertices[(i + 1) % vertices.length];
    return axis(8).map(j => [lon + j / 8 * (nextLon - lon), lat + j / 8 * (nextLat - lat)]);
  });
}

function mapCoordinates(projection) {
  const points = grid.flat().map(([lon, lat]) => project(projection, lon, lat));
  const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
  const midX = (Math.min(...xs) + Math.max(...xs)) / 2;
  const midY = (Math.min(...ys) + Math.max(...ys)) / 2;
  const scale = Math.min(612 / (Math.max(...xs) - Math.min(...xs)), 390 / (Math.max(...ys) - Math.min(...ys)));
  return ([x, y]) => [320 + (x - midX) * scale, 205 - (y - midY) * scale];
}

function patch(projection, lon, lat, screen) {
  const [x, y] = project(projection, lon, lat); const { east, north } = indicatrix(projection, lon, lat);
  return pathOf(axis(48).map(i => { const angle = i / 24 * Math.PI; return screen([x, y].map((value, j) => value + patchMetres * (east[j] * Math.cos(angle) + north[j] * Math.sin(angle)))); })) + 'Z';
}

/** Area around a city that takes its clicks. It ends halfway to each neighbour, so two close dots never cover each other. */
function touchArea([x, y], others) {
  return pathOf(axis(72).map(k => {
    const [ux, uy] = [Math.cos(k * Math.PI / 36), Math.sin(k * Math.PI / 36)];
    const reach = others.reduce((least, [u, v]) => {
      const [dx, dy] = [u - x, v - y]; const towards = dx * ux + dy * uy;
      return towards > 0 ? Math.min(least, (dx * dx + dy * dy) / (2 * towards)) : least;
    }, 26);
    return [x + ux * reach, y + uy * reach];
  })) + 'Z';
}

/** World map. The dots choose cities, and the filled ellipse is the test circle. */
function World({ projection, from, to, latitude, picking, onPick }) {
  const screen = useMemo(() => mapCoordinates(projection), [projection]);
  const place = points => pathOf(points.map(([lon, lat]) => screen(project(projection, lon, lat))));
  const { greatCircle, rhumb } = cityPaths(cities[from], cities[to]);
  const places = cities.map(({ lon, lat }) => screen(project(projection, lon, lat)));
  return <figure className="lab-figure system-drawing"><svg viewBox="0 0 640 410" style={{ width: '100%', display: 'block' }} role="group" aria-label={`${projections[projection]} world map with ground circles and the route from ${cities[from].name} to ${cities[to].name}`}>
    {grid.map((line, i) => <path key={i} d={place(line)} fill="none" stroke={c.grid} strokeWidth="1.2" />)}
    {continents.map((polygon, i) => <path key={i} d={place(segments(polygon)) + 'Z'} fill={c.surfaceMuted} stroke={tone.frame} strokeWidth="1" />)}
    {[-60, -30, 0, 30, 60].flatMap(lat => [-140, -70, 0, 70, 140].map(lon => <path key={lon + ':' + lat} d={patch(projection, lon, lat, screen)} fill="none" stroke={tone.land} strokeWidth="2" />))}
    <path d={patch(projection, testLongitude, latitude, screen)} fill={tone.land} fillOpacity=".5" stroke={tone.land} strokeWidth="3" />
    <path d={place(greatCircle)} fill="none" stroke={tone.signal} strokeWidth="3.4" /><path d={place(rhumb)} fill="none" stroke={tone.object} strokeWidth="3" strokeDasharray="7 5" />
    {cities.map(({ name }, i) => { const [x, y] = places[i]; const selected = i === from || i === to;
      return <g key={name}><circle cx={x} cy={y} r={selected ? 5.5 : 4} fill={selected ? c.ink : c.plot} stroke={selected ? c.plot : c.ink} strokeWidth="1.8" /><path d={touchArea([x, y], places.filter((_, j) => j !== i))} fill="transparent" role="button" tabIndex={0} aria-label={`Choose ${name} as ${picking}`} style={{ cursor: 'pointer' }} onClick={() => onPick(i)}
        onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPick(i); } }}><title>{name}</title></path></g>; })}
  </svg></figure>;
}

/** The same small ground circle before and after projection, on one scale. */
function CirclePair({ projection, latitude }) {
  const { east, north, areaScale } = indicatrix(projection, testLongitude, latitude); const r = 17;
  return <Drawing height={222} maxWidth={420} label={`A ground circle at ${latitude} degrees north becomes an ellipse with ${show(areaScale, 2)} times its area.`}>{width => { const [x0, x1, y] = [width * 0.17, width * 0.65, 110];
    const tip = (e, n) => [x1 + r * (east[0] * e + north[0] * n), y - r * (east[1] * e + north[1] * n)]; const [a, b] = [tip(1, 0), tip(0, 1)];
    return <><Mark x={x0} y={20}>ground</Mark><Mark x={x1} y={20}>map</Mark><circle cx={x0} cy={y} r={r} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2.2" /><Arrow x1={x0} y1={y} x2={x0 + r} y2={y} color={tone.signal} /><Arrow x1={x0} y1={y} x2={x0} y2={y - r} color={tone.object} />
      <Arrow x1={x0 + r + 6} y1={y} x2={x0 + r + 24} y2={y} color={tone.frame} /><path d={pathOf(axis(48).map(i => tip(Math.cos(i * Math.PI / 24), Math.sin(i * Math.PI / 24)))) + 'Z'} fill={tone.land} fillOpacity=".25" stroke={tone.land} strokeWidth="2.4" /><Arrow x1={x1} y1={y} x2={a[0]} y2={a[1]} color={tone.signal} width={2.6} /><Arrow x1={x1} y1={y} x2={b[0]} y2={b[1]} color={tone.object} width={2.6} />
      <Mark x={width / 2} y={194} color={tone.signal}>{`east arrow × ${show(Math.hypot(...east), 2)}`}</Mark><Mark x={width / 2} y={213} color={tone.object}>{`north arrow × ${show(Math.hypot(...north), 2)}`}</Mark></>; }}</Drawing>;
}

/** Close view of the route on the flat map, with the straight chord between the two dots. */
function Route({ projection, from, to }) {
  if (from === to) return <Drawing height={222} maxWidth={420} label="Both ends are the same city.">{width => <Mark x={width / 2} y={110}>Choose two different cities.</Mark>}</Drawing>;
  const { greatCircle, rhumb } = cityPaths(cities[from], cities[to]); const flat = points => points.map(([lon, lat]) => project(projection, lon, lat));
  const [solid, dashed] = [flat(greatCircle), flat(rhumb)]; const all = [...solid, ...dashed]; const [xs, ys] = [all.map(p => p[0]), all.map(p => p[1])];
  const [left, right, low, high] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return <Drawing height={222} maxWidth={420} label={`Route from ${cities[from].name} to ${cities[to].name} on the ${projections[projection]} map.`}>{width => {
    const scale = Math.min((width - 90) / Math.max(right - left, 1), 126 / Math.max(high - low, 1)); const at = ([x, y]) => [width / 2 + (x - (left + right) / 2) * scale, 111 - (y - (low + high) / 2) * scale];
    const ends = [solid[0], solid.at(-1)].map(at); const northFirst = ends[0][1] < ends[1][1];
    return <><path d={pathOf(dashed.map(at))} fill="none" stroke={tone.object} strokeWidth="3" strokeDasharray="8 5" /><path d={pathOf(solid.map(at))} fill="none" stroke={tone.signal} strokeWidth="3" /><path d={pathOf(ends)} fill="none" stroke={c.ink} strokeWidth="1.8" strokeDasharray="2 5" />
      {ends.map(([x, y], i) => { const above = (i === 0) === northFirst; return <g key={i}><circle cx={x} cy={y} r="5" fill={c.ink} /><Mark x={Math.min(width - 40, Math.max(40, x))} y={above ? y - 14 : y + 24}>{cities[i ? to : from].name}</Mark></g>; })}</>; }}</Drawing>;
}

export default function ProjectionLab() {
  const [projection, setProjection] = useState('mercator');
  const [first, setFirst] = useState(0);
  const [second, setSecond] = useState(3);
  const [latitude, setLatitude] = useState(60);
  const [selectFrom, setSelectFrom] = useState(true);
  const [from, to] = [cities[first], cities[second]];
  const distance = geodesicDistance(from, to);
  const [p1, p2] = [from, to].map(({ lon, lat }) => project(projection, lon, lat));
  const chord = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
  const cityOptions = cities.map(({ name }, i) => [i, name]);
  function pick(i) { (selectFrom ? setFirst : setSecond)(i); setSelectFrom(!selectFrom); }
  return <Lab caption="Every green shape starts as a circle of the same size on the ground. The filled one is the test circle, and it is enlarged below. You can also choose cities with the dots on the map, or in the lists below. The dots set the start and the destination in turn.">
    <Select name="Projection" value={projection} onChange={setProjection} options={Object.entries(projections)} />
    <PlotStage formula={projections[projection]}><World projection={projection} from={first} to={second} latitude={latitude} picking={selectFrom ? 'origin' : 'destination'} onPick={pick} /></PlotStage>
    <StagePair>
      <PlotStage formula={`Test circle at ${latitude}° N`} status={`area × ${show(indicatrix(projection, testLongitude, latitude).areaScale, 2)}`}><CirclePair projection={projection} latitude={latitude} /></PlotStage>
      <PlotStage formula="The route, closer"><Route projection={projection} from={first} to={second} /><Key><Legend items={[['Shortest path', tone.signal], ['Constant bearing', tone.object, 'dashed'], ['Straight on the map', c.ink, 'dotted']]} /></Key></PlotStage>
    </StagePair>
    <ControlGroup title="Test circle"><Slider name="Latitude" value={latitude} min={0} max={75} step={5} format={value => `${value}° N`} onChange={setLatitude} /></ControlGroup>
    <ControlGroup title="Route">
      <Select name="From city" value={first} onChange={value => setFirst(Number(value))} options={cityOptions} />
      <Select name="To city" value={second} onChange={value => setSecond(Number(value))} options={cityOptions} />
    </ControlGroup>
    <Metrics items={[
      ['Area scale on equator', show(indicatrix(projection, testLongitude, 0).areaScale, 3, '×')], ...(latitude ? [[`Area scale at ${latitude}° N`, show(indicatrix(projection, testLongitude, latitude).areaScale, 3, '×')]] : []),
      ['WGS84 geodesic', km(distance)], ['WGS84 rhumb line', km(rhumbDistance(from, to))], ['Projected chord', km(chord)],
      ['Chord vs. geodesic', distance ? show((chord / distance - 1) * 100, 1, '%') : 'Undefined'],
    ]} />
  </Lab>;
}
