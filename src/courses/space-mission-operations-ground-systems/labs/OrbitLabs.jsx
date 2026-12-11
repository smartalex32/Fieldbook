import React, { useMemo, useState } from 'react';
import { Axes, Legend, Metrics, Slider, fixed } from '../../../components/lab/PlotKit.jsx';
import {
  contactPlan, EARTH_RADIUS_KM, findPasses, footprint, groundTrack, larkspurLink, larkspurOrbit,
  orbitalPeriod, passLinkProfile, stations, trackShift,
} from './models.js';
import { alternate, clockTime, Ledger, limit, nominal, Scope, SectionPlot, Select, trace } from './LabParts.jsx';

const stationOptions = Object.values(stations).map(({ id, name }) => [id, name]);
const networkOptions = [['all', 'All three stations'], ...stationOptions];
const longitudeTicks = [-180, -120, -60, 0, 60, 120, 180];
const latitudeTicks = [-90, -45, 0, 45, 90];
const degrees = value => value + '°';
const km = value => value + ' km';
const rad = angle => angle * Math.PI / 180;
const deg = angle => angle * 180 / Math.PI;
const mapX = lon => 48 + (lon + 180) * 1.32;
const mapY = lat => 17 + (90 - lat) * 0.94;

function footprintOutline(station, angle) {
  const lat = rad(station.latDeg);
  const lon = rad(station.lonDeg);
  const radius = rad(angle);
  const segments = [[]];
  for (let bearing = 0; bearing <= 360; bearing += 3) {
    const b = rad(bearing);
    const targetLat = Math.asin(Math.sin(lat) * Math.cos(radius) + Math.cos(lat) * Math.sin(radius) * Math.cos(b));
    const targetLon = lon + Math.atan2(Math.sin(b) * Math.sin(radius) * Math.cos(lat), Math.cos(radius) - Math.sin(lat) * Math.sin(targetLat));
    const lonDeg = (deg(targetLon) + 540) % 360 - 180;
    const previous = segments.at(-1).at(-1);
    if (previous && Math.abs(previous.lonDeg - lonDeg) > 180) segments.push([]);
    segments.at(-1).push({ latDeg: deg(targetLat), lonDeg });
  }
  return segments;
}

function TrackMap({ segments, station, angle }) {
  const draw = (parts, tone, dash) => parts.map((points, index) => <polyline key={index}
    points={trace(points, mapX, mapY, point => point.lonDeg, point => point.latDeg)}
    fill="none" stroke={tone} strokeDasharray={dash} strokeWidth="2" vectorEffect="non-scaling-stroke" />);
  return <SectionPlot label={station.name + ' on a latitude-longitude grid, with dashed ground tracks and a dash-dot footprint'}>
    <g fill="none" stroke="var(--chart-axis)">
      {longitudeTicks.map(lon => <line key={lon} x1={mapX(lon)} x2={mapX(lon)} y1={mapY(90)} y2={mapY(-90)} />)}
      {latitudeTicks.map(lat => <line key={lat} x1={mapX(-180)} x2={mapX(180)} y1={mapY(lat)} y2={mapY(lat)} />)}
    </g>
    {[-180, -90, 0, 90, 180].map(lon => <text key={lon} x={mapX(lon)} y="207" textAnchor="middle">{lon}°</text>)}
    {[-90, 0, 90].map(lat => <text key={lat} x="42" y={mapY(lat) + 5} textAnchor="end">{lat}°</text>)}
    {angle > 0 && draw(footprintOutline(station, angle), limit, '8 3 2 3')}
    {draw(segments, nominal, '6 4')}
    <rect x={mapX(station.lonDeg) - 4} y={mapY(station.latDeg) - 4} width="8" height="8" fill={alternate} />
    <text x={mapX(station.lonDeg) - 9} y={mapY(station.latDeg) + 17} textAnchor="end">{station.name}</text>
  </SectionPlot>;
}

