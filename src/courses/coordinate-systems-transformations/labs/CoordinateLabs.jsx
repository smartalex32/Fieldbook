import React, { useState } from 'react';
import { Bench, tone } from '../../../components/lab/Apparatus.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { angularCoordinates, cartesianFromCylindrical, cartesianFromSpherical, degrees, radians } from './geometry.js';
import SpatialPlot, { Components, Key, tuple } from './SpatialPlot.jsx';

// Both plots use the same horizontal and vertical scales. Sweep from +x
// through the signed input angle, including its direction at ±180°.
function Triangle({ x, y, horizontal, vertical, angle, length }) {
  const px = x(horizontal);
  const py = y(vertical);
  const r = x(length) - x(0);
  const arc = 0.38 * r;
  return <>
    <circle cx={x(0)} cy={y(0)} r={r} fill="none" stroke={tone.muted} strokeDasharray="2 5" />
    {length > 0 && angle !== 0 && <path
      d={`M${x(0)} ${y(0)}h${arc}A${arc} ${arc} 0 0 ${angle > 0 ? 0 : 1} ${x(0) + arc * Math.cos(radians(angle))} ${y(0) - arc * Math.sin(radians(angle))}Z`}
      fill={tone.blue} fillOpacity=".18" stroke={tone.blue} strokeWidth="1.5" />}
    <path d={`M${x(0)} ${y(0)}H${px}V${py}Z`} fill={tone.teal} fillOpacity=".12"
      stroke={tone.teal} strokeWidth="2" strokeDasharray="5 4" />
    <line x1={x(0)} y1={y(0)} x2={px} y2={py} stroke={tone.lime} strokeWidth="2.5" />
    <circle cx={x(0)} cy={y(0)} r="3" fill={tone.ink} />
    <circle cx={px} cy={py} r="5" fill={tone.lime} stroke={tone.plot} strokeWidth="1.5" />
  </>;
}

export function PlanarLab() {
  const [radius, setRadius] = useState(8);
  const [azimuth, setAzimuth] = useState(60);
  const point = cartesianFromCylindrical(radius, radians(azimuth), 0);
  const inverse = angularCoordinates(point);
  const [px, py] = point;
  const angle = inverse.azimuthRad === null ? 'Undefined' : Math.round(degrees(inverse.azimuthRad)) + '°';
  const bearing = radius ? (450 - azimuth) % 360 + '°' : 'Undefined';
  const ticks = [-10, -5, 0, 5, 10];
  return <Bench controls={<>
    <Slider name="Planar radius (m)" min={0} max={10} value={radius} onChange={setRadius} />
    <Slider name="Mathematical azimuth (°)" min={-180} max={180} value={azimuth} onChange={setAzimuth} />
  </>} metrics={[
    ['East, north', tuple(point.slice(0, 2)) + ' m'],
    ['Inverse azimuth', angle],
    ['Compass bearing', bearing],
  ]} takeaway={radius ? `The same direction reads ${angle} anticlockwise from east and ${bearing} clockwise from north.`
    : 'At the origin both components vanish. Every input angle gives the same point, so there is no unique direction.'}
    notes="The map uses a fixed, level site frame. Negative east means west and negative north means south.">
    <StagePair>
      <PlotStage formula="r, θ" status={radius ? angle : 'At origin'} tone={radius ? 'primary' : 'signal'}>
        <Axes label="Polar radius and its Cartesian projections on a station map" xLabel="East (m)" yUnit="North (m)"
          xTicks={ticks} yTicks={ticks} xDomain={[-11, 11]} yDomain={[-11, 11]} square fitContainer>
          {(x, y) => <Triangle x={x} y={y} horizontal={px} vertical={py} angle={azimuth} length={radius} />}
        </Axes>
        <Key items={[[ 'Radius', tone.lime, 'solid' ], [ 'Components', tone.teal, 'dashed' ], [ 'Azimuth', tone.blue, 'band' ]]} />
      </PlotStage>
      <PlotStage formula="r cos θ, r sin θ" status={radius + ' m'}>
        <Components limit={10} label="Signed east and north components on a common scale" unit="Displacement (m)"
          rows={[[ 'East', px, tone.teal ], [ 'North', py, tone.teal ], [ 'Radius', radius, tone.lime ]]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}

export function SpatialLab() {
  const [range, setRange] = useState(10);
  const [azimuth, setAzimuth] = useState(35);
  const [elevation, setElevation] = useState(30);
  const [view, setView] = useState(38);
  const point = cartesianFromSpherical(range, radians(azimuth), radians(elevation));
  const ground = [point[0], point[1], 0];
  const inverse = angularCoordinates(point);
  const vertical = inverse.azimuthRad === null;
  const ticks = [-12, -6, 0, 6, 12];
  return <Bench controls={<>
    <Slider name="Slant range (m)" min={0} max={12} value={range} onChange={setRange} />
    <Slider name="Azimuth (°)" min={-180} max={180} value={azimuth} onChange={setAzimuth} />
    <Slider name="Elevation (°)" min={-90} max={90} value={elevation} onChange={setElevation} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
  </>} metrics={[
    ['Cartesian x, y, z', tuple(point) + ' m'],
    ['Horizontal radius, height', tuple([inverse.radiusM, point[2]]) + ' m'],
    ['Identifiable azimuth', vertical ? 'Undefined' : azimuth + '°'],
    ['Identifiable elevation', range ? elevation + '°' : 'Undefined'],
  ]} takeaway={!range ? 'The return sits at the origin. Neither angle can be recovered.'
    : vertical ? 'The ground projection collapses to the origin. Elevation still identifies up or down, but azimuth is undefined.'
    : `The ${range} m range projects to ${inverse.radiusM.toFixed(2)} m on the ground. Only the section shows this triangle without foreshortening.`}
    notes="The camera looks down 24°. View azimuth turns the camera alone. The vertical section follows the return, with positive height above ground.">
    <StagePair>
      <PlotStage formula="Station view" status={vertical ? 'No azimuth' : azimuth + '° azimuth'} tone={vertical ? 'signal' : 'primary'}>
        <SpatialPlot label="Three-dimensional station return with horizontal projection" extent={13} viewDeg={view}
          face={[[0, 0, 0], ground, point]}
          lines={[
            { name: 'Ground projection', to: ground, color: tone.teal },
            { name: 'Height', from: ground, to: point, color: tone.teal, dash: '5 4' },
            { name: 'Slant range', to: point, color: tone.lime },
          ]}
          points={[{ name: 'Return', position: point, color: tone.lime }]} />
        <Key items={[[ 'Range', tone.lime, 'solid' ], [ 'Ground', tone.teal, 'solid' ], [ 'Height', tone.teal, 'dashed' ]]} />
      </PlotStage>
      <PlotStage formula="Vertical section" status={range ? elevation + '° elevation' : 'At origin'}>
        <Axes label="Side view of the slant range and its elevation above the horizontal" xLabel="Horizontal axis (m)" yUnit="Height (m)"
          xDomain={[-13, 13]} yDomain={[-13, 13]} xTicks={ticks} yTicks={ticks} square fitContainer>
          {(x, y) => <Triangle x={x} y={y} horizontal={inverse.radiusM} vertical={point[2]} angle={elevation} length={range} />}
        </Axes>
      </PlotStage>
    </StagePair>
  </Bench>;
}
