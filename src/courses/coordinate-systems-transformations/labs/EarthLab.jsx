import { heightScale } from '../figures/earth.jsx';
import { swept } from './illustrations.js';
import React, { useState } from 'react';
import { Bench, Playback, tone } from '../../../components/lab/Apparatus.jsx';
import { PlotStage } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { add, degrees, radians } from './geometry.js';
import {
  ecefToEnuBasis,
  ecefToEnu,
  ecefToToyInertial,
  enuToNed,
  geodeticToEcef,
  station,
  wgs84,
} from './earth.js';
import { Components, Key, tuple } from './SpatialPlot.jsx';
import { useTimeline } from './useTimeline.js';

export default function EarthLab({ initialHours = 0, view = 'height' }) {
  const local = view === 'local';
  const sky = view === 'spin';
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
  const basis = ecefToEnuBasis(phi, lambda);
  const enu = ecefToEnu(add(origin, [0, probe, 0]), origin, phi, lambda);
  const inertial = ecefToToyInertial(origin, hours * 3600);
  const equatorialRadiusKm = wgs84.semiMajorM / 1000;
  const fixedXY = origin.slice(0, 2).map((m) => m / 1000);
  const inertialXY = inertial.slice(0, 2).map((m) => m / 1000);
  const spin = wgs84.nominalSpinRadPerSecond * hours * 3600;
  const radius = Math.hypot(...fixedXY);
  const geocentric = degrees(Math.atan2(origin[2], radius * 1000));
  const ticks = [-6000, 0, 6000];
  return (
    <Bench
      controls={
        <>
          <Slider
            name="Geodetic latitude (°)"
            min={-90}
            max={90}
            value={latitude}
            onChange={(v) => {
              clock.pause();
              setLatitude(v);
            }}
          />
          <Slider
            name="Longitude, east positive (°)"
            min={-180}
            max={179}
            value={longitude}
            onChange={(v) => {
              clock.pause();
              setLongitude(v);
            }}
          />
          {!local && (
            <Slider
              name="Ellipsoidal height (m)"
              min={-100}
              max={1000}
              value={height}
              onChange={(v) => {
                clock.pause();
                setHeight(v);
              }}
            />
          )}
          {local && <Slider name="ECEF +Y probe (m)" min={0} max={20} value={probe} onChange={setProbe} />}
          {sky && (
            <Slider
              name="Elapsed time since alignment (h)"
              min={0}
              max={24}
              step={0.25}
              value={hours}
              onChange={clock.seek}
            />
          )}
        </>
      }
      metrics={[
        ['Anchor ECEF', tuple(origin, 1) + ' m'],
        ...(sky ? [['Anchor toy inertial', tuple(inertial, 1) + ' m']] : []),
        ...(local
          ? [
              ['Probe east, north, up', tuple(enu) + ' m'],
              ['Probe north, east, down', tuple(enuToNed(enu)) + ' m'],
            ]
          : []),
        ['Geocentric latitude', geocentric.toFixed(3) + '°'],
      ]}
      takeaway={
        local
          ? 'The ' +
            probe +
            ' m displacement along Y projects to ' +
            tuple(enu) +
            ' m in east, north and up. Down reverses the last sign.' +
            (pole ? ' At the pole longitude selects the tangent heading.' : '')
          : pole
            ? 'The anchor is on the spin axis. Longitude no longer changes its position.'
            : sky
              ? `The anchor stays fixed on Earth. Its sky coordinates turn through ${degrees(spin).toFixed(2)}° around fixed +Z while Z stays at ${origin[2].toFixed(1)} m.`
              : 'At this latitude and longitude, moving ' +
                height +
                ' m along the surface normal changes X, Y and Z by ' +
                tuple(
                  origin.map((v, i) => v - geodeticToEcef(phi, lambda, 0)[i]),
                  2,
                ) +
                ' m.'
      }
      notes={
        'The map looks down the north spin axis. The ring marks the WGS 84 equator.' +
        (sky
          ? ' The dashed arrow turns around the fixed axis.'
          : ' The direction bars show the components of a one-metre step.')
      }
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))',
          gap: '1rem',
        }}
      >
        <PlotStage
          formula={sky ? 'Earth to sky' : 'Earth-fixed anchor'}
          status={pole ? 'On axis' : sky ? hours.toFixed(2) + ' h' : longitude + '° east'}
        >
          <Axes
            label="Anchor viewed down the north spin axis"
            xLabel="X (km)"
            yUnit="Y (km)"
            xTicks={ticks}
            yTicks={ticks}
            xDomain={[-7200, 7200]}
            yDomain={[-7200, 7200]}
            square
            fitContainer
          >
            {(x, y) => (
              <>
                <circle
                  cx={x(0)}
                  cy={y(0)}
                  r={x(equatorialRadiusKm) - x(0)}
                  fill={tone.blue}
                  fillOpacity=".09"
                  stroke={tone.muted}
                />
                {!pole && (
                  <>
                    <circle
                      cx={x(0)}
                      cy={y(0)}
                      r={x(radius) - x(0)}
                      fill="none"
                      stroke={tone.muted}
                      strokeDasharray="2 5"
                    />
                    <polyline
                      points={swept(lambda, spin, radius)
                        .map(([a, b]) => [x(a), y(b)].join(','))
                        .join(' ')}
                      fill="none"
                      stroke={tone.teal}
                      strokeWidth="2"
                    />
                  </>
                )}
                {[
                  [fixedXY, tone.lime],
                  [inertialXY, tone.teal],
                ]
                  .slice(0, sky ? 2 : 1)
                  .map(([v, color], i) => (
                    <g key={color}>
                      <line
                        x1={x(0)}
                        y1={y(0)}
                        x2={x(v[0])}
                        y2={y(v[1])}
                        stroke={color}
                        strokeWidth={i ? 2.5 : 3.5}
                        strokeDasharray={i ? '5 4' : undefined}
                      />
                      <circle cx={x(v[0])} cy={y(v[1])} r={i ? 3.5 : 6} fill={color} />
                    </g>
                  ))}
              </>
            )}
          </Axes>
          {sky && (
            <Key
              items={[
                ['Earth-fixed', tone.lime, 'solid'],
                ['Toy inertial', tone.teal, 'dashed'],
              ]}
            />
          )}
        </PlotStage>
        {local ? (
          <PlotStage
            formula="Local probe"
            status={'ECEF +Y · ' + probe + ' m'}
            captionLeft="NED swaps east and north, then reverses up."
          >
            <Components
              label="Local east, north and up components of the ECEF +Y displacement"
              limit={20}
              rows={['East', 'North', 'Up'].map((name, i) => [name, enu[i], tone.blue])}
              unit="Local displacement (m)"
            />
          </PlotStage>
        ) : (
          !sky && (
            <PlotStage formula="Height above the ellipsoid" status={height + ' m'}>
              <svg
                viewBox="0 0 400 270"
                role="img"
                aria-label={'Distance along the normal from the reference surface, ' + height + ' metres'}
                style={{ width: '100%' }}
              >
                {heightScale(height)}
              </svg>
            </PlotStage>
          )
        )}
        {!sky && (
          <PlotStage
            formula={local ? 'Direction of ECEF +Y' : 'Direction of local up'}
            status="1 m step"
            captionLeft={
              local
                ? 'Multiply each bar by the probe length. A negative down component means upward motion.'
                : 'Multiply each bar by the signed height to find the change in that component.'
            }
          >
            <Components
              label={
                local ? 'North, east and down for one metre along ECEF Y' : 'ECEF change for one metre of height'
              }
              limit={1}
              digits={3}
              unit={local ? 'NED components (m)' : 'ECEF components (m)'}
              rows={
                local
                  ? ['North', 'East', 'Down'].map((name, i) => [
                      name,
                      enuToNed(basis.map((row) => row[1]))[i],
                      tone.teal,
                    ])
                  : ['X', 'Y', 'Z'].map((name, i) => [name, basis[2][i], tone.teal])
              }
            />
          </PlotStage>
        )}
      </div>
      {sky && <Playback playhead={clock} readout={hours.toFixed(2) + ' h since alignment epoch'} />}
    </Bench>
  );
}
