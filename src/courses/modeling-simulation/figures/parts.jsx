import React from 'react';
import { Block, c, Label, Line } from '../../../components/lab/ModelParts.jsx';

/*
 * One meaning per colour in every figure and lab of this course. A shape, dash or label repeats it.
 * one: bay 1, and the option with one bay. two: bay 2, and the option with two bays. wait: time spent waiting.
 * limit: the wait limit, the 40% rule, and anything that breaks one. input: draws, schedules and settings from outside.
 * water: the tank and its exact volume. estimate: a stepped or assumed calculation. frame: ground, walls and the model boundary.
 */
export const tone = {
  one: c.primary, two: c.secondary, wait: c.warning, limit: c.danger, input: c.violet, water: c.cyan, estimate: c.accent, frame: c.axis,
};

/** Truck standing on y and facing right. `long` marks a load that needs extra sorting. */
export function Truck({ x, y, name, color = c.ink, long = false, s = 1 }) {
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-20 -24H8V-5H-20ZM8 -18H15L20 -11V-5H8Z" fill={c.plot} />
    <path d="M-20 -24H8V-5H-20ZM8 -18H15L20 -11V-5H8Z" fill={color} fillOpacity={long ? 0.4 : 0.14} stroke={color} strokeWidth="1.8" strokeLinejoin="round" />
    {[-12, 11].map(at => <circle key={at} cx={at} cy="-4" r="4" fill={c.plot} stroke={color} strokeWidth="2" />)}
    {name !== undefined && <Label x={-6} y={-10} size={13} halo="transparent">{name}</Label>}
  </g>;
}

/** Intake bay standing on y, with an open side for the truck. */
export function Bay({ x, y, w = 56, h = 44, name, color = tone.one, children }) {
  return <g><path d={`M${x - w / 2} ${y}V${y - h}H${x + w / 2}V${y}`} fill={color} fillOpacity=".08" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />{name && <Label x={x} y={y - h - 7} size={13} tone={color}>{name}</Label>}{children}</g>;
}

/** Tank with an outlet at the lower right. `flow` in m³/s sets the thickness and reach of the jet. */
export function TankSide({ x, y, w = 70, h = 90, volume, full = 100, flow = 0, color = tone.water }) {
  const level = h * volume / full;
  return <g>
    <rect x={x} y={y - h} width={w} height={h} fill={c.plot} />
    <rect x={x} y={y - level} width={w} height={level} fill={color} fillOpacity=".34" />
    <Line d={`M${x} ${y - level}H${x + w}`} color={color} width={2.4} />
    <Line d={`M${x} ${y - h}V${y}H${x + w}V${y - h}`} color={c.ink} />
    {flow > 0 && <path d={`M${x + w} ${y - 8}q${10 + 24 * flow} 0 ${12 + 26 * flow} 26`} fill="none" stroke={color} strokeWidth={1.5 + 6 * flow} />}
  </g>;
}

/** One row of a schedule: dashed while waiting, solid in a bay. `x` turns seconds into units. */
export function TruckRow({ truck, x, y, h = 16, until = Infinity, label = true }) {
  const { arrival, start, finish, bay } = truck;
  const color = bay === 1 ? tone.one : tone.two;
  const [waited, served] = [Math.min(start, until), Math.min(finish, until)];
  return <g>
    {start > arrival && <rect x={x(arrival)} y={y} width={x(start) - x(arrival)} height={h} fill="none" stroke={tone.wait} strokeWidth="1.2" strokeDasharray="2 4" />}
    <rect x={x(start)} y={y} width={x(finish) - x(start)} height={h} fill="none" stroke={color} strokeWidth="1.2" strokeDasharray="2 4" />
    {waited > arrival && <Block x={x(arrival)} y={y} w={x(waited) - x(arrival)} h={h} color={tone.wait} dash="4 3" open />}
    {served > start && <Block x={x(start)} y={y} w={x(served) - x(start)} h={h} color={color} />}
    {label && served > start && x(served) - x(start) > 20 && <Label x={(x(start) + x(served)) / 2} y={y + h / 2 + 4.5} size={13} halo="transparent">{bay}</Label>}
  </g>;
}
