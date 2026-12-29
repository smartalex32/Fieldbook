import React from 'react';
import { Arrow, Bar, Craft, Desk, Dish, Dot, Graph, Label, Line, Ruler, Span, c } from './parts.jsx';
import { bufferedMbit } from '../labs/cases.js';

export function Route({ down = false }) {
  return (
    <>
      <Craft x={337} y={42} rotate={-16} />
      <Dish x={188} y={144} tilt={49} />
      <Desk x={52} y={143} />
      <Line d="M18 192H382" />
      <Label x={53} y={219}>
        {down ? 'Archive' : 'Control'}
      </Label>
      <Label x={188} y={219}>
        Station
      </Label>
      <Label x={330} y={92}>
        Larkspur
      </Label>
      <Arrow x1={down ? 294 : 224} y1={down ? 58 : 113} x2={down ? 224 : 294} y2={down ? 113 : 58} head={12} />
      <Label x={209} y={53}>
        {down ? 'Downlink' : 'Uplink'}
      </Label>
      <Arrow x1={down ? 150 : 92} y1={130} x2={down ? 92 : 150} y2={130} head={11} />
      <Label x={121} y={112}>
        {down ? 'Image' : 'Network'}
      </Label>
      {down && (
        <>
          <Arrow x1={92} x2={150} y1={155} y2={155} color={c.secondary} head={11} />
          <Label x={121} y={178} color={c.secondary}>
            Receipt
          </Label>
        </>
      )}
    </>
  );
}

function Trace() {
  return (
    <Graph x={[12, 13, 14]} y={[24, 25, 26, 27, 28]} top="Battery temperature (°C)" bottom="Minutes past 10:00">
      {(x, y) => (
        <>
          <Line d={`M51 ${y(26)}H366`} color={c.accent} dash="5 4" />
          <Line d={`M51 ${y(25)}H${x(13)}L366 ${y(27)}`} color={c.primary} width={3} />
          {[12, 13, 14].map(m => (
            <Dot key={m} x={x(m)} y={y(m === 14 ? 27 : 25)} />
          ))}
          <Label x={105} y={y(26) - 11} color={c.accent}>
            Limit · 26
          </Label>
        </>
      )}
    </Graph>
  );
}

function Desks() {
  return (
    <>
      <Label x={200} y={22}>
        10:14
      </Label>
      {['27 °C', 'Range', 'Request'].map((item, i) => (
        <g key={item} transform={`translate(0 ${65 + i * 68})`}>
          <Label x={24} y={6} anchor="start">
            {item}
          </Label>
          <Arrow x1={110} y1={0} x2={161} y2={0} head={11} />
          <Desk x={205} y={0} />
          <Label x={252} y={6} anchor="start">
            {['Control', 'Flight dynamics', 'Planning'][i]}
          </Label>
        </g>
      ))}
    </>
  );
}

function Dishes() {
  return [3.7, 5.4].map((d, i) => (
    <g key={d} transform={`translate(${100 + 200 * i} 0)`}>
      <Span x={-13 * d} end={13 * d} y={46}>
        {d} m
      </Span>
      <Dish x={0} y={151} scale={d / 2.38} tilt={0} />
      <Label x={26} y={156 - (30 * d) / 2.38} anchor="start">
        Feed
      </Label>
      <Line d={`M0 ${158 - (30 * d) / 2.38}V216`} color={c.secondary} dash="3 4" />
      <Bar x={-47} y={217} w={94} h={16} color={c.secondary} />
      <Label x={0} y={259}>
        Receiver
      </Label>
    </g>
  ));
}

function Offers() {
  return (
    <>
      <Label x={200} y={34}>
        High pass
      </Label>
      <Line d="M30 189Q200 -85 370 189" color={c.primary} width={3} />
      <Line d="M30 189Q200 90 370 189" color={c.secondary} dash="5 4" width={3} />
      <Line d="M30 112H370" color={c.accent} dash="6 5" />
      <Label x={200} y={98} color={c.accent}>
        B needs 20°
      </Label>
      <Label x={200} y={168} color={c.secondary}>
        Low pass
      </Label>
      <Line d="M30 189H370" />
      <Label x={200} y={216}>
        Time through each pass
      </Label>
      <Label x={24} y={254} anchor="start">
        A · 22 dB/K · takes both
      </Label>
      <Label x={24} y={283} anchor="start">
        B · 25 dB/K · takes the high pass only
      </Label>
    </>
  );
}

export function Links({ failure = 4, width = 400 }) {
  const x = t => 24 + (t * (width - 48)) / 9;
  return (
    <>
      <Label x={24} y={25} anchor="start">
        Radio · 9 min
      </Label>
      <Bar x={24} y={36} w={width - 48} color={c.secondary} />
      <Label x={24} y={90} anchor="start">
        Network · {failure} min live
      </Label>
      <Bar x={24} y={101} w={x(failure) - 24} />
      <Bar x={x(failure)} y={101} w={x(9) - x(failure)} hatch color={c.accent} />
      <Ruler width={width} y={143} values={[0, 3, 6, 9]} x={x} label="Minutes from start" />
    </>
  );
}

export function BufferPlot({ failure = 4, width = 400 }) {
  const held = bufferedMbit(9, failure);
  return (
    <Graph
      width={width}
      x={[0, 3, 6, 9]}
      y={[0, 180, 360, 540]}
      top="Stored data (Mbit)"
      bottom="Minutes from start"
    >
      {(x, y) => (
        <>
          <path d={`M${x(failure)} 171L${x(9)} ${y(held)}V171Z`} fill={c.primary} opacity={0.16} />
          <Line d={`M51 171H${x(failure)}L${x(9)} ${y(held)}`} color={c.primary} width={3} />
          <Dot x={x(9)} y={y(held)} />
          <Dot x={x(failure)} y={171} open r={failure === 9 ? 9 : 5} color={c.accent} />
        </>
      )}
    </Graph>
  );
}

export default {
  'up-path': [240, Route],
  'down-path': [240, () => <Route down />],
  'control-trace': [240, Trace],
  'desk-lanes': [250, Desks],
  'dish-chain': [280, Dishes],
  'offer-cut': [305, Offers],
  'two-links': [216, Links],
  'held-frames': [240, BufferPlot],
};
