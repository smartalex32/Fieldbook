import React, { useState } from 'react';
import { toMap } from './fusion.js';
import { angleText, Arrow, c, ChipToggle, ControlGroup, Drawing, inUnit, Lab, Label, Legend, Metrics, PlotStage, pointText, RoverTop, Slider, StagePair, tone } from './LabParts.jsx';

const cart = [4, 2];

function CameraView({ point: [forward, left] }) {
  return <Drawing height={290} maxWidth={440} label={`The camera sees the marker ${forward} metres forward and ${left} metres left.`}>
    {width => {
      const s = Math.min(44, (width - 60) / 5);
      const at = (f, l) => [width / 2 - l * s, 236 - f * s];
      const [x, y] = at(forward, left);
      return <>
        <g stroke={c.grid} strokeWidth="1.3">{[-2, -1, 0, 1, 2].map(k => <line key={k} x1={at(0, k)[0]} x2={at(0, k)[0]} y1={236 - 4 * s} y2="236" />)}{[0, 1, 2, 3, 4].map(k => <line key={k} x1={at(0, 2)[0]} x2={at(0, -2)[0]} y1={236 - k * s} y2={236 - k * s} />)}</g>
        <Arrow x1={width / 2} y1={236} x2={width / 2} y2={236 - 4 * s - 10} color={tone.reading} width={2.4} /><Arrow x1={width / 2} y1={236} x2={at(0, 2)[0] - 10} y2={236} color={tone.reading} width={2} dashed="4 3" />
        <Label x={width / 2 + 8} y={236 - 4 * s - 6} anchor="start" size={13} tone={tone.reading}>forward</Label><Label x={at(0, 2)[0] - 8} y={222} anchor="start" size={13} tone={tone.reading}>left</Label>
        <RoverTop x={width / 2} y={236} heading={90} scale={0.8} /><circle cx={x} cy={y} r="8" fill={tone.reading} />
        <Label x={width / 2} y={278} size={13}>{`${inUnit('m', 1)(forward)} forward, ${inUnit('m', 1)(left)} left`}</Label>
      </>;
    }}
  </Drawing>;
}

function MapView({ point, heading, skip }) {
  const right = toMap(point, cart, heading * Math.PI / 180);
  const wrong = [cart[0] + point[0], cart[1] + point[1]];
  return <Drawing height={290} maxWidth={440} label={`On the map the marker is at ${pointText(right)}.`}>
    {width => {
      const s = Math.min(31, (width - 48) / 9);
      const x0 = (width - 9 * s) / 2 + s * 0.6;
      const at = ([e, n]) => [x0 + e * s, 206 - n * s];
      const [cx, cy] = at(cart);
      const [x, y] = at(right);
      const [wx, wy] = at(wrong);
      return <>
        <g stroke={c.grid} strokeWidth="1.3">{Array.from({ length: 9 }, (_, k) => <line key={'v' + k} x1={at([k, 0])[0]} x2={at([k, 0])[0]} y1={at([0, 6])[1]} y2={at([0, -2])[1]} />)}{Array.from({ length: 9 }, (_, k) => <line key={'h' + k} x1={x0} x2={at([8, 0])[0]} y1={at([0, k - 2])[1]} y2={at([0, k - 2])[1]} />)}</g>
        <Arrow x1={x0} y1={206} x2={at([8, 0])[0] + 8} y2={206} width={1.8} /><Arrow x1={x0} y1={at([0, -2])[1]} x2={x0} y2={at([0, 6])[1] - 6} width={1.8} />
        <Label x={at([8, 0])[0]} y={284} anchor="end" size={13} tone={c.muted}>east →</Label><Label x={x0 + 8} y={at([0, 6])[1] + 2} anchor="start" size={13} tone={c.muted}>north</Label>
        <path d={`M${cx} ${cy}L${x} ${y}`} stroke={tone.reading} strokeWidth="2" strokeDasharray="6 4" />
        <RoverTop x={cx} y={cy} heading={heading} scale={0.7} /><circle cx={x} cy={y} r="8" fill={c.ink} />
        {skip && <circle cx={wx} cy={wy} r="7" fill="none" stroke={tone.fault} strokeWidth="2.6" strokeDasharray="4 3" />}
      </>;
    }}
  </Drawing>;
}

export default function FrameLab() {
  const [heading, setHeading] = useState(30);
  const [forward, setForward] = useState(2);
  const [left, setLeft] = useState(1);
  const [skip, setSkip] = useState(false);
  const point = [forward, left];
  const map = toMap(point, cart, heading * Math.PI / 180);
  const wrong = [cart[0] + forward, cart[1] + left];
  return <Lab caption="The camera’s own picture stays the same when only the heading changes. The place on the map moves round the cart. The dashed ring adds the reading to the cart’s position without turning it first, which is right only when the cart faces east.">
    <StagePair>
      <PlotStage formula="what the camera sees"><CameraView point={point} /></PlotStage>
      <PlotStage formula="the same marker on the map"><MapView {...{ point, heading, skip }} /></PlotStage>
    </StagePair>
    <Legend items={[['Camera reading', tone.reading], ['Marker on the map', c.ink], ...(skip ? [['Added without turning', tone.fault, 'dashed']] : [])]} />
    <ControlGroup title="Pose and reading">
      <Slider name="Cart heading" value={heading} min={-180} max={180} step={15} onChange={setHeading} format={angleText} />
      <Slider name="Forward" value={forward} min={0} max={3} step={0.5} onChange={setForward} format={inUnit('m', 1)} />
      <Slider name="Left" value={left} min={-2} max={2} step={0.5} onChange={setLeft} format={inUnit('m', 1)} />
    </ControlGroup>
    <ChipToggle label="Also show the result without turning" checked={skip} onChange={setSkip} />
    <Metrics items={[['Cart on the map', pointText(cart)], ['Marker on the map', pointText(map)], ...(skip ? [['Error without turning', inUnit('m')(Math.hypot(map[0] - wrong[0], map[1] - wrong[1]))]] : [])]} />
  </Lab>;
}
