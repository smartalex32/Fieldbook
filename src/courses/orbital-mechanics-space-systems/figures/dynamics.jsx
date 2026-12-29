import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, Span } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { nodalRate, RAD } from '../labs/orbit-model.js';

function DateOffset() {
  return <>
    <Line from={[24,94]} to={[372,94]} dash="5 4" />
    <Arrow x1={96} x2={285} y1={94} y2={94} color={c.primary} />
    {[81,310].map((x,i)=><g key={x}>
      <Craft at={[x,94]} />
      <Label x={x} y={67}>{i ? '1 s later' : 'Start'}</Label>
    </g>)}
    <Label x={198} y={26}>7.5 km/s</Label>
    <Span x1={81} x2={310} y={125} />
    <Label x={195} y={151}>7.5 km</Label>
  </>;
}

function Steps() {
  return <>{[2,4].map((n,j)=>{
    const y=57+93*j;
    return <g key={n}>
      <Label x={200} y={y-26}>{n} steps of {120/n} s</Label>
      {Array.from({length:n},(_,i)=><Arrow key={i} x1={46+i*308/n} x2={46+(i+1)*308/n} y1={y} y2={y} color={j ? c.secondary : c.primary} />)}
      {Array.from({length:n+1},(_,i)=><Label key={i} x={46+i*308/n} y={y+25}>{120*i/n} s</Label>)}
    </g>;
  })}</>;
}

function Slopes() {
  // One normalised step with dy/dt = 1 - 1.4y. Every trial uses the original state.
  const rate = value => 1 - 1.4 * value;
  const first = 0, second = rate(first)/2, third = rate(second)/2, last = rate(third);
  const trial = [first, second, third, last];
  const points = trial.map((value,i)=>[54 + [0,132,132,264][i], 211 - 187*value]);
  return <>
    <Label x={34} y={24} anchor="start">One part of the state</Label>
    <Line from={[24,39]} to={[24,231]} />
    <Line from={[24,231]} to={[376,231]} />
    {[54,186,318].map((x,i)=><Label key={x} x={x} y={257}>{30*i} s</Label>)}
    {points.slice(1).map((p,i)=><Line key={i} from={points[0]} to={p} dash="5 4" color={c.muted} />)}
    {points.map(([x,y],i)=>{
      const dy=23*rate(trial[i])*187/264;
      return <g key={i}>
        <Arrow x1={x-23} y1={y+dy} x2={x+23} y2={y-dy} color={c.primary} width={3} />
        <Dot at={[x,y]} r={4} />
        <Label x={x+[6,-22,52,0][i]} y={y+[-31,-33,23,-25][i]}>k{'₁₂₃₄'[i]} × {[1,2,2,1][i]}</Label>
      </g>;
    })}
  </>;
}

function Errors() {
  const plot=axes([0,1,2],[0,1,2],85,362);
  return <>
    <Grid plot={plot} horizontal="Step (s)" vertical="End error (m)" formatX={i=>15*2**i} formatY={i=>0.125*16**i} />
    <Curve plot={plot} fn={x=>x} />
    {[0,1,2].map(i=><Dot key={i} at={plot.point([i,i])} color={c.accent} />)}
    <Label x={161} y={78}>÷16 in error</Label>
    <Label x={298} y={171}>÷2 in step</Label>
  </>;
}

