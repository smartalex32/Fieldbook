import React from 'react';
import { Arrow, c, Dot, Label, Line, polar, Span, Turn } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { TransferPath } from './transfer.jsx';
import { transfer } from '../labs/mission-model.js';
import { EARTH_RADIUS, RAD, TAU, wrapSigned } from '../labs/orbit-model.js';

const model=transfer(9000);

function Kick() {
  return <>
    <Line from={[45,58]} to={[45,185]} dash="4 4" />
    {[model.departure,model.departure+model.first].map((v,i)=><g key={i}>
      <Arrow x1={45} x2={45+v*39} y1={58+90*i} y2={58+90*i} color={i?c.primary:c.muted} width={4} />
      <Label x={200} y={36+90*i}>{i?'After':'Before'} · {v.toFixed(3)} km/s</Label>
    </g>)}
    <Line from={[45+39*model.departure,58]} to={[45+39*model.departure,185]} dash="4 4" />
    <Span x1={45+39*model.departure} x2={45+39*(model.departure+model.first)} y={179} />
    <Label x={314} y={185} anchor="end">+0.458 km/s</Label>
  </>;
}

function Chord() {
  const start=[34,153], tip=polar(start,281,10);
  return <>
    <Arrow x1={34} y1={153} x2={315} y2={153} color={c.muted} />
    <Arrow x1={34} y1={153} x2={tip[0]} y2={tip[1]} color={c.primary} />
    <Arrow x1={315} y1={153} x2={tip[0]} y2={tip[1]} color={c.accent} width={3.2} />
    <Turn centre={start} r={93} start={0} end={10} />
    <Label x={184} y={147}>10°</Label>
    <Label x={177} y={106}>7.546 km/s</Label>
    <Label x={177} y={183}>7.546 km/s</Label>
    <Line from={[314,90]} to={[301,57]} />
    <Label x={295} y={43} fill={c.accent}>1.315 km/s</Label>
  </>;
}

function Scale() {
  const s=150/42164, earth=s*EARTH_RADIUS/1000;
  return <>
    <circle cx="191" cy="169" r="150" stroke={c.primary} strokeWidth="2" fill="none" />
    <circle cx="191" cy="169" r={7000*s} stroke={c.accent} strokeWidth="2" fill="none" />
    <circle cx="191" cy="169" r={earth} stroke={c.secondary} fill={c.secondary} fillOpacity=".24" />
    <Line from={[191,169]} to={[341,169]} />
    <Dot at={[341,169]} />
    <Dot at={[191-7000*s,169]} color={c.accent} />
    <Line from={[191-7000*s,169]} to={[124,125]} />
    <Label x={143} y={110}>7000 km</Label>
    <Label x={274} y={154}>42,164 km</Label>
    <Label x={191} y={233}>Ratio 6.02</Label>
  </>;
}

function FixedPoint() {
  const plot=axes([-2,-1,0,1,2],[-20,0,20],61,369,45,239);
  const points=Array.from({length:181},(_,j)=>{
    const t=TAU*j/180;
    return [wrapSigned(Math.atan2(Math.cos(20*RAD)*Math.sin(t),Math.cos(t))-t)/RAD, Math.asin(Math.sin(20*RAD)*Math.sin(t))/RAD];
  });
  return <>
    <Grid plot={plot} vertical="Latitude (°)" horizontal="East longitude (°)" />
    <Curve plot={plot} values={points} />
    <Dot at={plot.point([0,0])} color={c.accent} r={6} />
    <Line from={plot.point([0.12,0.9])} to={plot.point([1.04,3.8])} />
    <Label x={plot.x(1.12)} y={plot.y(4.1)} anchor="start">No tilt</Label>
    <Label x={plot.x(0.5)} y={plot.y(12)}>20° tilt</Label>
  </>;
}

function Sun() {
  return <>{[0,10].map((day,i)=>{
    const origin=[100+i*200,166], shift=day*360/365.2422;
    const noon=polar(origin,107,90+shift), node=polar(origin,89,shift);
    return <g key={day}>
      <Label x={origin[0]} y={26}>Day {day}</Label>
      <circle cx={origin[0]} cy="166" r="70" stroke={c.muted} fill="none" strokeDasharray="4 4" />
      <Line from={origin} to={[origin[0]+88,166]} dash="4 4" />
      <Arrow x1={origin[0]} y1={166} x2={noon[0]} y2={noon[1]} color={c.accent} />
      <Arrow x1={origin[0]} y1={166} x2={node[0]} y2={node[1]} color={c.primary} />
      <Dot at={origin} color={c.ink} />
      <Label x={origin[0]+34} y={71} fill={c.accent}>Noon</Label>
      <Label x={origin[0]+36} y={190} fill={c.primary}>Node</Label>
      <Label x={origin[0]} y={265}>{day?'+9.86°':'Start'}</Label>
    </g>;
  })}</>;
}

export default {
  'velocity-kick':[205,Kick], 'far-end':[307,()=> <TransferPath model={model} firstOnly />],
  'impulsive-manoeuvres':[336,()=> <TransferPath model={model} />], 'plane-chord':[213,Chord],
  'orbit-scale':[339,Scale], 'fixed-longitude':[307,FixedPoint], 'sun-node':[284,Sun],
};
