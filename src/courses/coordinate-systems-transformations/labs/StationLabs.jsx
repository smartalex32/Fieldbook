import React, { useState } from 'react';
import { Bench, tone } from '../../../components/lab/Apparatus.jsx';
import { PlotStage, StagePair } from '../../../components/lab/LabBench.jsx';
import { Axes, Slider } from '../../../components/lab/PlotKit.jsx';
import { applyTransform, inverseRigid, radians } from './geometry.js';
import { mastDetail } from '../figures/station.jsx';
import { covarianceContour, mastPlan, stationChain, yawCovariance } from './station.js';
import SpatialPlot, { Components, Key, tuple } from './SpatialPlot.jsx';

export function ChainLab() {
  const [mountYaw, setMountYaw] = useState(0);
  const [bodyYaw, setBodyYaw] = useState(90);
  const [bodyEast, setBodyEast] = useState(10);
  const [sourceX, setSourceX] = useState(4);
  const [view, setView] = useState(38);
  const pointSensorM = [sourceX, 0, 1];
  const chain = stationChain({ pointSensorM, mountYawRad: radians(mountYaw),
    bodyYawRad: radians(bodyYaw), bodyEastM: bodyEast });
  const { base: body, sensor, tip } = mastPlan(chain);
  const mount = applyTransform(chain.sensorToBody, [0, 0, 0]);
  const recovered = applyTransform(inverseRigid(chain.sensorToWorld), chain.pointWorldM);

  const pathHint = radius => radius < 1e-9 ? 'Return stays on the yaw axis.' :
    'Dotted return path · radius ' + radius.toFixed(2) + ' m';

  return <Bench controls={<>
    <Slider name="Sensor mount yaw (°)" min={-180} max={180} value={mountYaw} onChange={setMountYaw} />
    <Slider name="Body yaw (°)" min={-180} max={180} value={bodyYaw} onChange={setBodyYaw} />
    <Slider name="Body east offset (m)" min={0} max={12} value={bodyEast} onChange={setBodyEast} />
    <Slider name="Return sensor x (m)" min={0} max={8} value={sourceX} onChange={setSourceX} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
  </>} metrics={[
    ['Return in sensor', tuple(pointSensorM) + ' m'],
    ['Return in body', tuple(chain.pointBodyM) + ' m'],
    ['Sensor origin in world', tuple(chain.originWorldM) + ' m'],
    ['Return in world', tuple(chain.pointWorldM) + ' m'],
    ['Inverse to sensor', tuple(recovered) + ' m'],
  ]} takeaway={`The same sensor reading ${tuple(pointSensorM)} m lands at ${tuple(chain.pointWorldM)} m in the world. Changing body yaw turns the mount and the return together.`}
    notes="Each dotted path shows where the return can go as one yaw changes. The first uses mount yaw and the second uses body yaw. The mount sits at (1, 0, 2) m in body coordinates. Each view has its own scale. Turning the camera leaves all readings unchanged.">
    <StagePair>
      <PlotStage formula="1 · Sensor → body" status={mountYaw + '° yaw'} captionLeft="Body axes · 10 m ring"
        captionRight={pathHint(sourceX)}>
        <SpatialPlot label="Mount and return relative to the body origin" extent={10} viewDeg={view}
          lines={[
            { name: 'Mount', to: mount, color: tone.teal },
            { name: 'Return', from: mount, to: chain.pointBodyM, color: tone.lime },
          ]}
          points={[
            { name: 'Sensor', position: mount, color: tone.teal, square: true },
            { name: 'Return', position: chain.pointBodyM, yawOrigin: mount, color: tone.lime },
          ]} />
        <Key items={[[ 'Mount offset', tone.teal, 'solid' ], [ 'Return', tone.lime, 'dot' ]]} />
      </PlotStage>
      <PlotStage formula="2 · Body → world" status={bodyYaw + '° yaw'} captionLeft="East, north, up · 23 m ring"
        captionRight={pathHint(Math.hypot(...chain.pointBodyM.slice(0, 2)))}>
        <SpatialPlot label="Station world frame showing body origin, sensor origin and return"
          extent={23} viewDeg={view} axes={['E', 'N', 'U']}
          lines={[
            { name: 'Body displacement', to: body, color: tone.muted, dash: '6 4' },
            { name: 'Mount offset', from: body, to: chain.originWorldM, color: tone.teal },
            { name: 'Return offset', from: chain.originWorldM, to: chain.pointWorldM, color: tone.lime },
          ]}
          points={[
            { name: 'Body origin', position: body, color: tone.muted },
            { name: 'Sensor origin', position: chain.originWorldM, color: tone.teal, square: true },
            { name: 'Return', position: chain.pointWorldM, yawOrigin: body, color: tone.lime },
          ]} />
        <Key items={[[ 'To body', tone.muted, 'dashed' ], [ 'Mount', tone.teal, 'solid' ], [ 'Return', tone.lime, 'dot' ]]} />
      </PlotStage>
    </StagePair>
    <PlotStage formula="3 · Plan from above" status={'Base ' + tuple(body, 0) + ' m'}
      captionLeft="Both rings centre on the mast base. Their labels give radii. The square moves on a 1 m circle."
      captionRight="North stays up as you turn the 3D views.">
      <svg viewBox="0 0 400 251" role="img" aria-label={'Sensor and return east and north of the base in metres, ' + tuple(sensor.slice(0, 2)) + ' and ' + tuple(tip.slice(0, 2))}
        style={{ width: '100%', maxWidth: 520, margin: 'auto', display: 'block' }}>
        {mastDetail(sensor, tip, tone.lime)}
      </svg>
    </PlotStage>
  </Bench>;
}

