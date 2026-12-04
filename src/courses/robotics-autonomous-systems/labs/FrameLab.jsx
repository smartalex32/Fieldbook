import React, { useState } from 'react';
import { Axes, Legend, Metrics, Slider, color } from '../../../components/lab/PlotKit.jsx';
import { composeTransforms, inverseTransform, radians, transformPoint } from './geometry.js';

const ticks = [-2, 0, 2, 4];

function ReferenceFrame({ origin, heading, length, label, tone, x, y, sensor = false }) {
  const pose = { translation: origin, heading };
  const forward = transformPoint(pose, [length, 0]);
  const left = transformPoint(pose, [0, length]);
  return <g fill={tone} stroke={tone}>
    <line x1={x(origin[0])} y1={y(origin[1])} x2={x(forward[0])} y2={y(forward[1])} strokeWidth="2" />
    <line x1={x(origin[0])} y1={y(origin[1])} x2={x(left[0])} y2={y(left[1])} strokeDasharray="3 2" />
    {sensor
      ? <rect x="-3" y="-3" width="6" height="6" transform={`translate(${x(origin[0])} ${y(origin[1])}) rotate(45)`} />
      : <circle cx={x(origin[0])} cy={y(origin[1])} r="3" />}
    <rect x={x(forward[0]) - 2.5} y={y(forward[1]) - 2.5} width="5" height="5" />
    <text x={x(origin[0]) + 5} y={y(origin[1]) + (sensor ? -7 : 13)} stroke="none">{label}</text>
  </g>;
}

export default function FrameLab() {
  const [heading, setHeading] = useState(90);
  const [mount, setMount] = useState(0.5);
  const [range, setRange] = useState(2);
  const base = { translation: [1, 2], heading: radians(heading) };
  const sensor = composeTransforms(base, { translation: [mount, 0], heading: 0 });
  const observation = transformPoint(sensor, [range, 0]);
  const recovered = transformPoint(inverseTransform(sensor), observation);
  const pointText = point => `(${point.map(v => v.toFixed(2)).join(', ')}) m`;

  return <>
    <div className="extra-controls">
      <Slider name="Base heading (°)" value={heading} min={-180} max={180} step={5} onChange={setHeading} format={value => `${value}°`} />
      <Slider name="Mount offset (m)" value={mount} min={0.25} max={1} step={0.05} onChange={setMount} format={value => `${value.toFixed(2)} m`} />
      <Slider name="Sensor range (m)" value={range} min={0.5} max={2.5} step={0.1} onChange={setRange} format={value => `${value.toFixed(1)} m`} />
    </div>
    <Axes label={`Map, base and sensor frames. Map observation at ${pointText(observation)}.`}
      xLabel="map x (m)" yLabel="map y (m)" xTicks={ticks} yTicks={ticks} xDomain={[-2.7, 5.7]} yDomain={[-2, 6.4]} square>
      {(x, y) => <>
        <line x1={x(sensor.translation[0])} y1={y(sensor.translation[1])} x2={x(observation[0])} y2={y(observation[1])}
          stroke={color.amber} strokeWidth="1.5" strokeDasharray="4 3" />
        <ReferenceFrame origin={[0, 0]} heading={0} length={0.7} label="map" tone={color.muted} x={x} y={y} />
        <ReferenceFrame origin={base.translation} heading={base.heading} length={0.7} label="base" tone={color.lime} x={x} y={y} />
        <ReferenceFrame origin={sensor.translation} heading={sensor.heading} length={0.4} label="sensor" tone={color.teal} x={x} y={y} sensor />
        <path d={`M${x(observation[0]) - 4} ${y(observation[1])}h8m-4 -4v8`} stroke={color.amber} strokeWidth="2" />
      </>}
    </Axes>
    <Legend items={[[ 'Base origin (circle)', color.lime ], [ 'Sensor origin (diamond)', color.teal ], [ 'Observation (+)', color.amber ]]} />
    <Metrics items={[[ 'Sensor origin in map', pointText(sensor.translation) ], [ 'Observation in map', pointText(observation) ], [ 'Recovered in sensor', pointText(recovered) ]]} />
    <p className="lab-caption">The frame x axis is solid with a square end and y is dashed. This planar sensor shares the base yaw, with a static forward mount and an ideal point measurement.</p>
  </>;
}
