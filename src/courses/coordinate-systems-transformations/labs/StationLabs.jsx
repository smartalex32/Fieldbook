import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import { applyTransform, inverseRigid, radians } from './geometry.js';
import { covarianceContour, stationChain, yawCovariance } from './station.js';
import SpatialPlot, { tuple } from './SpatialPlot.jsx';

export function ChainLab() {
  const [mountYaw, setMountYaw] = useState(0);
  const [bodyYaw, setBodyYaw] = useState(90);
  const [bodyEast, setBodyEast] = useState(10);
  const [sourceX, setSourceX] = useState(4);
  const [view, setView] = useState(38);
  const pointSensorM = [sourceX, 0, 1];
  const body = [bodyEast, 3, 0];
  const chain = stationChain({ pointSensorM, mountYawRad: radians(mountYaw),
    bodyYawRad: radians(bodyYaw), bodyEastM: bodyEast });
  const recovered = applyTransform(inverseRigid(chain.sensorToWorld), chain.pointWorldM);

  return <div className="extra-lab">
    <Slider name="Sensor mount yaw (°)" min={-180} max={180} value={mountYaw} onChange={setMountYaw} />
    <Slider name="Body yaw (°)" min={-180} max={180} value={bodyYaw} onChange={setBodyYaw} />
    <Slider name="Body east offset (m)" min={0} max={12} value={bodyEast} onChange={setBodyEast} />
    <Slider name="Return sensor x (m)" min={0} max={8} value={sourceX} onChange={setSourceX} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
    <SpatialPlot label="Station world frame showing body origin, sensor origin and return"
      extent={23} viewDeg={view} axes={['E', 'N', 'U']}
      lines={[
        { name: 'Body displacement', to: body, tone: color.muted, dashed: true },
        { name: 'Mount offset', from: body, to: chain.originWorldM, tone: color.teal },
        { name: 'Return offset', from: chain.originWorldM, to: chain.pointWorldM, tone: color.lime },
      ]}
      points={[
        { name: 'Body origin', position: body, tone: color.muted },
        { name: 'Sensor origin', position: chain.originWorldM, tone: color.teal },
        { name: 'Return', position: chain.pointWorldM, tone: color.lime },
      ]} />
    <Legend items={[[ 'Body origin', color.muted ], [ 'Sensor origin', color.teal ], [ 'Return', color.lime ]]} />
    <Metrics items={[
      ['Return in sensor (m)', tuple(pointSensorM)],
      ['Return in body (m)', tuple(chain.pointBodyM)],
      ['Sensor origin in world (m)', tuple(chain.originWorldM)],
      ['Return in world (m)', tuple(chain.pointWorldM)],
      ['Inverse to sensor (m)', tuple(recovered)],
    ]} />
    <p className="lab-caption">World axes are east, north and up. The mount offset is fixed at (1, 0, 2) m in body axes, and both turns are yaw only. The line from sensor origin to return represents a mapped displacement.</p>
  </div>;
}

export function UncertaintyLab() {
  const [yaw, setYaw] = useState(45);
  const [sigmaX, setSigmaX] = useState(2);
  const [sigmaY, setSigmaY] = useState(1);
  const covariance = yawCovariance(radians(yaw), sigmaX, sigmaY);
  const original = covarianceContour(0, sigmaX, sigmaY);
  const rotated = covarianceContour(radians(yaw), sigmaX, sigmaY);
  return <div className="extra-lab">
    <Slider name="Known yaw (°)" min={-180} max={180} value={yaw} onChange={setYaw} />
    <Slider name="Sensor x standard deviation (m)" min={0.25} max={4} step={0.25} value={sigmaX} onChange={setSigmaX} />
    <Slider name="Sensor y standard deviation (m)" min={0.25} max={4} step={0.25} value={sigmaY} onChange={setSigmaY} />
    <Axes label="Position-error contours from sensor and rotated world covariance" xLabel="First error component (m)"
      yLabel="Second error component (m)" xTicks={[-4, -2, 0, 2, 4]} yTicks={[-4, -2, 0, 2, 4]}
      xDomain={[-4.5, 4.5]} yDomain={[-4.5, 4.5]} square>
      {(x, y) => [[rotated, color.lime], [original, color.teal]].map(([contour, tone], i) =>
        <polyline key={tone} points={contour.map(([east, north]) => x(east) + ',' + y(north)).join(' ')}
          fill="none" stroke={tone} strokeWidth="2.5" strokeDasharray={i ? '4 3' : undefined} />)}
    </Axes>
    <Legend items={[[ 'World errors', color.lime ], [ 'Sensor errors (dashed)', color.teal ]]} />
    <Metrics items={[
      ['World covariance row E (m²)', tuple(covariance[0])],
      ['World covariance row N (m²)', tuple(covariance[1])],
    ]} />
    <p className="lab-caption">Independent sensor-axis errors and exactly known yaw. Both contours are centred on the mean in their respective frames. They show squared Mahalanobis distance 1, the quadratic distance defined by the inverse covariance.</p>
  </div>;
}
