import React, { useState } from 'react';
import { Axes, color, Legend, Metrics, Slider } from '../../../components/lab/PlotKit.jsx';
import {
  applyMatrix, axisAngleQuaternion, axisAngleRotation, eulerRotation, quaternionRotation, radians, scale, slerp, transpose,
} from './geometry.js';
import SpatialPlot, { tuple } from './SpatialPlot.jsx';

const axisColors = [color.lime, color.teal, color.amber];
const axes = ['x', 'y', 'z'];

export function RotationOrderLab() {
  const [sequence, setSequence] = useState('ZYX');
  const [first, setFirst] = useState(40);
  const [middle, setMiddle] = useState(35);
  const [third, setThird] = useState(15);
  const [view, setView] = useState(38);
  const angles = [first, middle, third].map(radians);
  const bases = [
    ['Intrinsic', transpose(eulerRotation(sequence, angles, true))],
    ['Extrinsic', transpose(eulerRotation(sequence, angles, false))],
  ];
  const locked = sequence === 'ZXZ' ? [0, -180, 180].includes(middle) : Math.abs(middle) === 90;

  return <div className="extra-lab">
    <label className="lab-control extra-control">
      <span>Chronological axes</span>
      <select value={sequence} onChange={event => setSequence(event.target.value)}>
        {['ZYX', 'XYZ', 'ZXZ'].map(order => <option key={order}>{order}</option>)}
      </select>
    </label>
    <Slider name="First angle (°)" min={-180} max={180} value={first} onChange={setFirst} />
    <Slider name="Middle angle (°)" min={-180} max={180} value={middle} onChange={setMiddle} />
    <Slider name="Third angle (°)" min={-180} max={180} value={third} onChange={setThird} />
    <Slider name="View azimuth (°)" min={-180} max={180} value={view} onChange={setView} />
    <Legend items={axes.map((axis, i) => ['Rotated +' + axis, axisColors[i]])} />
    {bases.map(([mode, basis]) => <section key={mode}>
      <p><strong>{mode} {sequence}</strong></p>
      <SpatialPlot label={mode + ' rotation of the basis triad'} extent={1.2} viewDeg={view}
        lines={basis.map((to, i) => ({ name: axes[i], to, tone: axisColors[i] }))}
        points={basis.map((position, i) => ({ name: axes[i], position, tone: axisColors[i] }))} />
      <Metrics items={basis.map((axis, i) => [mode + ' +' + axes[i], tuple(axis)])} />
    </section>)}
    <Metrics items={[[ 'Middle angle', locked ? 'At a gimbal lock' : 'Away from exact gimbal lock' ]]} />
    <p className="lab-caption">Active rotations of a rigid triad with unit-length axes. Intrinsic uses moving axes and extrinsic uses fixed axes. The middle angle can pass the extraction branch to show how the basis changes.</p>
  </div>;
}

export function InterpolationLab() {
  const [start, setStart] = useState(170);
  const [end, setEnd] = useState(-170);
  const [fraction, setFraction] = useState(0.5);
  const [negative, setNegative] = useState(false);
  const axis = [0, 0, 1];
  const a = axisAngleQuaternion(axis, radians(start));
  const b = scale(axisAngleQuaternion(axis, radians(end)), negative ? -1 : 1);
  const interpolated = slerp(a, b, fraction);
  const rawAngle = start * (1 - fraction) + end * fraction;
  const slerpVector = applyMatrix(quaternionRotation(interpolated), [1, 0, 0]);
  const rawVector = applyMatrix(axisAngleRotation(axis, radians(rawAngle)), [1, 0, 0]);

  return <div className="extra-lab">
    <Slider name="Start yaw (°)" min={-180} max={180} value={start} onChange={setStart} />
    <Slider name="End yaw (°)" min={-180} max={180} value={end} onChange={setEnd} />
    <Slider name="Elapsed fraction" min={0} max={1} step={0.01} value={fraction} onChange={setFraction} />
    <label><input type="checkbox" checked={negative} onChange={event => setNegative(event.target.checked)} /> Flip end quaternion sign</label>
    <Axes label="Yaw interpolation comparison using projections of the rotated +x axis" xLabel="x component" yLabel="y component"
      xTicks={[-1, 0, 1]} yTicks={[-1, 0, 1]} xDomain={[-1.15, 1.15]} yDomain={[-1.15, 1.15]} square>
      {(x, y) => <>
        <circle cx={x(0)} cy={y(0)} r={x(1) - x(0)} fill="none" stroke={color.muted} strokeDasharray="2 4" />
        {[[slerpVector, color.lime], [rawVector, color.teal]].map(([v, tone], i) =>
          <g key={tone}>
            <line x1={x(0)} y1={y(0)} x2={x(v[0])} y2={y(v[1])} stroke={tone} strokeWidth="2.5"
              strokeDasharray={i ? '4 3' : undefined} />
            <circle cx={x(v[0])} cy={y(v[1])} r={i ? 3 : 5} fill={tone} />
          </g>)}
      </>}
    </Axes>
    <Legend items={[[ 'Quaternion SLERP', color.lime ], [ 'Raw-angle blend (dashed)', color.teal ]]} />
    <Metrics items={[
      ['End quaternion (w, x, y, z)', tuple(b, 3)],
      ['Interpolated quaternion', tuple(interpolated, 3)],
      ['SLERP direction (x, y)', tuple(slerpVector.slice(0, 2))],
      ['Raw blend yaw', rawAngle.toFixed(1) + '°'],
    ]} />
    <p className="lab-caption">Both turns are about +z. At half-turn separation, equally short quaternion paths can differ between implementations.</p>
  </div>;
}
