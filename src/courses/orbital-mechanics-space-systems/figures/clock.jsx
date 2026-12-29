import React from 'react';
import { c, Dot, Label, Line, polar } from './parts.jsx';
import { RAD } from '../labs/orbit-model.js';

export default function Clock({ reading, auxiliary = false }) {
  const { mean, E, a, b, x, y } = reading;
  const centre = [200, 183], r = 148, scale = r / a;
  const focus = [200 + r * Math.cos(E) - scale * x, 183];
  const helper = polar(centre, r, E / RAD), hand = polar(centre, r, mean / RAD);
  const craft = [focus[0] + scale * x, 183 - scale * y];
  return <>
    <circle cx="200" cy="183" r={r} fill="none" stroke={c.muted} strokeWidth="2" strokeDasharray="5 4" />
    <ellipse cx="200" cy="183" rx={r} ry={scale * b} fill="none" stroke={c.primary} strokeWidth="2.4" />
    <Line from={centre} to={[348, 183]} dash="4 3" />
    {!auxiliary && <Line from={centre} to={hand} color={c.accent} width={3} />}
    <Line from={centre} to={helper} color={c.violet} dash="6 3" width={2.4} />
    <Line from={focus} to={craft} color={c.primary} width={2.6} />
    <Line from={helper} to={craft} color={c.ink} />
    <Dot at={centre} color={c.muted} r={3} />
    <Dot at={focus} color={c.ink} r={4.5} />
    {!auxiliary && <Dot at={hand} color={c.accent} r={9} />}
    <circle cx={helper[0]} cy={helper[1]} r="6.2" fill="none" stroke={c.violet} strokeWidth="2.4" />
    <Dot at={craft} r={4.3} />
    {auxiliary ? <>
      <Label x={185} y={115} anchor="end">90°</Label>
      <Label x={185} y={205} anchor="end">Centre</Label>
      <Label x={248} y={205} anchor="start">Earth</Label>
      <Line from={[200, 30]} to={[223, 17]} />
      <Label x={231} y={21} anchor="start" fill={c.violet}>Circle</Label>
      <Line from={[195, 43]} to={[146, 73]} />
      <Label x={132} y={91} fill={c.primary}>Craft</Label>
    </> : <>
      <Label x={98} y={21} fill={c.accent}>Clock hand ●</Label>
      <Label x={304} y={21} fill={c.violet}>Point on circle ○</Label>
      <Label x={98} y={358} fill={c.ink}>Earth ●</Label>
      <Label x={304} y={358} fill={c.primary}>Craft ●</Label>
    </>}
  </>;
}