export function GroundTrackLab({ initialAltitude, initialInclination, initialOrbits, initialMask, initialStation }) {
  const [altitudeKm, setAltitude] = useState(initialAltitude);
  const [inclinationDeg, setInclination] = useState(initialInclination);
  const [orbits, setOrbits] = useState(initialOrbits);
  const [maskDeg, setMask] = useState(initialMask);
  const [stationId, setStation] = useState(initialStation);
  const period = orbitalPeriod(altitudeKm);
  const edge = footprint(altitudeKm, maskDeg);
  const station = stations[stationId];
  const segments = groundTrack({
    orbit: { ...larkspurOrbit, altitudeKm, inclinationDeg },
    hours: orbits * period / 3600,
    stepS: period / 160,
  });
  return <div className="extra-lab">
    <Scope>Given altitude and station coordinates · Model circular orbit and spherical Earth, with fixed node drift · Decision station elevation mask.</Scope>
    <div className="ops-controls">
      <Slider name="Orbit altitude (km)" min={400} max={1200} step={25} value={altitudeKm} format={km} onChange={setAltitude} />
      <Slider name="Orbit inclination (°)" min={0} max={180} step={0.1} value={inclinationDeg} format={degrees} onChange={setInclination} />
      <Slider name="Orbits shown" min={1} max={6} value={orbits} onChange={setOrbits} />
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={setMask} />
      <Select name="Station" options={stationOptions} value={stationId} onChange={setStation} />
    </div>
    <TrackMap segments={segments} station={station} angle={edge.centralAngleDeg} />
    <Legend items={[[`Given ${station.name} (square)`, alternate], ['Model ground track (dash)', nominal], ['Decision mask edge (dash-dot)', limit]]} />
    <Metrics items={[
      ['Model orbital period', fixed(period / 60, 2) + ' min'],
      ['Model westward shift', fixed(trackShift(altitudeKm).degrees, 2) + '° per orbit'],
      ['Model footprint radius', fixed(edge.groundRadiusKm, 0) + ' km on surface'],
      ['Model range at mask', fixed(edge.slantRangeKm, 0) + ' km'],
    ]} />
    <p className="lab-caption">The grid shows longitude horizontally and latitude vertically. The teaching sphere uses a radius of {EARTH_RADIUS_KM.toLocaleString('en-GB', { maximumFractionDigits: 3 })} km. At a 90° mask the footprint reduces to the station point. The fixed node drift is a teaching input for all settings.</p>
    <Ledger label="Inspect ground-track coordinates" columns={['Elapsed time', 'Latitude (°)', 'Longitude (°)']}
      rows={segments.flat().filter((_, index) => index % 16 === 0).map(point =>
        [clockTime(point.t), fixed(point.latDeg, 2), fixed(point.lonDeg, 2)])} />
  </div>;
}

const contactX = (hour, hours) => 132 + 390 * hour / hours;

function WindowPlot({ hours, stationIds, matches, passes }) {
  const ticks = [0, hours / 4, hours / 2, 3 * hours / 4, hours];
  return <SectionPlot height={164} label="Predicted contact windows by station and elapsed hour. See the window ledger for exact times.">
    {ticks.map(hour => <g key={hour}>
      <line x1={contactX(hour, hours)} x2={contactX(hour, hours)} y1="15" y2="126" stroke="var(--chart-axis)" />
      <text x={contactX(hour, hours)} y="151" textAnchor="middle">{hour} h</text>
    </g>)}
    {Object.values(stations).map(({ id, name }, index) => {
      const y = 28 + index * 34;
      return <g key={id}>
        <text x="12" y={y + 14}>{name}</text>
        <line x1="132" x2="522" y1={y + 9} y2={y + 9} stroke="var(--chart-grid)" />
        {stationIds.includes(id) && matches[id].passes.map(pass =>
          <rect key={pass.start} x={contactX(pass.start / 3600, hours)} y={y} height="18"
            width={390 * pass.durationS / (3600 * hours)} fill={nominal} fillOpacity=".16"
            stroke={nominal} strokeDasharray="5 3" />)}
      </g>;
    })}
    {passes.length === 0 && <text x="325" y="128" textAnchor="middle">No contact above mask</text>}
  </SectionPlot>;
}

