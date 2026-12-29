import React from 'react';
import { Arrow, c, Craft, Dot, Label, Line, polar, Span, Turn } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { EARTH_RADIUS, EARTH_SPIN, period, RAD, trackSample, visibilityWindows } from '../labs/orbit-model.js';

function Globe({ x, y, r }) {
  return <circle cx={x} cy={y} r={r} fill={c.secondary} fillOpacity=".1" stroke={c.secondary} strokeWidth="2" />;
}

function Shift() {
  const spin = EARTH_SPIN * period(7e6) / RAD;
  const centre = [155, 145], first = polar(centre, 111, spin);
  return <>
    <Globe x={155} y={145} r={111} />
    <Line from={centre} to={first} />
    <Line from={centre} to={[266,145]} />
    <Dot at={first} color={c.secondary} />
    <Dot at={[266,145]} />
    <Label x={270} y={102} anchor="start">First site</Label>
    <Label x={281} y={151} anchor="start">Next pass</Label>
    <Turn centre={centre} r={74} start={0} end={spin} />
    <Label x={165} y={112}>24.35°</Label>
    <Dot at={centre} color={c.ink} />
    <Label x={155} y={177}>North pole</Label>
    <Turn centre={centre} r={124} start={60} end={131} color={c.secondary} />
    <Label x={50} y={36}>East</Label>
  </>;
}

function Sky() {
  const origin = [62, 196];
  return <>
    <Line from={[17,196]} to={[377,196]} />
    <path d="M179 196V175.37H217V196Z" fill={c.muted} fillOpacity=".45" stroke={c.muted} />
    {[0,10,90].map(angle => {
      const [x2,y2] = polar(origin, angle === 90 ? 158 : angle === 0 ? 117 : 283, angle);
      return <Arrow x1={62} y1={196} key={angle} {...{ x2,y2 }} color={angle === 0 ? c.accent : c.primary} />;
    })}
    <Dot at={origin} color={c.ink} />
    <Label x={62} y={24}>90°</Label>
    <Label x={350} y={141}>10°</Label>
    <Label x={123} y={223} fill={c.accent}>0°</Label>
    <Label x={44} y={224}>Station</Label>
    <Label x={198} y={224}>Roof</Label>
    <Label x={332} y={224}>Horizon</Label>
  </>;
}

function Frames() {
  return <>{[0,90].map((a,k) => {
    const x=84 + k * 200;
    const start=[x,124], tip=polar(start,56,a);
    return <g key={a}>
      <Label x={x} y={24}>Turn {a}°</Label>
      <Globe x={x} y={124} r={56} />
      <Line from={[x-73,124]} to={[x+78,124]} dash="5 4" />
      <Line from={[x,201]} to={[x,44]} dash="5 4" />
      <Line from={start} to={tip} color={c.primary} width={4} />
      <Line from={start} to={polar(start,56,a+90)} color={c.primary} width={4} />
      <Label x={x+(k ? 17 : 69)} y={k?57:104}>x</Label>
      <Label x={x-(k ? 68 : 15)} y={k?104:57}>y</Label>
      <Craft at={[x+90,124]} />
      {k===1 && <Turn centre={start} r={41} start={0} end={90} />}
      <Label x={x} y={229}>Space (r, 0)</Label>
      <Label x={x} y={256} fill={c.primary}>{k ? 'Ground (0, −r)' : 'Ground (r, 0)'}</Label>
    </g>;
  })}</>;
}

function Motion() {
  return <>
    <Label x={200} y={27}>Ground mark · 465.1 m/s east</Label>
    <Arrow x1={59} y1={53} x2={341} y2={53} color={c.primary} width={4} />
    <Line from={[341,53]} to={[341,112]} dash="4 4" />
    <Arrow x1={341} y1={112} x2={59} y2={112} color={c.accent} width={4} />
    <Label x={200} y={96}>Subtract 465.1 m/s</Label>
    <Line from={[59,53]} to={[59,164]} dash="4 4" />
    <Dot at={[59,164]} color={c.ink} />
    <Label x={79} y={170} anchor="start">At rest on Earth · 0 m/s</Label>
  </>;
}

