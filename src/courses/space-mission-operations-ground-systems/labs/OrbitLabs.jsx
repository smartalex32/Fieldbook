import { Cap } from '../figures/Visibility.jsx';
import { Drawing } from '../../../components/lab/LabParts.jsx';
import React, { useId, useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import { PlaybackBar, PlotStage, usePlayback } from '../../../components/lab/LabBench.jsx';
import {
  contactPlan, EARTH_RADIUS_KM, findPasses, footprint, groundTrack, larkspurLink, larkspurOrbit,
  look, orbitalPeriod, passLinkProfile, stations, subSatellitePoint, trackShift,
} from './models.js';
import {
  axis, clockTime, Controls, danger, grid, ink, Ledger, muted, niceTicks, OpsLab, plotFill, Scope,
  secondary, SectionPlot, Select, signal, T, textWidth, trace, wave,
} from './LabParts.jsx';

const stationOptions = Object.values(stations).map(({ id, name }) => [id, name]);
const networkOptions = [['all', 'All three stations'], ...stationOptions];
const degrees = value => value + '°';
const km = value => value + ' km';
const rad = angle => angle * Math.PI / 180;
const deg = angle => angle * 180 / Math.PI;
const earthRadius = EARTH_RADIUS_KM.toLocaleString('en-GB', { maximumFractionDigits: 3 });

// Coarse continental outlines (longitude, latitude) for orientation only.
const continents = [
  [[-167, 65], [-156, 71], [-130, 70], [-110, 73], [-85, 70], [-80, 63], [-94, 58], [-78, 55], [-62, 58], [-55, 52], [-66, 45],
    [-70, 41], [-76, 35], [-81, 31], [-80, 25], [-84, 30], [-90, 29], [-97, 27], [-97, 22], [-92, 18], [-87, 21], [-88, 16],
    [-83, 10], [-78, 8], [-80, 7], [-85, 10], [-92, 14], [-105, 20], [-110, 23], [-112, 29], [-117, 32], [-124, 40], [-124, 48],
    [-130, 55], [-140, 60], [-152, 58], [-158, 56], [-165, 60]],
  [[-73, 78], [-60, 82], [-30, 83], [-20, 78], [-22, 70], [-40, 65], [-50, 62], [-55, 68]],
  [[-77, 8], [-60, 10], [-50, 0], [-35, -5], [-39, -15], [-48, -26], [-58, -38], [-65, -42], [-68, -52], [-72, -50], [-74, -40],
    [-71, -30], [-70, -18], [-76, -13], [-81, -5], [-80, 0]],
  [[-17, 21], [-10, 30], [-6, 36], [10, 37], [20, 32], [32, 31], [35, 28], [43, 12], [51, 12], [40, -2], [40, -15], [35, -24],
    [27, -34], [18, -34], [12, -17], [9, -1], [9, 4], [-8, 5], [-17, 14]],
  [[-10, 36], [-9, 43], [-2, 44], [-5, 48], [3, 51], [8, 54], [10, 58], [5, 62], [15, 69], [25, 71], [40, 68], [60, 70], [80, 73],
    [100, 77], [120, 73], [140, 72], [160, 70], [180, 68], [180, 65], [170, 60], [160, 59], [155, 53], [140, 53], [135, 43],
    [127, 39], [122, 40], [121, 31], [117, 24], [108, 21], [106, 11], [100, 13], [103, 1], [98, 8], [93, 20], [88, 22], [80, 15],
    [77, 8], [72, 20], [66, 25], [57, 25], [50, 30], [48, 29], [52, 24], [59, 22], [52, 16], [43, 13], [39, 21], [34, 31],
    [36, 36], [27, 37], [26, 41], [22, 37], [20, 40], [14, 45], [18, 40], [16, 38], [12, 44], [8, 44], [3, 43], [-1, 37]],
  [[114, -22], [122, -18], [130, -12], [137, -12], [137, -16], [142, -11], [146, -19], [153, -26], [150, -37], [141, -38],
    [135, -35], [129, -32], [115, -34]],
  [[-180, -84], [-150, -78], [-100, -73], [-70, -66], [-60, -75], [-30, -78], [0, -70], [40, -68], [80, -67], [120, -66],
    [160, -70], [180, -78], [180, -90], [-180, -90]],
];

function centralAngle(a, b) {
  const cosine = Math.sin(rad(a.latDeg)) * Math.sin(rad(b.latDeg))
    + Math.cos(rad(a.latDeg)) * Math.cos(rad(b.latDeg)) * Math.cos(rad(a.lonDeg - b.lonDeg));
  return deg(Math.acos(Math.min(1, Math.max(-1, cosine))));
}

/** Footprint edge with unwrapped longitude, plus which pole (if any) lies inside the footprint. */
function footprintShape(station, angle) {
  const lat = rad(station.latDeg);
  const radius = rad(angle);
  const points = [];
  let previous = null;
  for (let bearing = 0; bearing <= 360; bearing += 3) {
    const b = rad(bearing);
    const targetLat = Math.asin(Math.sin(lat) * Math.cos(radius) + Math.cos(lat) * Math.sin(radius) * Math.cos(b));
    let relative = deg(Math.atan2(Math.sin(b) * Math.sin(radius) * Math.cos(lat), Math.cos(radius) - Math.sin(lat) * Math.sin(targetLat)));
    if (previous !== null) {
      while (relative - previous > 180) relative -= 360;
      while (relative - previous < -180) relative += 360;
    }
    previous = relative;
    points.push([station.lonDeg + relative, deg(targetLat)]);
  }
  const pole = angle > 90 - station.latDeg ? 1 : angle > 90 + station.latDeg ? -1 : 0;
  return { points, pole };
}

function mapFrame(width) {
  const left = 40;
  const top = 10;
  const right = width - 21;
  const mapW = right - left;
  const mapH = Math.round(mapW / 2);
  const bottom = top + mapH;
  return {
    left, right, top, bottom, height: bottom + 42,
    x: lon => left + (lon + 180) * mapW / 360,
    y: lat => top + (90 - lat) * mapH / 180,
  };
}

function TrackMap({ segments, station, angle, spacecraft, inView }) {
  const clip = useId();
  return <SectionPlot label={station.name + ' on a latitude-longitude map with the ground track, the visibility footprint at the elevation mask, highlighted access arcs and the live spacecraft position'}
    height={width => mapFrame(width).height}>
    {width => {
      const frame = mapFrame(width);
      const { x, y, left, right, top, bottom } = frame;
      const lonStep = (right - left) / 6 >= 46 ? 60 : 90;
      const lonTicks = [];
      for (let lon = -180; lon <= 180; lon += lonStep) lonTicks.push(lon);
      const path = points => points.map(([lon, lat], index) => (index ? 'L' : 'M') + x(lon).toFixed(1) + ' ' + y(lat).toFixed(1)).join('');
      const shape = angle > 0.2 ? footprintShape(station, angle) : null;
      const area = shape && path(shape.pole
        ? [...shape.points, [shape.points.at(-1)[0], 90 * shape.pole], [shape.points[0][0], 90 * shape.pole]]
        : shape.points) + 'Z';
      const edge = shape && (path(shape.points) + (shape.pole ? '' : 'Z'));
      const shift = lon => `translate(${(x(lon) - x(0)).toFixed(1)} 0)`;
      const trackPath = segments.map(points => points.map((point, index) =>
        (index ? 'L' : 'M') + x(point.lonDeg).toFixed(1) + ' ' + y(point.latDeg).toFixed(1)).join('')).join('');
      const access = segments.flatMap(points => {
        const runs = [];
        let run = [];
        for (const point of points) {
          if (centralAngle(point, station) <= angle) run.push(point);
          else if (run.length) { runs.push(run); run = []; }
        }
        if (run.length) runs.push(run);
        return runs.filter(item => item.length > 1);
      });
      const accessPath = access.map(points => points.map((point, index) =>
        (index ? 'L' : 'M') + x(point.lonDeg).toFixed(1) + ' ' + y(point.latDeg).toFixed(1)).join('')).join('');
      const sx = x(station.lonDeg);
      const sy = y(station.latDeg);
      const craftX = x(spacecraft.lonDeg);
      const craftY = y(spacecraft.latDeg);
      return <>
        <defs>
          <clipPath id={clip}><rect x={left} y={top} width={right - left} height={bottom - top} /></clipPath>
        </defs>
        <rect x={left} y={top} width={right - left} height={bottom - top} fill={plotFill} />
        <g clipPath={`url(#${clip})`}>
          {continents.map((outline, index) => <path key={index} d={path(outline) + 'Z'} fill={ink} fillOpacity=".055"
            stroke={muted} strokeOpacity=".4" strokeWidth=".8" strokeLinejoin="round" />)}
          <g stroke={grid} strokeWidth="1">
            {[-60, -30, 30, 60].map(lat => <line key={lat} x1={left} x2={right} y1={y(lat)} y2={y(lat)} />)}
            {lonTicks.filter(lon => lon !== 0).map(lon => <line key={lon} x1={x(lon)} x2={x(lon)} y1={top} y2={bottom} />)}
          </g>
          <g stroke={axis} strokeWidth="1">
            <line x1={left} x2={right} y1={y(0)} y2={y(0)} />
            <line x1={x(0)} x2={x(0)} y1={top} y2={bottom} />
          </g>
          {shape && [-360, 0, 360].map(offset => <g key={offset} transform={shift(offset)}>
            <path d={area} fill={signal} fillOpacity=".14" stroke="none" />
            <path d={edge} fill="none" stroke={signal} strokeWidth="1.6" strokeLinejoin="round" />
          </g>)}
          <path d={trackPath} fill="none" stroke={wave} strokeWidth="1.6" strokeLinejoin="round" />
          <path d={accessPath} fill="none" stroke={secondary} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          {inView && <line x1={sx} y1={sy} x2={craftX} y2={craftY} stroke={secondary} strokeWidth="1.5" strokeDasharray="4 3" />}
          <circle cx={craftX} cy={craftY} r="9" fill={inView ? secondary : wave} fillOpacity=".18" />
          <circle cx={craftX} cy={craftY} r="4.5" fill={inView ? secondary : wave} stroke={plotFill} strokeWidth="2" />
        </g>
        <rect x={left} y={top} width={right - left} height={bottom - top} fill="none" stroke={axis} />
        <rect x={sx - 4.5} y={sy - 4.5} width="9" height="9" fill={ink} stroke={plotFill} strokeWidth="2"  />
        {lonTicks.map(lon => <T key={lon} x={x(lon)} y={bottom + 16} anchor="middle">{lon}°</T>)}
        {[-60, -30, 0, 30, 60].map(lat => <T key={lat} x={left - 6} y={y(lat) + 4} anchor="end">{lat}°</T>)}
        <T x={(left + right) / 2} y={bottom + 34} anchor="middle" tone={ink} weight={600} size={10.5}>Longitude · east positive</T>
      </>;
    }}
  </SectionPlot>;
}

export function GroundTrackLab({ initialAltitude, initialInclination, initialOrbits, initialMask, initialStation }) {
  const [altitudeKm, setAltitude] = useState(initialAltitude);
  const [inclinationDeg, setInclination] = useState(initialInclination);
  const [orbits, setOrbits] = useState(initialOrbits);
  const [maskDeg, setMask] = useState(initialMask);
  const [stationId, setStation] = useState(initialStation);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const period = orbitalPeriod(altitudeKm);
  const total = orbits * period;
  const edge = footprint(altitudeKm, maskDeg);
  const station = stations[stationId];
  const orbit = useMemo(() => ({ ...larkspurOrbit, altitudeKm, inclinationDeg }), [altitudeKm, inclinationDeg]);
  const segments = useMemo(() => groundTrack({ orbit, hours: orbits * period / 3600, stepS: period / 160 }), [orbit, orbits, period]);
  usePlayback({ playing, onTick: dt => setTime(value => (Math.min(value, total) + dt * period / 8) % total) });
  const now = Math.min(time, total);
  const spacecraft = subSatellitePoint(now, orbit);
  const { elevationDeg } = look(now, station, orbit);
  const inView = maskDeg < 90 && elevationDeg >= maskDeg;
  const accessPoints = segments.flat().filter(point => centralAngle(point, station) <= edge.centralAngleDeg).length;
  const accessFraction = accessPoints / Math.max(1, segments.flat().length);
  return <OpsLab>
    <PlotStage formula="Ground track and footprint" status={inView ? `${station.name} in view · ${fixed(elevationDeg, 0)}°` : `${station.name} out of view`}
      tone={inView ? 'success' : 'primary'}
      captionLeft={`T+${clockTime(now)} · ${fixed(spacecraft.latDeg, 1)}°, ${fixed(spacecraft.lonDeg, 1)}°`}
      captionRight={`${fixed(accessFraction * 100, 1)}% of track inside footprint`}>
      <TrackMap segments={segments} station={station} angle={edge.centralAngleDeg} spacecraft={spacecraft} inView={inView} />
      <Drawing height={270} maxWidth={430} label="Earth section with the station at the top and the spacecraft at its current angular distance">
        {width => <Cap width={width} angle={edge.centralAngleDeg} altitude={altitudeKm} separation={centralAngle(spacecraft, station)} />}
      </Drawing>
    </PlotStage>
    <PlaybackBar playing={playing} onTogglePlay={() => setPlaying(value => !value)}
      onStep={() => { setPlaying(false); setTime(value => (Math.min(value,total) + period / 24) % total); }}
      onReset={() => { setPlaying(false); setTime(0); }} stepLabel="Step 1/24 lap"
      readout={`Orbit ${Math.min(orbits, Math.floor(now / period) + 1)} of ${orbits} · elevation ${fixed(elevationDeg, 1)}°`} />
    <Legend items={[[`${station.name} station`, ink, 'square'], ['Model ground track', wave], ['Access arc inside footprint', secondary],
      ['Footprint at elevation mask', signal, 'band']]} />
    <Controls>
      <Slider name="Elapsed seconds" min={0} max={Math.round(total)} value={Math.round(now)} format={() => clockTime(now)} onChange={value=>{setPlaying(false);setTime(Math.min(value,total));}} />
      <Slider name="Orbit altitude (km)" min={400} max={1200} step={25} value={altitudeKm} format={km} onChange={value=>{setTime(0);setAltitude(value);}} />
      <Slider name="Orbit inclination (°)" min={0} max={180} step={0.1} value={inclinationDeg} format={degrees} onChange={setInclination} />
      <Slider name="Orbits shown" min={1} max={6} value={orbits} onChange={value=>{setTime(0);setOrbits(value);}} />
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={setMask} />
      <Select name="Station" options={stationOptions} value={stationId} onChange={setStation} />
    </Controls>
    <Metrics items={[
      ['Model orbital period', fixed(period / 60, 2) + ' min', 'primary'],
      ['Model westward shift', fixed(trackShift(altitudeKm).degrees, 2) + '° per orbit'],
      ['Model footprint radius', fixed(edge.groundRadiusKm, 0) + ' km on surface', 'signal'],
      ['Model range at mask', fixed(edge.slantRangeKm, 0) + ' km'],
    ]} />
    <Scope>Given altitude and station coordinates · Model circular orbit and spherical Earth, with fixed node drift · Decision station elevation mask.</Scope>
    <p className="lab-caption">The section keeps the station at the top. The blue point follows the angular distance to the spacecraft on one side, regardless of compass direction. The orange arc is the footprint. The map shows longitude horizontally and latitude vertically, with coarse coastlines for orientation. The teaching sphere uses a radius of {earthRadius} km. At a 90° mask the footprint reduces to the station point. The fixed node drift is a teaching input for all settings.</p>
    <Ledger label="Inspect ground-track coordinates" columns={['Elapsed time', 'Latitude (°)', 'Longitude (°)']}
      rows={segments.flat().filter((_, index) => index % 16 === 0).map(point =>
        [clockTime(point.t), fixed(point.latDeg, 2), fixed(point.lonDeg, 2)])} />
  </OpsLab>;
}

function longestGap(passes, durationS) {
  let coveredUntil = 0;
  let best = { start: 0, end: 0 };
  for (const pass of passes) {
    if (pass.start - coveredUntil > best.end - best.start) best = { start: coveredUntil, end: pass.start };
    coveredUntil = Math.max(coveredUntil, pass.end);
  }
  if (durationS - coveredUntil > best.end - best.start) best = { start: coveredUntil, end: durationS };
  return best;
}

function WindowPlot({ hours, stationIds, matches, gap }) {
  const lane = 42;
  const head = 34;
  return <SectionPlot height={head + 3 * lane + 30}
    label={`Predicted contact windows by station over ${hours} hours, bar fill showing peak elevation, with the longest uncovered gap bracketed. See the window ledger for exact times.`}>
    {width => {
      const left = 84;
      const right = width - 16;
      const x = seconds => left + (right - left) * seconds / (hours * 3600);
      const bottom = head + 3 * lane;
      const tickStep = width >= 420 && hours % 8 === 0 ? hours / 8 : hours / 4;
      const ticks = Array.from({ length: Math.round(hours / tickStep) + 1 }, (_, index) => index * tickStep);
      const gx0 = x(gap.start);
      const gx1 = x(gap.end);
      const gapMin = (gap.end - gap.start) / 60;
      const gapText = (width >= 400 ? 'Longest gap ' : 'Gap ') + fixed(gapMin, 0) + ' min';
      const labelX = Math.min(right - textWidth(gapText) / 2, Math.max(left + textWidth(gapText) / 2, (gx0 + gx1) / 2));
      return <>
        {ticks.map(hour => <g key={hour}>
          <line x1={x(hour * 3600)} x2={x(hour * 3600)} y1={head - 4} y2={bottom} stroke={grid} />
          <T x={x(hour * 3600)} y={bottom + 16} anchor="middle">{hour} h</T>
        </g>)}
        {gapMin > 0 && <g>
          <rect x={gx0} y={head - 4} width={Math.max(1, gx1 - gx0)} height={bottom - head + 4} fill={danger} fillOpacity=".08" />
          <path d={`M${gx0} ${head - 4}V${head - 14}H${gx1}V${head - 4}`} fill="none" stroke={danger} strokeWidth="1.5" />
          <T x={labelX} y={head - 19} anchor="middle" tone={danger} weight={650}>{gapText}</T>
        </g>}
        {Object.values(stations).map(({ id, name }, index) => {
          const top = head + index * lane;
          const active = stationIds.includes(id);
          const barTop = top + 15;
          const barHeight = lane - 20;
          let lastLabelEnd = -Infinity;
          return <g key={id} opacity={active ? 1 : 0.45}>
            <T x={left - 8} y={barTop + barHeight / 2 + 4} anchor="end" tone={active ? ink : muted} weight={600}>{name}</T>
            <line x1={left} x2={right} y1={barTop + barHeight} y2={barTop + barHeight} stroke={axis} />
            {!active && <T x={left + 6} y={barTop + barHeight - 5}>not in network</T>}
            {active && matches[id].passes.map(pass => {
              const x0 = x(pass.start);
              const w = Math.max(2, x(pass.end) - x0);
              const fill = barHeight * Math.min(1, pass.maxElevationDeg / 90);
              const label = fixed(pass.maxElevationDeg, 0) + '°';
              const half = textWidth(label) / 2;
              const centre = Math.min(right - half, Math.max(left + half + 2, x0 + w / 2));
              const showLabel = centre - half > lastLabelEnd + 3 && centre + half < right + 12;
              if (showLabel) lastLabelEnd = centre + half;
              return <g key={pass.start}>
                <rect x={x0} y={barTop} width={w} height={barHeight} fill={wave} fillOpacity=".16" stroke={wave} strokeWidth=".8" />
                <rect x={x0} y={barTop + barHeight - fill} width={w} height={fill} fill={wave} fillOpacity=".75" />
                {showLabel && <T x={centre} y={top + 10} anchor="middle" tone={ink}>{label}</T>}
              </g>;
            })}
          </g>;
        })}
        <path d={`M${left} ${head - 4}V${bottom}H${right}`} fill="none" stroke={axis} />
      </>;
    }}
  </SectionPlot>;
}

export function ContactWindowsLab({ initialMask, initialNetwork, initialHours }) {
  const [maskDeg, setMask] = useState(initialMask);
  const [network, setNetwork] = useState(initialNetwork);
  const [hours, setHours] = useState(initialHours);
  const stationIds = network === 'all' ? Object.keys(stations) : [network];
  const { byStation, passes, totalMin } = useMemo(() => contactPlan({ stationIds, maskDeg, hours }), [network, maskDeg, hours]);
  const gap = longestGap(passes, hours * 3600);
  const gapMin = (gap.end - gap.start) / 60;
  const periodMin = orbitalPeriod(larkspurOrbit.altitudeKm) / 60;
  const gapOrbits = gapMin / periodMin;
  const tone = gapOrbits <= 1 ? 'success' : gapOrbits <= 3 ? 'signal' : 'danger';
  return <OpsLab>
    <PlotStage formula={`elevation ≥ ${maskDeg}° · orbit ${fixed(periodMin, 1)} min`}
      status={`Longest gap ${fixed(gapMin, 0)} min · ${fixed(gapOrbits, 1)} orbits`} tone={tone}
      captionLeft={passes.length ? `${passes.length} windows · bar fill = peak elevation` : 'No contact above mask'}
      captionRight="Gap compared with one orbit period">
      <WindowPlot hours={hours} stationIds={stationIds} matches={byStation} gap={gap} />
      <FirstWindows id={stationIds[0]} hours={hours} selected={byStation[stationIds[0]].passes} mask={maskDeg} />
    </PlotStage>
    <Legend items={[['Model window (fill height = peak elevation)', wave, 'band'], ['Longest uncovered gap', danger, 'band']]} />
    <Controls>
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={setMask} />
      <Select name="Station network" options={networkOptions} value={network} onChange={setNetwork} />
      <Slider name="Planning horizon (h)" min={4} max={24} step={4} value={hours} format={value => value + ' h'} onChange={setHours} />
    </Controls>
    <Metrics items={[
      ...stationIds.map(id => [`Model ${stations[id].name} windows`, byStation[id].count + ' · ' + fixed(byStation[id].totalMin, 2) + ' min',
        byStation[id].count ? 'primary' : 'danger']),
      ['Model station-minutes', fixed(totalMin, 1) + ' min'],
      ['Model longest uncovered gap', fixed(gapMin, 1) + ' min', tone],
    ]} />
    <Scope>Given orbit and station positions · Model predicted windows on a 10 s sample grid · Decision minimum elevation.</Scope>
    <p className="lab-caption">The teaching sphere uses a radius of {earthRadius} km. Windows are clipped at the planning horizon. Simultaneous contacts count separately toward station-minutes and as shared coverage in the uncovered gap. The badge compares that gap with one {fixed(periodMin, 1)} min orbit. The ten-second sampling can miss short passes. The model omits terrain and refraction and supplies no calibrated timing error.</p>
    <Ledger label="Inspect predicted contact windows" columns={['Station', 'Start', 'End', 'Duration (min)', 'Peak elevation (°)']}
      rows={passes.length ? passes.map(pass => [stations[pass.station].name, clockTime(pass.start),
        clockTime(pass.end), fixed(pass.durationS / 60, 2), fixed(pass.maxElevationDeg, 1)]) : [['No contact above mask', '—', '—', '0', '—']]} />
  </OpsLab>;
}

const perturbationDb = 1.5;

function runs(samples, test, duration) {
  const found = [];
  let start = null;
  samples.forEach((sample, index) => {
    if (test(sample) && start === null) start = sample.t;
    if ((!test(sample) || index === samples.length - 1) && start !== null) {
      found.push([start, test(sample) ? duration : sample.t]);
      start = null;
    }
  });
  return found;
}

function stepPath(samples, x, y, read, endMin) {
  let d = '';
  samples.forEach((sample, index) => {
    const px = x(sample.t / 60).toFixed(1);
    const py = y(read(sample)).toFixed(1);
    d += (index ? 'H' + px + 'V' + py : 'M' + px + ' ' + py);
  });
  const last = samples.at(-1);
  return last ? d + 'H' + x(endMin).toFixed(1) : d;
}

function LinkPlot({ samples, link, endMin }) {
  const reserve = link.marginPolicyDb;
  const yTicks = niceTicks(Math.min(0, ...samples.map(sample => sample.margin - perturbationDb)),
    Math.max(reserve + 3, ...samples.map(sample => sample.margin + perturbationDb)), 5);
  const xTicks = niceTicks(0, endMin, 5).filter(value => value <= endMin + 1e-9);
  const peak = samples.reduce((best, sample) => sample.margin > best.margin ? sample : best, samples[0]);
  return <Axes fitContainer height={262} yUnit="Margin (dB)"
    label="Model margin at the selected fixed rate with a 1.5 decibel sensitivity band either side, the 3 decibel decision reserve, and the usable fixed-rate interval"
    xLabel="Elapsed pass time (min)" yLabel="Fixed-rate margin (dB)" xDomain={[0, endMin]} yDomain={[yTicks[0], yTicks.at(-1)]}
    xTicks={xTicks} yTicks={yTicks}>
    {(x, y, top, bottom, left, right) => {
      const time = sample => sample.t / 60;
      const upper = trace(samples, x, y, time, sample => sample.margin + perturbationDb);
      const lower = trace([...samples].reverse(), x, y, time, sample => sample.margin - perturbationDb);
      const usable = runs(samples, sample => sample.margin >= reserve, endMin*60);
      const peakX = x(time(peak));
      return <>
        <rect x={left} y={y(reserve)} width={right - left} height={Math.max(0, bottom - y(reserve))} fill={danger} fillOpacity=".05" />
        <polygon points={upper + ' ' + lower} fill={wave} fillOpacity=".16" stroke="none" />
        <line x1={left} x2={right} y1={y(reserve)} y2={y(reserve)} stroke={signal} strokeWidth="1.8" strokeDasharray="7 4" />
        {yTicks[0] < 0 && <line x1={left} x2={right} y1={y(0)} y2={y(0)} stroke={axis} strokeWidth="1" />}
        <polyline points={trace(samples, x, y, time, sample => sample.margin)} fill="none" stroke={wave} strokeWidth="2.4" strokeLinejoin="round" />
        {usable.map(([start, end]) => <g key={start}>
          <line x1={x(start / 60)} x2={x(end / 60)} y1={bottom - 5} y2={bottom - 5} stroke={secondary} strokeWidth="5" strokeLinecap="round" />
        </g>)}
        <circle cx={peakX} cy={y(peak.margin)} r="4" fill={wave} stroke={plotFill} strokeWidth="2" />
      </>;
    }}
  </Axes>;
}

function RatePlot({ adaptive, fixedRate, endMin, capBps }) {
  const xTicks = niceTicks(0, endMin, 5).filter(value => value <= endMin + 1e-9);
  const top = capBps / 1e6;
  return <Axes fitContainer height={214} yUnit="Rate (Mbit/s)"
    label="Adaptive data rate step profile compared with the fixed reference rate profile over the same pass"
    xLabel="Elapsed pass time (min)" yLabel="Data rate (Mbit/s)" xDomain={[0, endMin]} yDomain={[0, top]}
    xTicks={xTicks} yTicks={[0,50,100,150]}>
    {(x, y, plotTop, bottom, left, right) => {
      const rate = sample => sample.rateBps / 1e6;
      const adaptivePath = stepPath(adaptive.samples, x, y, rate, endMin);
      const lastX = x(endMin);
      return <>
        <path d={adaptivePath + `V${y(0)}H${x(0)}Z`} fill={wave} fillOpacity=".2" />
        <path d={adaptivePath} fill="none" stroke={wave} strokeWidth="2.2" />
        <path d={stepPath(fixedRate.samples, x, y, rate, endMin)} fill="none" stroke={secondary} strokeWidth="2.2" />
        <line x1={left} x2={Math.min(right, lastX)} y1={y(capBps / 1e6)} y2={y(capBps / 1e6)} stroke={muted} strokeDasharray="3 3" />
      </>;
    }}
  </Axes>;
}

export function PassLinkLab({ initialMask, initialPolicy, initialRate, initialSensitivity }) {
  const [maskDeg, setMask] = useState(initialMask);
  const [policy, setPolicy] = useState(initialPolicy);
  const [rate, setRate] = useState(initialRate);
  const [gain, setGain] = useState(initialSensitivity);
  const [rank, setRank] = useState(0);
  const passes = useMemo(() => findPasses(stations.highmoor, { maskDeg })
    .sort((first, second) => second.maxElevationDeg - first.maxElevationDeg), [maskDeg]);
  const selectedRank = Math.min(rank, passes.length - 1);
  const pass = passes[selectedRank];
  const link = useMemo(() => ({ ...larkspurLink, fixedRateBps: rate * 1e6, gOverTDbK: gain }), [rate, gain]);
  const profile = useMemo(() => pass ? passLinkProfile(pass, stations.highmoor, { policy, link }) : null, [pass, policy, link]);
  const comparison = useMemo(() => pass ? passLinkProfile(pass, stations.highmoor, { policy: policy==='fixed'?'adaptive':'fixed', link }) : null,
    [pass, policy, link]);
  const reference = policy==='adaptive' ? comparison : profile;
  const adaptive = policy==='adaptive' ? profile : comparison;
  const samples = profile ? profile.samples.map(sample => ({
    ...sample, margin: sample.cn0 - 10 * Math.log10(link.fixedRateBps) - link.requiredEbN0Db,
  })) : [];
  const endMin = profile ? profile.geometricS / 60 : 0;
  const usable = profile?.usableS ?? 0;
  const status = !profile ? 'No contact above mask' : usable > 0
    ? `Usable ${fixed(usable, 2)} of ${fixed(profile.geometricS, 2)} s` : 'Below reserve for whole pass';
  return <OpsLab>
    <PlotStage formula="Selected rate policy" status={status}
      tone={!profile ? 'danger' : usable >= profile.geometricS * 0.6 ? 'success' : usable > 0 ? 'signal' : 'danger'}
      captionLeft={profile ? `Highmoor · peak ${fixed(pass.maxElevationDeg, 1)}° · ${fixed(endMin, 1)} min` : 'Lower the mask to find a pass'}
      captionRight={policy === 'adaptive' ? 'Adaptive rate selected' : `Fixed ${rate} Mbit/s selected`}>
      {profile ? <div className="ops-stage-stack">
        <LinkPlot samples={samples} link={link} endMin={endMin} />
        {reference && <RatePlot adaptive={adaptive} fixedRate={reference} endMin={endMin}
          capBps={link.maxRateBps} />}
      </div> : <p role="status" className="lab-caption" style={{ padding: '1rem' }}>No contact above mask.</p>}
    </PlotStage>
    <Legend items={[['Model fixed-rate margin', wave], ['±1.5 dB sensitivity', wave, 'band'], ['Decision 3 dB reserve', signal, 'dashed'],
      ['Usable at fixed rate', secondary],
      ...(reference ? [[`Adaptive · ${fixed(adaptive.volumeBits/1e9,2)} Gbit`, wave, 'band'], [`Fixed · ${fixed(reference.volumeBits/1e9,2)} Gbit`, secondary]] : [])]} />
    <Controls>
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={value => { setMask(value); setRank(0); }} />
      <Select name="Highmoor pass by peak elevation" options={passes.length ? passes.map((item, index) =>
        [String(index), clockTime(item.start) + ' · peak ' + fixed(item.maxElevationDeg, 1) + '°']) : [['-1', 'No contact above mask']]}
        value={String(selectedRank)} onChange={value => setRank(Number(value))} />
      <Select name="Rate policy" options={[['fixed', 'Fixed rate'], ['adaptive', 'Adaptive, capped at 150 Mbit/s']]} value={policy} onChange={setPolicy} />
      <Slider name="Fixed reference rate (Mbit/s)" min={10} max={150} step={5} value={rate} format={value => value + ' Mbit/s'} onChange={setRate} />
      <Slider name="Station gain-to-noise temperature (dB/K)" min={15} max={35} value={gain} format={value => value + ' dB/K'} onChange={setGain} />
    </Controls>
    <Metrics items={[
      ['Model geometric duration', fixed(profile?.geometricS ?? 0, 2) + ' s'],
      ['Model usable duration', fixed(usable, 2) + ' s', usable > 0 ? 'success' : 'danger'],
      ['Model nominal transfer volume', fixed((profile?.volumeBits ?? 0) / 1e9, 2) + ' Gbit', 'primary'],
      ...(comparison ? [[policy === 'fixed' ? 'Adaptive comparison' : 'Fixed comparison', fixed(comparison.volumeBits / 1e9, 2) + ' Gbit']] : []),
      ['Model maximum range at mask', fixed(footprint(larkspurOrbit.altitudeKm, maskDeg).slantRangeKm, 0) + ' km'],
    ]} />
    <Scope>Given X-band frequency and station sensitivity · Model free-space budget with ±1.5 dB illustrative sensitivity · Decision 3 dB reserve.</Scope>
    <p className="lab-caption">The axes adjust to pass length and margin. The upper chart keeps the fixed rate as a reference in both policies. The adaptive estimate holds required energy per bit relative to noise density constant across rates. It caps the rate at 150 Mbit/s and counts no transfer below the synthetic modem’s 1 Mbit/s minimum. Real modems switch between modes that can have different requirements. The replay leaves out acquisition time and payload overhead.</p>
    <Ledger label="Inspect pass geometry and budget" columns={['Elapsed time', 'Elevation (°)', 'Range (km)', 'C/N₀ (dBHz)', 'Policy rate (Mbit/s)', 'Volume to end of step (Gbit)']}
      rows={profile ? profile.samples.filter((_, index, rows) => index % 30 === 0 || index === rows.length - 1).map(sample =>
        [clockTime(sample.t), fixed(sample.elevationDeg, 1), fixed(sample.rangeKm, 0), fixed(sample.cn0, 2),
          fixed(sample.rateBps / 1e6, 1), fixed(sample.volumeBits / 1e9, 3)]) : [['No contact', '—', '—', '—', '0', '0']]} />
  </OpsLab>;
}

// Match by actual overlap. The two short early passes drop out at a 10° mask.
function FirstWindows({ id, hours, selected, mask }) {
  const base = useMemo(() => findPasses(stations[id], { maskDeg: 5, durationS: hours * 3600 }).slice(0,2), [id,hours]);
  if (!base.length) return null;
  return <SectionPlot label="First passes at five degrees compared with the chosen mask" height={48+base.length*74}>
    {width => <>
      <T x={12} y={19} tone={ink}>{stations[id].name} · first 5° windows</T>
      {base.map((pass,i) => {
        const other = selected.find(p => p.end>pass.start && p.start<pass.end);
        const scale = (width-24)/1000;
        return <g key={i} transform={`translate(12 ${47+i*74})`}>
          <T x={0} y={0}>{clockTime(pass.start)} · {fixed(pass.durationS,0)} s</T>
          <rect x={0} y={7} width={pass.durationS*scale} height={8} fill={muted}/>
          {other && <rect x={0} y={21} width={other.durationS*scale} height={8} fill={wave}/>}
          <T x={0} y={46} tone={wave}>{mask}° · {other ? fixed(other.durationS,0)+' s' : 'no window'}</T>
        </g>;
      })}
    </>}
  </SectionPlot>;
}
