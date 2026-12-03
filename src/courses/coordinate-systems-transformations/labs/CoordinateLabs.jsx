import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { angularCoordinates, cartesianFromCylindrical, cartesianFromSpherical, degrees, radians } from './geometry.js';
import SpatialPlot, { tuple } from './SpatialPlot.jsx';

export function PlanarLab() {
  const [radius, setRadius] = useState(8);
  const [azimuth, setAzimuth] = useState(60);
  const point = cartesianFromCylindrical(radius, radians(azimuth), 0);
  const inverse = angularCoordinates(point);
  const [px, py] = point;
  return <div className="extra-lab">
    <Slider name="Planar radius (m)" min={0} max={10} value={radius} onChange={setRadius} />
    <Slider name="Mathematical azimuth (°)" min={-180} max={180} value={azimuth} onChange={setAzimuth} />
    <Axes label="Polar radius and its Cartesian projections on a station map" xLabel="East (m)" yLabel="North (m)"
      xTicks={[-10, -5, 0, 5, 10]} yTicks={[-10, -5, 0, 5, 10]} xDomain={[-11, 11]} yDomain={[-11, 11]} square>
      {(x, y) => <>
        <line x1={x(0)} y1={y(0)} x2={x(px)} y2={y(py)} stroke={color.lime} strokeWidth="2.5" />
        <path d={`M${x(0)} ${y(0)}H${x(px)}V${y(py)}`} fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="4 4" />
        <circle cx={x(px)} cy={y(py)} r="4" fill={color.lime} />
      </>}
    </Axes>
    <Legend items={[[ 'Radius', color.lime ], [ 'Signed Cartesian legs', color.teal ]]} />
    <Metrics items={[
      ['East, north', tuple(point.slice(0, 2)) + ' m'],
      ['Inverse azimuth', inverse.azimuthRad === null ? 'Undefined' : Math.round(degrees(inverse.azimuthRad)) + '°'],
      ['Compass bearing', radius ? (450 - azimuth) % 360 + '°' : 'Undefined'],
    ]} />
    <p className="lab-caption">One fixed, level site frame. At the origin the input angle has no effect on position.</p>
  </div>;
}

export function SpatialLab() {
  const [range, setRange] = useState(10);
  const [azimuth, setAzimuth] = useState(35);
  const [elevation, setElevation] = useState(30);
  const [view, setView] = useState(38);
  const point = cartesianFromSpherical(range, radians(azimuth), radians(elevation));
  const ground = [point[0], point[1], 0];
  const inverse = angularCoordinates(point);
  return <div className="extra-lab">
    <Slider name="Slant range (m)" min={0} max={12} value={range} onChange={setRange} />
    <Slider name="Azimuth (°)" min={-180} max={180} value={azimuth} onChange={setAzimuth} />
    <Slider name="Elevation (°)" min={-90} max={90} value={elevation} onChange={setElevation} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
    <SpatialPlot label="Three-dimensional station return with horizontal projection" extent={13} viewDeg={view}
      lines={[
        { name: 'Slant range', to: point, tone: color.lime },
        { name: 'Ground projection', to: ground, tone: color.teal },
        { name: 'Height', from: ground, to: point, tone: color.teal, dashed: true },
      ]}
      points={[{ name: 'Return', position: point, tone: color.lime }]} />
    <Legend items={[[ 'Slant range', color.lime ], [ 'Horizontal radius and height', color.teal ]]} />
    <Metrics items={[
      ['Cartesian x, y, z', tuple(point) + ' m'],
      ['Horizontal radius, height', tuple([inverse.radiusM, point[2]]) + ' m'],
      ['Identifiable azimuth', inverse.azimuthRad === null ? 'Undefined' : azimuth + '°'],
    ]} />
    <p className="lab-caption">Orthographic view with fixed tilt. The View azimuth control turns the drawing, leaving the coordinates unchanged.</p>
  </div>;
}