function Bulge() {
  return <>
    <circle cx="200" cy="145" r="110" fill="none" stroke={c.muted} strokeDasharray="5 4" strokeWidth="2" />
    <ellipse cx="200" cy="145" rx="157" ry="100" fill={c.secondary} fillOpacity=".12" stroke={c.secondary} strokeWidth="2.5" />
    <Line from={[200,34]} to={[200,255]} dash="5 4" />
    <Line from={[43,145]} to={[357,145]} />
    <Label x={200} y={23}>Pole</Label>
    <Label x={247} y={134}>Equator</Label>
    <Label x={148} y={175}>J₂</Label>
    <g transform="translate(0 275)">
      <Label x={200} y={17}>Eastward orbit · tilt below 90°</Label>
      <Line from={[26,133]} to={[375,133]} />
      <ellipse cx="200" cy="133" rx="155" ry="57" transform="rotate(-30 200 133)" stroke={c.primary} strokeWidth="3" fill="none" />
      <Arrow x1={92} y1={225} x2={92} y2={157} color={c.accent} width={3} />
      <Arrow x1={308} y1={41} x2={308} y2={110} color={c.accent} width={3} />
      <Label x={372} y={156} anchor="end">Equator</Label>
      <Label x={200} y={253}>Ascending node on the equator</Label>
      <Line from={[31,285]} to={[369,285]} />
      <Dot at={[285,285]} />
      <Arrow x1={274} y1={285} x2={127} y2={285} color={c.accent} />
      <Dot at={[116,285]} color={c.accent} />
      <Label x={285} y={311}>Now</Label>
      <Label x={116} y={311}>Later · west</Label>
    </g>
  </>;
}

function Drift() {
  const plot=axes([74,82,90,98,106],[-2,0,2],54,368,46,220);
  const rate=i=>nodalRate(7e6,0,i*RAD)*86400/RAD;
  return <>
    <Grid plot={plot} vertical="Mean node drift (°/day)" horizontal="Inclination (°)" />
    <Curve plot={plot} fn={rate} />
    {[82,90,98].map(i=><Dot key={i} at={plot.point([i,rate(i)])} color={c.accent} />)}
    <Label x={138} y={110}>East</Label>
    <Label x={274} y={174}>West</Label>
  </>;
}

function Wind() {
  return <>
    <Label x={200} y={24}>Craft · 8000 m/s</Label>
    <Arrow x1={40} y1={43} x2={360} y2={43} color={c.primary} width={3} />
    <Line from={[360,43]} to={[360,90]} dash="3 4" />
    <Arrow x1={360} y1={90} x2={340} y2={90} color={c.secondary} />
    <Label x={326} y={95} anchor="end">Subtract air · 500 m/s</Label>
    <Line from={[340,90]} to={[340,129]} dash="3 4" />
    <Arrow x1={40} y1={129} x2={340} y2={129} color={c.primary} width={3} />
    <Label x={200} y={154}>Through air · 7500 m/s</Label>
    <Craft at={[306,201]} />
    <Arrow x1={276} y1={201} x2={171} y2={201} color={c.accent} width={3} />
    <Label x={155} y={206} anchor="end">Drag</Label>
  </>;
}

function Light() {
  return <>
    <Label x={115} y={25}>Area per kg</Label>
    <Label x={294} y={25}>Push (10⁻⁷ m/s²)</Label>
    {[1,2].map(n=>{
      const y=n*87;
      return <g key={n}>
        {Array.from({length:3*n},(_,j)=><Arrow key={j} x1={19} y1={y-16*n+(j+0.5)*32/3} x2={75} y2={y-16*n+(j+0.5)*32/3} color={c.accent} head={7} />)}
        <rect x="81" y={y-16*n} width="13" height={32*n} stroke={c.primary} fill={c.primary} fillOpacity=".25" />
        <Label x={108} y={y+6} anchor="start">{n===1?'0.02':'0.04'} m²</Label>
        <Arrow x1={211} y1={y} x2={211+n*79} y2={y} color={c.primary} width={4} />
        <Label x={211+n*39.5} y={y-14}>{n===1?'1.186':'2.371'}</Label>
      </g>;
    })}
  </>;
}

export default {
  'start-date':[173,DateOffset], 'step-count':[195,Steps], 'rk-samples':[274,Slopes],
  'step-error':[273,Errors], 'bulge-section':[604,Bulge], 'node-sign':[290,Drift],
  'relative-wind':[235,Wind], 'light-push':[226,Light],
};
