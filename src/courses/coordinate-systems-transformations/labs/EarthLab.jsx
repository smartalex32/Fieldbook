import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { add, degrees, radians } from './geometry.js';
import { ecefToEnu, ecefToToyInertial, enuToNed, geodeticToEcef, station, wgs84 } from './earth.js';
import { tuple } from './SpatialPlot.jsx';

export default function EarthLab({ initialHours = 0 }) {
  const [latitude, setLatitude] = useState(degrees(station.latitudeRad));
  const [longitude, setLongitude] = useState(degrees(station.longitudeRad));
  const [height, setHeight] = useState(station.heightM);
  const [probe, setProbe] = useState(10);
  const [hours, setHours] = useState(initialHours);
  const phi = radians(latitude);
  const lambda = radians(longitude);
  const origin = geodeticToEcef(phi, lambda, height);
  const enu = ecefToEnu(add(origin, [0, probe, 0]), origin, phi, lambda);
  const inertial = ecefToToyInertial(origin, hours * 3600);
  const equatorialRadiusKm = wgs84.semiMajorM / 1000;
  const fixedXY = origin.slice(0, 2).map(m => m / 1000);
  const inertialXY = inertial.slice(0, 2).map(m => m / 1000);
  return <div className="extra-lab">
    <Slider name="Geodetic latitude (°)" min={-90} max={90} value={latitude} onChange={setLatitude} />
    <Slider name="Longitude, east positive (°)" min={-180} max={179} value={longitude} onChange={setLongitude} />
    <Slider name="Ellipsoidal height (m)" min={-100} max={1000} value={height} onChange={setHeight} />
    <Slider name="ECEF +Y probe (m)" min={0} max={100} value={probe} onChange={setProbe} />
    <Slider name="Elapsed time since alignment (h)" min={0} max={24} step={0.25} value={hours} onChange={setHours} />
    <Axes label="View down the north spin axis showing Earth-fixed and toy inertial components"
      xLabel="X (km)" yLabel="Y (km)" xTicks={[-6000, 0, 6000]} yTicks={[-6000, 0, 6000]}
      xDomain={[-7200, 7200]} yDomain={[-7200, 7200]} square>
      {(x, y) => <>
        <circle cx={x(0)} cy={y(0)} r={x(equatorialRadiusKm) - x(0)} fill="none" stroke={color.muted} />
        {[[fixedXY, color.lime], [inertialXY, color.teal]].map(([v, tone], i) =>
          <g key={tone}>
            <line x1={x(0)} y1={y(0)} x2={x(v[0])} y2={y(v[1])} stroke={tone} strokeWidth="2.5"
              strokeDasharray={i ? '4 3' : undefined} />
            <circle cx={x(v[0])} cy={y(v[1])} r={i ? 3 : 5} fill={tone} />
          </g>)}
      </>}
    </Axes>
    <Legend items={[[ 'Earth-fixed components', color.lime ], [ 'Toy inertial components (dashed)', color.teal ]]} />
    <Metrics items={[
      ['Anchor ECEF (m)', tuple(origin, 1)],
      ['Anchor toy inertial (m)', tuple(inertial, 1)],
      ['Probe east, north, up (m)', tuple(enu)],
      ['Probe north, east, down (m)', tuple(enuToNed(enu))],
    ]} />
    <p className="lab-caption">The plot shows equatorial components on a common numerical scale. The WGS 84 ellipsoid gives the anchor and the probe always points along ECEF +Y. At a pole the chosen longitude fixes local heading. The time model uses constant spin and aligned axes at zero hours.</p>
  </div>;
}
