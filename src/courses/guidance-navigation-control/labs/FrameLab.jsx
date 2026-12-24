import React, { useState } from 'react';
import { angleText, Arrow, c, ControlGroup, Drawing, inUnit, Lab, Label, Metrics, Playback, PlotStage, RoverTop, samples, Slider, tone, usePlayhead } from './LabParts.jsx';

const seconds = 3;
const arrow = 1.5; // metres on the map for a speed of 1 m/s
const reach = seconds + arrow; // the farthest an arrow tip can get from the start at 1 m/s
const scaleFor = width => Math.min(40, (width / 2 - 8) / reach);

/** Map position after rolling at constant speed and turn rate. Heading and turn rate in radians. */
const roll = (speed, turn, heading, time) => Math.abs(turn) < 1e-9
  ? [speed * time * Math.cos(heading), speed * time * Math.sin(heading)]
  : [speed / turn * (Math.sin(heading + turn * time) - Math.sin(heading)), speed / turn * (Math.cos(heading) - Math.cos(heading + turn * time))];

function MapView({ degrees, speed, turn, time }) {
  const start = degrees * Math.PI / 180;
  const heading = start + turn * time;
  return <Drawing height={width => 2 * reach * scaleFor(width) + 20} maxWidth={620} label={`Cart on a map facing ${Math.round(heading * 180 / Math.PI)} degrees anticlockwise from east, moving at ${speed.toFixed(1)} metres per second.`}>
    {(width, height) => {
      const s = scaleFor(width);
      const [ox, oy] = [width / 2, height / 2];
      const at = ([x, y]) => [ox + x * s, oy - y * s];
      const path = samples(t => t, 0, time, 60).map(([t]) => at(roll(speed, turn, start, t)));
      const [x, y] = path.at(-1);
      const [vx, vy] = [speed * Math.cos(heading) * arrow * s, -speed * Math.sin(heading) * arrow * s];
      const moving = speed > 0;
      return <>
        <g stroke={c.grid} strokeWidth="1.2">{[-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6].filter(k => Math.abs(k * s) < width / 2).map(k => <g key={k}>
          <line x1={ox + k * s} x2={ox + k * s} y1="8" y2={height - 8} />{Math.abs(k) <= 4 && <line x1="6" x2={width - 6} y1={oy + k * s} y2={oy + k * s} />}</g>)}</g>
        <Label x={8} y={20} anchor="start" size={13} tone={c.muted}>1 m squares</Label>
        <Label x={width - 8} y={height - 12} anchor="end" size={13} tone={tone.second}>x east</Label>
        <Label x={width - 8} y={20} anchor="end" size={13} tone={tone.second}>y north ↑</Label>
        <path d={'M' + path.map(p => p.map(v => v.toFixed(1)).join(' ')).join('L')} fill="none" stroke={tone.body} strokeWidth="2.4" strokeDasharray="6 4" />
        <RoverTop x={x} y={y} heading={heading * 180 / Math.PI} scale={s / 48} />
        {moving && <>
          {Math.abs(vx) > 4 && <Arrow x1={x} y1={y} x2={x + vx} y2={y} color={tone.second} width={2.6} />}
          {Math.abs(vy) > 4 && <Arrow x1={x + vx} y1={y} x2={x + vx} y2={y + vy} color={tone.sensed} width={2.6} />}
          <Arrow x1={x} y1={y} x2={x + vx} y2={y + vy} color={tone.body} width={3.6} />
        </>}
      </>;
    }}
  </Drawing>;
}

export default function FrameLab() {
  const [degrees, setDegrees] = useState(30);
  const [speed, setSpeed] = useState(0.8);
  const [turn, setTurn] = useState(0);
  const clock = usePlayhead({ duration: seconds, rate: 1, step: 0.5, initial: 1 });
  const heading = degrees * Math.PI / 180 + turn * clock.time;
  return <Lab caption="The thick arrow is the cart’s own forward speed. The other two arrows are the same motion measured along the map axes. The wheels allow rolling and turning, so the cart has no sideways speed of its own.">
    <PlotStage formula="one motion, two sets of axes"><MapView {...{ degrees, speed, turn }} time={clock.time} /></PlotStage>
    <Playback clock={clock} stepLabel="Step" readout={`${inUnit('s', 1)(clock.time)} of 3.0 s`} />
    <ControlGroup title="Cart">
      <Slider name="Starting heading" value={degrees} min={-180} max={180} step={15} onChange={setDegrees} format={angleText} />
      <Slider name="Forward speed" value={speed} min={0} max={1} step={0.1} onChange={setSpeed} format={inUnit('m/s', 1)} />
      <Slider name="Turn rate" value={turn} min={-1} max={1} step={0.1} onChange={setTurn} format={inUnit('rad/s', 1)} />
    </ControlGroup>
    <Metrics items={[['Own axes: forward, sideways', `${inUnit('')(speed).trim()}, 0.00 m/s`], ['Map: east', inUnit('m/s')(speed * Math.cos(heading))], ['Map: north', inUnit('m/s')(speed * Math.sin(heading))]]} />
  </Lab>;
}
