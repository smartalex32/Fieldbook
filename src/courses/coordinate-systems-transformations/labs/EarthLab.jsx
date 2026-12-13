import React, { useState } from 'react';
import { Bench, Playback, tone } from '../../../components/lab/Apparatus.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { add, degrees, radians } from './geometry.js';
import { ecefToEnu, ecefToToyInertial, enuToNed, geodeticToEcef, station, wgs84 } from './earth.js';
import { Components, Key, tuple } from './SpatialPlot.jsx';
import { useTimeline } from './useTimeline.js';

export default function EarthLab({ initialHours = 0 }) {
  const [latitude, setLatitude] = useState(degrees(station.latitudeRad));
  const [longitude, setLongitude] = useState(degrees(station.longitudeRad));
  const [height, setHeight] = useState(station.heightM);
  const [probe, setProbe] = useState(10);
  const pole = Math.abs(latitude) === 90;
  const clock = useTimeline(initialHours, 24, 1, pole);
  const hours = Math.round(clock.time * 4) / 4;
  const phi = radians(latitude);
  const lambda = radians(longitude);
  const origin = geodeticToEcef(phi, lambda, height);
  const enu = ecefToEnu(add(origin, [0, probe, 0]), origin, phi, lambda);
  const inertial = ecefToToyInertial(origin, hours * 3600);
  const equatorialRadiusKm = wgs84.semiMajorM / 1000;
  const fixedXY = origin.slice(0, 2).map(m => m / 1000);
  const inertialXY = inertial.slice(0, 2).map(m => m / 1000);
  const spin = wgs84.nominalSpinRadPerSecond * hours * 3600;
  const radius = Math.hypot(...fixedXY);
  const geocentric = degrees(Math.atan2(origin[2], radius * 1000));
  const ticks = [-6000, 0, 6000];
  return <Bench controls={<>
    <Slider name="Geodetic latitude (°)" min={-90} max={90} value={latitude} onChange={v => { clock.pause(); setLatitude(v); }} />
    <Slider name="Longitude, east positive (°)" min={-180} max={179} value={longitude} onChange={v => { clock.pause(); setLongitude(v); }} />
    <Slider name="Ellipsoidal height (m)" min={-100} max={1000} value={height} onChange={v => { clock.pause(); setHeight(v); }} />
    <Slider name="ECEF +Y probe (m)" min={0} max={100} value={probe} onChange={setProbe} />
    <Slider name="Elapsed time since alignment (h)" min={0} max={24} step={0.25} value={hours} onChange={clock.seek} />
  </>} metrics={[
    ['Anchor ECEF (m)', tuple(origin, 1)],
    ['Anchor toy inertial (m)', tuple(inertial, 1)],
    ['Probe east, north, up (m)', tuple(enu)],
    ['Probe north, east, down (m)', tuple(enuToNed(enu))],
    ['Geocentric latitude', geocentric.toFixed(3) + '°'],
  ]} takeaway={pole ? 'At the pole the anchor is on the spin axis. Longitude sets the local heading even though the position stays fixed.'
    : `The anchor stays fixed on Earth. Its inertial components turn through ${degrees(spin).toFixed(2)}° around Z while its Z coordinate stays at ${origin[2].toFixed(1)} m.`}
    notes="The map looks down the north spin axis. The ring marks the WGS 84 equator. Height is to scale, so small changes show best in the readings. Geodetic latitude uses the surface normal, geocentric latitude the radius. The toy model assumes aligned axes at zero hours and constant spin, so it cannot predict real epochs.">
    <StagePair>
      <PlotStage formula="Earth → inertial" status={pole ? 'On axis' : hours.toFixed(2) + ' h'}>
        <Axes label="View down the north spin axis showing Earth-fixed and toy inertial components"
          xLabel="X (km)" yUnit="Y (km)" xTicks={ticks} yTicks={ticks}
          xDomain={[-7200, 7200]} yDomain={[-7200, 7200]} square fitContainer>
          {(x, y) => <>
            <circle cx={x(0)} cy={y(0)} r={x(equatorialRadiusKm) - x(0)} fill={tone.blue} fillOpacity=".09" stroke={tone.muted} />
            {!pole && <>
              <circle cx={x(0)} cy={y(0)} r={x(radius) - x(0)} fill="none" stroke={tone.muted} strokeDasharray="2 5" />
              <polyline points={Array.from({ length: 97 }, (_, i) => {
                const angle = lambda + spin * i / 96;
                return [x(radius * Math.cos(angle)), y(radius * Math.sin(angle))].join(',');
              }).join(' ')} fill="none" stroke={tone.teal} strokeWidth="2" />
            </>}
            {[[fixedXY, tone.lime], [inertialXY, tone.teal]].map(([v, color], i) =>
              <g key={color}>
                <line x1={x(0)} y1={y(0)} x2={x(v[0])} y2={y(v[1])} stroke={color} strokeWidth={i ? 2.5 : 3.5}
                  strokeDasharray={i ? '5 4' : undefined} />
                <circle cx={x(v[0])} cy={y(v[1])} r={i ? 3.5 : 6} fill={color} />
              </g>)}
          </>}
        </Axes>
        <Key items={[[ 'Earth-fixed', tone.lime, 'solid' ], [ 'Toy inertial', tone.teal, 'dashed' ]]} />
      </PlotStage>
      <PlotStage formula="Local probe" status={'ECEF +Y · ' + probe + ' m'}
        captionLeft="NED swaps east and north, then reverses up.">
        <Components label="Local east, north and up components of the ECEF +Y displacement" limit={Math.max(10, probe)}
          rows={['East', 'North', 'Up'].map((name, i) => [name, enu[i], tone.blue])} unit="Local displacement (m)" />
      </PlotStage>
    </StagePair>
    <Playback playhead={clock} readout={hours.toFixed(2) + ' h since alignment'} />
  </Bench>;
}
