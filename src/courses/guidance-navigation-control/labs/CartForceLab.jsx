import React, { useState } from 'react';
import { cartSpeed } from './plants.js';
import { Arrow, c, ControlGroup, Curve, Drawing, FigurePlot, Ground, inUnit, Lab, Label, Legend, Metrics, Playback, PlotStage, RoverSide, samples, Slider, StagePair, tone, usePlayhead } from './LabParts.jsx';

const seconds = 12;

function Forces({ push, drag, load, speed, most }) {
  return <Drawing height={250} maxWidth={440} label={`The cart moves at ${inUnit('metres per second')(speed)}. Push ${push.toFixed(1)} newtons, drag ${drag.toFixed(1)} newtons, load ${load.toFixed(1)} newtons.`}>
    {width => {
      const middle = width / 2;
      const s = Math.min(8, (middle - 46) / most);
      const net = push - drag - load;
      const bar = (y, size, side, color, name) => size > 0.05 && <g>
        <Arrow x1={middle + side * 38} y1={y} x2={middle + side * (38 + Math.max(size * s, 9))} y2={y} color={color} width={3.4} />
        <Label x={middle + side * 42} y={y - 9} anchor={side > 0 ? 'start' : 'end'} size={13} tone={color}>{`${name} ${size.toFixed(1)} N`}</Label>
      </g>;
      return <>
        <Label x={8} y={20} anchor="start" size={13}>{`speed ${inUnit('m/s')(speed)}`}</Label>
        <Ground x1={8} x2={width - 8} y={150} />
        <RoverSide x={middle} ground={150} mast={false} />
        {bar(124, push, 1, tone.wanted, 'push')}
        {bar(drag >= 0 ? 124 : 82, Math.abs(drag), drag >= 0 ? -1 : 1, tone.fault, 'drag')}
        {bar(82, load, -1, tone.limit, 'load')}
        <line x1={middle} x2={middle} y1="186" y2="222" stroke={tone.world} strokeWidth="1.6" />
        {Math.abs(net) > 0.05 ? <Arrow x1={middle} y1={204} x2={middle + Math.sign(net) * Math.max(Math.abs(net) * s, 9)} y2={204} color={tone.body} width={5} /> : <circle cx={middle} cy="204" r="5" fill={tone.body} />}
        <Label x={middle} y={242} size={13} tone={tone.body}>{Math.abs(net) > 0.05 ? `left over: ${inUnit('N', 1)(net)}` : 'the forces balance'}</Label>
      </>;
    }}
  </Drawing>;
}

function SpeedTrace({ plant, time, parts }) {
  const total = t => cartSpeed(plant, t);
  const steady = (plant.force + plant.disturbance) / plant.drag;
  return <Drawing height={250} maxWidth={440} label={`Speed over twelve seconds, approaching ${inUnit('metres per second')(steady)}.`}>
    {width => <FigurePlot x={44} y={32} w={width - 60} h={168} xDomain={[0, seconds]} yDomain={[-2, 5]} xTicks={[0, 4, 8, 12]} yTicks={[-2, 0, 2, 4]} yLabel="Speed (m/s)" xLabel="Time (s)">{(px, py) => <>
      <line x1={px(0)} x2={px(seconds)} y1={py(steady)} y2={py(steady)} stroke={tone.wanted} strokeWidth="2" strokeDasharray="4 4" />
      {parts && <>
        <Curve points={samples(t => cartSpeed({ ...plant, start: 0 }, t), 0, seconds)} px={px} py={py} tone={tone.limit} dash="8 4" />
        <Curve points={samples(t => plant.start * Math.exp(-plant.drag * t / plant.mass), 0, seconds)} px={px} py={py} tone={tone.second} dash="2 5" width={3} />
      </>}
      <Curve points={samples(total, 0, seconds)} px={px} py={py} width={3} />
      <circle cx={px(time)} cy={py(total(time))} r="6" fill={tone.body} stroke={c.plot} strokeWidth="2" />
    </>}</FigurePlot>}
  </Drawing>;
}

export default function CartForceLab({ parts = false }) {
  const [force, setForce] = useState(8);
  const [mass, setMass] = useState(10);
  const [drag, setDrag] = useState(4);
  const [load, setLoad] = useState(0);
  const [start, setStart] = useState(parts ? 1 : 0);
  const clock = usePlayhead({ duration: seconds, rate: 2, step: 1, initial: parts ? 2.5 : 1 });
  const plant = { mass, drag, force, disturbance: -load, start };
  const speed = cartSpeed(plant, clock.time);
  const net = force - load - drag * speed;
  return <Lab caption={parts
    ? 'The solid curve is always the sum of the other two. The dashed part is what the push does from rest. The dotted part is the starting speed dying away by itself.'
    : 'Drag grows with speed, so less and less of the push is left over. The speed settles when nothing is left over. A heavier cart settles at the same speed but takes longer to get there. If the load is larger than the push, the cart rolls backwards.'}>
    <StagePair>
      <PlotStage formula="forces on the cart now"><Forces push={force} drag={drag * speed} load={load} speed={speed} most={parts ? 24 : 13} /></PlotStage>
      <PlotStage formula="its speed over time"><SpeedTrace plant={plant} time={clock.time} parts={parts} /></PlotStage>
    </StagePair>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 12.0 s`} />
    <Legend items={[['Speed', tone.body], ...(parts ? [['From the push', tone.limit, 'dashed'], ['From the start', tone.second, 'dashed']] : []), ['Final speed', tone.wanted, 'dashed']]} />
    <ControlGroup title="Cart">
      <Slider name="Push" value={force} min={0} max={12} step={1} onChange={setForce} format={inUnit('N', 0)} />
      <Slider name="Mass" value={mass} min={5} max={30} step={5} onChange={setMass} format={inUnit('kg', 0)} />
      <Slider name="Drag" value={drag} min={3} max={8} step={1} onChange={setDrag} format={inUnit('N·s/m', 0)} />
      {parts ? <Slider name="Starting speed" value={start} min={-1.5} max={3} step={0.5} onChange={setStart} format={inUnit('m/s', 1)} />
        : <Slider name="Opposing load" value={load} min={0} max={6} step={1} onChange={setLoad} format={inUnit('N', 0)} />}
    </ControlGroup>
    <Metrics items={parts
      ? [['Speed now', inUnit('m/s')(speed)], ['Part from the push', inUnit('m/s')(speed - start * Math.exp(-drag * clock.time / mass))], ['Part from the start', inUnit('m/s')(start * Math.exp(-drag * clock.time / mass))], ['Time constant', inUnit('s')(mass / drag)]]
      : [['Speed now', inUnit('m/s')(speed)], ['Acceleration now', inUnit('m/s²')(net / mass)], ['Final speed', inUnit('m/s')((force - load) / drag)]]} />
  </Lab>;
}
