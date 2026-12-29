import React from 'react';
import { Arrow, c, Dot, Label, Line, Span } from './parts.jsx';

export function TransferPath({ model, firstOnly = false, extent = model.outer }) {
  const { inner, outer, a } = model;
  const s = 146 / extent;
  const x1 = 200 + s * inner, x2 = 200 - s * outer;
  const b = Math.sqrt(inner * outer);
  return <>
    {!firstOnly && outer > inner && <circle cx="200" cy="169" r={s * outer} fill="none" stroke={c.secondary} strokeWidth="2.5" />}
    <circle cx="200" cy="169" r={s * inner} fill="none" stroke={c.muted} strokeDasharray="6 4" strokeWidth="2" />
    {outer > inner && <path d={'M' + x1 + ' 169a' + s*a + ' ' + s*b + ' 0 0 0 ' + (x2-x1) + ' 0'}
      stroke={c.primary} fill="none" strokeWidth="3.5" />}
    <Dot at={[200,169]} color={c.ink} />
    <Label x={200} y={192}>Earth</Label>
    {firstOnly ? <>
      <Line from={[x2,169]} to={[x1,169]} />
      <Dot at={[200,169]} color={c.ink} />
      <Span x1={x2} x2={200-s*inner} y={193} />
      <Label x={56} y={228}>2000 km</Label>
      <Label x={137} y={156}>9000 km</Label>
      <Label x={260} y={156}>7000 km</Label>
    </> : outer > inner && <>
      <Arrow x1={x1} y1={169} x2={x1} y2={116} color={c.accent} width={3} />
      <Arrow x1={x2} y1={169} x2={x2} y2={222} color={c.accent} width={3} />
      <Label x={x1+18} y={166}>1</Label>
      <Label x={x2-18} y={166}>2</Label>
    </>}
    <Dot at={[x1,169]} />
    {outer > inner && <Dot at={[x2,169]} />}
  </>;
}
