import React, { useState } from 'react';
import { contactTime, stoppingDistance, stoppingState } from './motion.js';
import {
  Arrow, c, ControlGroup, Cross, Drawing, Ground, inUnit, Lab, Label, Legend, Metrics, Person, Playback, PlotStage, RoverSide, Slider, tone, usePlayhead,
} from './LabParts.jsx';

const rangeError = 0.05;
const required = 0.1;

function Scene({ speed, delay, braking, distance, walking, person, time: clockTime }) {
  const stop = stoppingDistance(speed, delay, braking);
  const time = Math.min(clockTime, contactTime(speed, delay, braking, distance, walking) ?? Infinity);
  const now = stoppingState(speed, delay, braking, time);
  const other = distance - walking * time;
  const touching = other <= now.travelled + 1e-6;
  return <Drawing height={232} label={`The rover has gone ${inUnit('m')(now.travelled)} since detection. The obstacle is ${inUnit('m')(Math.max(0, other - now.travelled))} from its front.`}>
    {width => {
      const s = (width - 76) / 2.4;
      const px = value => 52 + value * s;
      const front = px(Math.min(now.travelled, Math.max(0, other)));
      const total = stop.reacting + stop.braking;
      return <>
        <Ground x1={6} x2={width - 6} y={142} />
        <RoverSide x={front - 24} ground={142} scale={0.7} />
        {!person && <rect x={px(distance)} y="98" width="30" height="44" rx="3" fill={tone.world} fillOpacity=".5" stroke={tone.world} strokeWidth="2" />}
        {person && <Person x={px(Math.max(now.travelled, other)) + 10} ground={142} scale={0.95} />}
        {walking > 0 && <Arrow x1={px(Math.max(now.travelled, other)) + 20} y1={78} x2={px(Math.max(now.travelled, other)) - 6} y2={78} color={tone.fault} width={2.4} />}
        {now.speed > 0.01 && !touching && <Arrow x1={front - 24} y1={74} x2={front - 20 + now.speed * 46} y2={74} color={tone.body} width={3} />}
        {touching && <Cross x={front + 4} y={116} size={10} />}
        <rect x={px(0)} y="164" width={stop.reacting * s} height="22" fill={tone.limit} fillOpacity=".35" stroke={tone.limit} strokeWidth="1.8" />
        <rect x={px(stop.reacting)} y="164" width={stop.braking * s} height="22" fill={tone.body} fillOpacity=".3" stroke={tone.body} strokeWidth="1.8" />
        <line x1={px(distance)} x2={px(distance)} y1="150" y2="196" stroke={tone.fault} strokeWidth="2.6" />
        <path d={`M${px(0)} 196H${px(2.3)}`} stroke={tone.world} strokeWidth="1.6" />
        {[0, 0.5, 1, 1.5, 2].map(value => <g key={value}><path d={`M${px(value)} 196v6`} stroke={tone.world} strokeWidth="1.6" /><Label x={px(value)} y={218} size={13} mono tone={c.muted}>{value}</Label></g>)}
        <Label x={width - 8} y={24} anchor="end" size={13} tone={touching ? tone.fault : c.ink}>{touching ? 'contact' : now.speed > 0.001 ? `moving at ${inUnit('m/s')(now.speed)}` : `stopped after ${inUnit('m')(total)}`}</Label>
        <Label x={8} y={24} anchor="start" size={13}>{touching ? 'too late to stop' : time < delay ? 'still reacting' : now.speed > 0.001 ? 'braking' : 'at rest'}</Label>
      </>;
    }}
  </Drawing>;
}

export default function StoppingLab({ person = false }) {
  const [speed, setSpeed] = useState(0.6);
  const [delay, setDelay] = useState(0.25);
  const [braking, setBraking] = useState(0.6);
  const [distance, setDistance] = useState(person ? 0.86 : 0.4);
  const [walking, setWalking] = useState(person ? 0.2 : 0);
  const stop = stoppingDistance(speed, delay, braking);
  const clock = usePlayhead({ duration: 1, rate: 0.35, step: 0.05, initial: 1 });
  const time = clock.time * stop.seconds;
  const travelled = stop.reacting + stop.braking;
  const left = distance - travelled - walking * stop.seconds - (person ? rangeError : 0);
  const passes = person ? left >= required - 1e-9 : left > 0;
  return <Lab caption={person
    ? 'The person keeps walking towards the rover until it halts. Subtract both movements and the possible range error from the measured distance. What is left must be at least 0.10 m.'
    : 'The bar under the ground shows where the rover will stop. Red marks the obstacle. While the rover is still reacting it moves at full speed. Doubling the speed doubles the first part of the bar and makes the second part four times as long.'}>
    <PlotStage formula="distance in metres from the front of the rover" status={passes ? (person ? 'requirement met' : 'stops in time') : (person ? 'requirement failed' : 'too late')} tone={passes ? 'success' : 'danger'}>
      <Scene speed={speed} delay={delay} braking={braking} distance={distance} walking={walking} person={person} time={time} />
    </PlotStage>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s')(time)} after detection`} />
    <Legend items={[['Reacting', tone.limit, 'band'], ['Braking', tone.body, 'band'], [person ? 'Person when detected' : 'Obstacle', tone.fault]]} />
    <ControlGroup title="Rover and surroundings">
      <Slider name="Speed" value={speed} min={0.1} max={1} step={0.05} onChange={setSpeed} format={inUnit('m/s')} />
      <Slider name="Delay" value={delay} min={0} max={0.6} step={0.05} onChange={setDelay} format={inUnit('s')} />
      <Slider name="Braking" value={braking} min={0.4} max={1.5} step={0.05} onChange={setBraking} format={inUnit('m/s²')} />
      <Slider name={person ? 'Person seen at' : 'Obstacle at'} value={distance} min={0.2} max={2} step={0.02} onChange={setDistance} format={inUnit('m')} />
      {person && <Slider name="Walking speed" value={walking} min={0} max={0.5} step={0.05} onChange={setWalking} format={inUnit('m/s')} />}
    </ControlGroup>
    <Metrics items={[
      ['While reacting', inUnit('m')(stop.reacting)], ['While braking', inUnit('m')(stop.braking)], ['Stopping distance', inUnit('m')(travelled)],
      ...(person ? [['Person walks', inUnit('m')(walking * stop.seconds)], ['Range error allowed', inUnit('m')(rangeError)], ['Least distance at halt', inUnit('m')(left)]] : [['Room left', inUnit('m')(left)]]),
    ]} />
  </Lab>;
}