function largestGap(passes, durationS) {
  let coveredUntil = 0;
  let gap = 0;
  for (const pass of passes) {
    gap = Math.max(gap, pass.start - coveredUntil);
    coveredUntil = Math.max(coveredUntil, pass.end);
  }
  return Math.max(gap, durationS - coveredUntil);
}

export function ContactWindowsLab({ initialMask, initialNetwork, initialHours }) {
  const [maskDeg, setMask] = useState(initialMask);
  const [network, setNetwork] = useState(initialNetwork);
  const [hours, setHours] = useState(initialHours);
  const stationIds = network === 'all' ? Object.keys(stations) : [network];
  const { byStation, passes, totalMin } = contactPlan({ stationIds, maskDeg, hours });
  return <div className="extra-lab">
    <Scope>Given orbit and station positions · Model predicted windows on a 10 s sample grid · Decision minimum elevation.</Scope>
    <div className="ops-controls">
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={setMask} />
      <Select name="Station network" options={networkOptions} value={network} onChange={setNetwork} />
      <Slider name="Planning horizon (h)" min={4} max={24} step={4} value={hours} format={value => value + ' h'} onChange={setHours} />
    </div>
    <WindowPlot hours={hours} stationIds={stationIds} matches={byStation} passes={passes} />
    <Legend items={[[ 'Model windows (dashed bars)', nominal]]} />
    <Metrics items={[
      ...stationIds.map(id => [`Model ${stations[id].name} windows`, byStation[id].count + ' · ' + fixed(byStation[id].totalMin, 1) + ' min']),
      ['Model station-minutes', fixed(totalMin, 1) + ' min'],
      ['Model longest uncovered gap', fixed(largestGap(passes, hours * 3600) / 60, 1) + ' min'],
    ]} />
    <p className="lab-caption">The teaching sphere uses a radius of {EARTH_RADIUS_KM.toLocaleString('en-GB', { maximumFractionDigits: 3 })} km. Windows are clipped at the planning horizon. Simultaneous contacts count separately toward station-minutes and as shared coverage in the uncovered gap. The model omits terrain and refraction and supplies no calibrated timing error.</p>
    <Ledger label="Inspect predicted contact windows" columns={['Station', 'Start', 'End', 'Duration (min)', 'Peak elevation (°)']}
      rows={passes.length ? passes.map(pass => [stations[pass.station].name, clockTime(pass.start),
        clockTime(pass.end), fixed(pass.durationS / 60, 2), fixed(pass.maxElevationDeg, 1)]) : [['No contact above mask', '—', '—', '0', '—']]} />
  </div>;
}

const perturbationDb = 1.5;