function Rulers() {
  return <>
    <Line from={[201,33]} to={[201,198]} color={c.accent} width={3} />
    <Label x={201} y={22}>One event</Label>
    {['TAI','TT'].map((name,k) => {
      const y=66+85*k;
      return <g key={name}>
        <Label x={44} y={y+5}>{name}</Label>
        <Line from={[81,y]} to={[359,y]} />
        {[-2,-1,0,1,2].map(j=><Line key={j} from={[201+59*j,y-6]} to={[201+59*j,y+6]} />)}
        <Dot at={[201,y]} color={c.accent} />
        <Label x={187} y={y+28} anchor="end">{k ? '32.184 s' : '0 s'}</Label>
      </g>;
    })}
    <Span x1={260} x2={319} y={106} />
    <Label x={289} y={94}>1 s</Label>
    <Label x={200} y={231}>UTC · 30 June to 1 July 2015</Label>
    <Line from={[57,264]} to={[343,264]} />
    {['23:59:59','23:59:60','00:00:00'].map((time,i)=><g key={time}>
      <Dot at={[57+143*i,264]} color={i===1 ? c.accent : c.primary} />
      <Label x={57+143*i} y={293}>{time}</Label>
    </g>)}
  </>;
}

function Wedge() {
  const centre=[200,229];
  return <>
    <path d="M200 229L126.58 55.95A188 188 0 0 1 273.42 55.95Z" stroke={c.primary} strokeWidth="2" fill={c.primary} fillOpacity=".09" />
    <Turn centre={centre} r={188} start={67} end={113} />
    <Label x={200} y={24}>465.1 m west to east</Label>
    <Label x={103} y={58} anchor="end">+1 s</Label>
    <Label x={293} y={58} anchor="start">Start</Label>
    <Label x={200} y={110}>15.04″</Label>
    <Dot at={centre} color={c.ink} />
    <Label x={200} y={256}>Earth’s centre</Label>
  </>;
}

function Seam() {
  const plot=axes([-180,-90,0,90,180],[-10,0,10],57,369,47,150);
  return <>
    <Grid plot={plot} vertical="Latitude (°)" horizontal="East longitude (°)" />
    <Line from={plot.point([149,-8])} to={plot.point([180,0])} color={c.primary} width={3} />
    <Line from={plot.point([-180,0])} to={plot.point([-149,8])} color={c.primary} width={3} />
    <Dot at={plot.point([179,-0.26])} />
    <Dot at={plot.point([-179,0.26])} color={c.accent} />
    <Label x={69} y={124} anchor="start">2 · −179°</Label>
    <Label x={358} y={82} anchor="end">1 · +179°</Label>
  </>;
}

function Overhead() {
  return <>
    <path d="M14 232Q200 157 386 232" stroke={c.secondary} strokeWidth="2.4" fill="none" />
    <Line from={[24,194.5]} to={[376,194.5]} dash="6 4" />
    <Arrow x1={200} y1={194.5} x2={200} y2={40} color={c.primary} />
    <Craft at={[200,29]} />
    <Turn centre={[200,194.5]} r={53} start={0} end={90} />
    <Label x={259} y={147}>90°</Label>
    <Label x={178} y={102} anchor="end">600 km</Label>
    <Label x={302} y={180}>Horizon</Label>
    <Dot at={[200,194.5]} color={c.ink} />
    <Label x={200} y={226}>Station</Label>
  </>;
}

function Pass() {
  const plot=axes([0,100,200,300],[0,30,60,90],66,364,46,238);
  const orbit={ periapsis: EARTH_RADIUS + 600000, eccentricity: 0, inclination: 55*RAD };
  const sample=t=>trackSample(orbit,{ latitude:0, longitude:0 },t);
  return <>
    <Grid plot={plot} vertical="Elevation (°)" horizontal="Time since start (s)" />
    <Curve plot={plot} fn={t=>sample(t).elevation/RAD} />
    {[30,10].map((mask,i)=>{
      const [[,end]]=visibilityWindows([sample(0),sample(300)], t=>sample(t).elevation, mask*RAD);
      const point=plot.point([end,mask]);
      return <g key={mask}>
        <Line from={plot.point([0,mask])} to={plot.point([300,mask])} dash="5 4" color={c.accent} />
        <Dot at={point} color={c.accent} />
        <Line from={point} to={[point[0]+14,point[1]-(i?53:42)]} />
        <Label x={point[0]+14} anchor={i?"end":"middle"} y={point[1]-(i?61:50)}>{end.toFixed(1)} s</Label>
        {i===1&&<Label x={51} y={point[1]+4} anchor="end">10</Label>}
      </g>;
    })}
  </>;
}

export default {
  'spin-shift':[284,Shift], 'sky-line':[243,Sky], 'reference-frames':[276,Frames],
  'moving-axes':[194,Motion], 'clock-rulers':[311,Rulers], 'meridian-error':[273,Wedge],
  'wrap-track':[217,Seam], 'local-sky':[250,Overhead], 'mask-window':[304,Pass],
};