export function UncertaintyLab() {
  const [yaw, setYaw] = useState(45);
  const [sigmaX, setSigmaX] = useState(2);
  const [sigmaY, setSigmaY] = useState(1);
  const angle = radians(yaw);
  const covariance = yawCovariance(angle, sigmaX, sigmaY);
  const original = covarianceContour(0, sigmaX, sigmaY);
  const rotated = covarianceContour(angle, sigmaX, sigmaY);
  const isotropic = sigmaX === sigmaY;
  const cross = covariance[0][1];
  const aligned = Math.abs(cross) < 1e-10;
  const span = 3;
  const ticks = [-span, 0, span];
  const domain = [-1.12 * span, 1.12 * span];
  return <Bench controls={<>
    <Slider name="Known yaw (°)" min={-180} max={180} value={yaw} onChange={setYaw} />
    <Slider name="Sensor x standard deviation (m)" min={0.25} max={3} step={0.25} value={sigmaX} onChange={setSigmaX} />
    <Slider name="Sensor y standard deviation (m)" min={0.25} max={3} step={0.25} value={sigmaY} onChange={setSigmaY} />
  </>} metrics={[
    ['World covariance row E', tuple(covariance[0], 3) + ' m²'],
    ['World covariance row N', tuple(covariance[1], 3) + ' m²'],
  ]} takeaway={isotropic ? 'Equal spreads give a circle. Turning it leaves the covariance unchanged at every yaw.'
    : aligned ? 'The principal axes line up with east and north, so the cross term vanishes.'
    : `The tilted ellipse gives a ${cross > 0 ? 'positive' : 'negative'} east–north covariance. The two variances still add to ${(sigmaX ** 2 + sigmaY ** 2).toFixed(3)} m².`}
    notes="The sensor errors are independent and yaw is known exactly. The ellipse reaches one standard deviation from its centre along each main axis. Yaw turns it about fixed world up. Both scales stay fixed so spreads can be compared across settings.">
    <StagePair>
      <PlotStage formula={<span>P<sub>W</sub> = R P<sub>S</sub> Rᵀ</span>} status={yaw + '° yaw'} captionLeft="The dot follows the sensor’s positive x direction even when the two spreads are equal.">
        <Axes label="Position-error contours from sensor and rotated world covariance" xLabel="First error component (m)"
          yUnit="Second error component (m)" xTicks={ticks} yTicks={ticks}
          xDomain={domain} yDomain={domain} square fitContainer>
          {(x, y) => <>
            {[[rotated, tone.lime], [original, tone.teal]].map(([contour, color], i) =>
              <polygon key={color} points={contour.map(([east, north]) => x(east) + ',' + y(north)).join(' ')}
                fill={color} fillOpacity=".10" stroke={color} strokeWidth="2.5" strokeDasharray={i ? '5 4' : undefined} />)}
            <line x1={x(0)} y1={y(0)} x2={x(rotated[0][0])} y2={y(rotated[0][1])} stroke={tone.ink} strokeWidth="2" />
            <circle cx={x(rotated[0][0])} cy={y(rotated[0][1])} fill={tone.ink} r="4" />
            {!isotropic && [0, 16].map(i => <line key={i} x1={x(rotated[i][0])} y1={y(rotated[i][1])}
              x2={x(-rotated[i][0])} y2={y(-rotated[i][1])} stroke={tone.lime} strokeWidth="1.5" />)}
          </>}
        </Axes>
        <Key items={[[ 'World errors', tone.lime, 'solid' ], [ 'Sensor errors', tone.teal, 'dashed' ]]} />
      </PlotStage>
      <PlotStage formula="World covariance" status={aligned ? 'Zero cross term' : 'Tilted axes'}>
        <Components label="East and north variances and their signed cross term" limit={span ** 2} unit="Covariance (m²)" digits={3}
          rows={[[ 'E, E', covariance[0][0], tone.blue ], [ 'E, N', cross, tone.lime ], [ 'N, N', covariance[1][1], tone.blue ]]} />
      </PlotStage>
    </StagePair>
  </Bench>;
}