function LinkPlot({ profile, link }) {
  const lastMin = Math.max(3, Math.ceil(profile.geometricS / 180) * 3);
  const limitDb = link.marginPolicyDb;
  const samples = profile.samples.map(sample => ({
    ...sample, margin: sample.cn0 - 10 * Math.log10(link.fixedRateBps) - link.requiredEbN0Db,
  }));
  const min = Math.min(0, ...samples.map(sample => sample.margin - perturbationDb));
  const max = Math.max(6, ...samples.map(sample => sample.margin + perturbationDb));
  const low = Math.floor(min / 5) * 5;
  const high = Math.ceil(max / 5) * 5;
  return <Axes responsive label="Model margin at the selected fixed rate with a 1.5 decibel sensitivity either side and a decision reserve of 3 decibels"
    xLabel="Elapsed pass time (min)" yLabel="Fixed-rate margin (dB)" xDomain={[0, lastMin]} yDomain={[low, high]}
    xTicks={[0, lastMin / 3, 2 * lastMin / 3, lastMin]} compactXTicks={[0, lastMin / 3, 2 * lastMin / 3, lastMin]}
    yTicks={[low, 0, limitDb, high].filter((value, index, ticks) => ticks.indexOf(value) === index)}>
    {(x, y) => {
      const time = sample => sample.t / 60;
      const upper = trace(samples, x, y, time, sample => sample.margin + perturbationDb);
      const lower = trace([...samples].reverse(), x, y, time, sample => sample.margin - perturbationDb);
      return <>
        <polygon points={upper + ' ' + lower} fill={nominal} fillOpacity=".16" stroke={nominal} strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <polyline points={trace(samples, x, y, time, sample => sample.margin)} fill="none" stroke={nominal}
          strokeWidth="2" strokeDasharray="6 4" vectorEffect="non-scaling-stroke" />
        <line x1={x(0)} x2={x(lastMin)} y1={y(limitDb)} y2={y(limitDb)} stroke={limit} strokeDasharray="8 3 2 3"
          strokeWidth="2" vectorEffect="non-scaling-stroke" />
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
  const link = { ...larkspurLink, fixedRateBps: rate * 1e6, gOverTDbK: gain };
  const profile = pass ? passLinkProfile(pass, stations.highmoor, { policy, link }) : null;
  return <div className="extra-lab">
    <Scope>Given X-band frequency and station sensitivity · Model free-space budget with ±1.5 dB illustrative sensitivity · Decision 3 dB reserve.</Scope>
    <div className="ops-controls">
      <Slider name="Elevation mask (°)" min={0} max={90} value={maskDeg} format={degrees} onChange={value => { setMask(value); setRank(0); }} />
      <Select name="Highmoor pass by peak elevation" options={passes.length ? passes.map((item, index) =>
        [String(index), clockTime(item.start) + ' · peak ' + fixed(item.maxElevationDeg, 1) + '°']) : [['-1', 'No contact above mask']]}
        value={String(selectedRank)} onChange={value => setRank(Number(value))} />
      <Select name="Rate policy" options={[[ 'fixed', 'Fixed rate'], ['adaptive', 'Adaptive, capped at 150 Mbit/s']]} value={policy} onChange={setPolicy} />
      <Slider name="Fixed reference rate (Mbit/s)" min={10} max={150} step={5} value={rate} format={value => value + ' Mbit/s'} onChange={setRate} />
      <Slider name="Station gain-to-noise temperature (dB/K)" min={15} max={35} value={gain} format={value => value + ' dB/K'} onChange={setGain} />
    </div>
    {profile ? <LinkPlot profile={profile} link={link} /> : <p role="status">No contact above mask.</p>}
    <Legend items={[[ 'Model fixed-rate margin (dash)', nominal], ['Model ±1.5 dB sensitivity (band)', nominal], ['Decision 3 dB reserve (dash-dot)', limit]]} />
    <Metrics items={[
      ['Model geometric duration', fixed(profile?.geometricS ?? 0, 0) + ' s'],
      ['Model usable duration', fixed(profile?.usableS ?? 0, 0) + ' s'],
      ['Model nominal transfer volume', fixed((profile?.volumeBits ?? 0) / 1e9, 2) + ' Gbit'],
      ['Model maximum range at mask', fixed(footprint(larkspurOrbit.altitudeKm, maskDeg).slantRangeKm, 0) + ' km'],
    ]} />
    <p className="lab-caption">The chart keeps the fixed rate as a reference in both policies. The adaptive estimate holds required energy per bit relative to noise density constant across rates. It caps the rate at 150 Mbit/s and counts no transfer below the synthetic modem’s 1 Mbit/s minimum. Real modems switch between modes that can have different requirements. The replay leaves out acquisition time and payload overhead.</p>
    <Ledger label="Inspect pass geometry and budget" columns={['Elapsed time', 'Elevation (°)', 'Range (km)', 'C/N₀ (dBHz)', 'Policy rate (Mbit/s)', 'Volume to end of step (Gbit)']}
      rows={profile ? profile.samples.filter((_, index, rows) => index % 30 === 0 || index === rows.length - 1).map(sample =>
        [clockTime(sample.t), fixed(sample.elevationDeg, 1), fixed(sample.rangeKm, 0), fixed(sample.cn0, 2),
          fixed(sample.rateBps / 1e6, 1), fixed(sample.volumeBits / 1e9, 3)]) : [['No contact', '—', '—', '—', '0', '0']]} />
  </div>;
}
