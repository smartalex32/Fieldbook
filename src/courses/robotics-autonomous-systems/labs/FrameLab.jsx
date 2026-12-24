import React, { useState } from 'react';
import { composeTransforms, inverseTransform, radians, transformPoint } from './geometry.js';
import {
  angleText, Arrow, Axes2, c, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, pointText, RoverTop, Slider, StagePair, Target, tone,
} from './LabParts.jsx';

function MapView({ base, sensor, observation }) {
  return <Drawing height={width => Math.min(width, 360)} maxWidth={440} label={`Map seen from above. The marker is at ${pointText(observation)} in map coordinates.`}>
    {(width, height) => {
      const s = Math.min(width, height) / 8.2;
      const px = x => width / 2 + (x - 1) * s;
      const py = y => height / 2 - (y - 2) * s;
      const cells = [-3, -2, -1, 0, 1, 2, 3, 4, 5];
      return <>
        <g stroke={c.grid} strokeWidth="1">
          {cells.map(value => <g key={value}><line x1={px(value)} x2={px(value)} y1={py(-2)} y2={py(6)} /><line x1={px(-3)} x2={px(5)} y1={py(value + 1)} y2={py(value + 1)} /></g>)}
        </g>
        <Arrow x1={px(0)} y1={py(0)} x2={px(base.translation[0])} y2={py(base.translation[1])} color={tone.map} width={2.2} dashed="6 4" />
        <Axes2 x={px(0)} y={py(0)} length={0.9 * s} color={tone.map} axes={['', '']} name="map" nameAt={[0, 19]} />
        <RoverTop x={px(1)} y={py(2)} heading={base.heading * 180 / Math.PI} scale={s / 34} />
        <Arrow x1={px(sensor.translation[0])} y1={py(sensor.translation[1])} x2={px(observation[0])} y2={py(observation[1])} color={tone.sensed} width={2.6} />
        <rect x="-5" y="-5" width="10" height="10" transform={`translate(${px(sensor.translation[0])} ${py(sensor.translation[1])}) rotate(45)`} fill={tone.sensed} stroke={c.plot} strokeWidth="1.6" />
        <Target x={px(observation[0])} y={py(observation[1])} color={tone.wanted} />
      </>;
    }}
  </Drawing>;
}

/** The same marker written three ways, in the order the lab computes them. */
function Steps({ mount, range, heading, observation }) {
  const inBase = [mount + range, 0];
  const turned = transformPoint({ translation: [0, 0], heading }, inBase);
  const rows = [
    ['from the sensor', pointText([range, 0]), tone.sensed], ['add the mount', pointText(inBase), tone.body],
    ['turn with the rover', pointText(turned), tone.body], ['add the rover position', pointText(observation), tone.map],
  ];
  return <Drawing height={284} maxWidth={440} label={rows.map(([name, value]) => name + ' ' + value).join(', ')}>
    {width => rows.map(([name, value, color], index) => {
      const y = 8 + index * 70;
      return <g key={name}>
        <rect x="8" y={y} width={width - 16} height="50" rx="5" fill={color} fillOpacity=".1" stroke={color} strokeWidth="1.8" />
        <Label x={width / 2} y={y + 20} size={13}>{name}</Label>
        <Label x={width / 2} y={y + 39} size={13} mono>{value}</Label>
        {index < 3 && <Arrow x1={width / 2} y1={y + 52} x2={width / 2} y2={y + 68} color={tone.world} />}
      </g>;
    })}
  </Drawing>;
}

export default function FrameLab() {
  const [heading, setHeading] = useState(90);
  const [mount, setMount] = useState(0.5);
  const [range, setRange] = useState(2);
  const base = { translation: [1, 2], heading: radians(heading) };
  const sensor = composeTransforms(base, { translation: [mount, 0], heading: 0 });
  const observation = transformPoint(sensor, [range, 0]);
  const recovered = transformPoint(inverseTransform(sensor), observation);

  return <Lab caption="The rover stays at (1, 2) m on the map. Turning it swings the sensor and the marker round together. The marker is always straight ahead of the sensor, and only its map coordinates change.">
    <StagePair>
      <PlotStage formula="on the map, 1 m squares"><MapView base={base} sensor={sensor} observation={observation} /></PlotStage>
      <PlotStage formula="step by step"><Steps mount={mount} range={range} heading={base.heading} observation={observation} /></PlotStage>
    </StagePair>
    <Legend items={[['Rover position on the map', tone.map, 'dashed'], ['Sensor reading', tone.sensed], ['Marker', tone.wanted]]} />
    <ControlGroup title="Rover and sensor">
      <Slider name="Rover heading" value={heading} min={-180} max={180} step={5} onChange={setHeading} format={angleText} />
      <Slider name="Sensor mount" value={mount} min={0.25} max={1} step={0.05} onChange={setMount} format={inUnit('m')} />
      <Slider name="Distance to the marker" value={range} min={0.5} max={2.5} step={0.1} onChange={setRange} format={inUnit('m', 1)} />
    </ControlGroup>
    <Metrics items={[['Sensor on the map', pointText(sensor.translation)], ['Marker on the map', pointText(observation)], ['Worked back to the sensor', pointText(recovered)]]} />
  </Lab>;
}
