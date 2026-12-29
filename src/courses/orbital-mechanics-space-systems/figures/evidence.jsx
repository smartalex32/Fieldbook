import React from 'react';
import { Arrow, c, Dot, Label, Line, polar, Span, Turn } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { driftSpread, weightedMean } from '../labs/evidence-model.js';
import { EARTH_SPIN, period, RAD } from '../labs/orbit-model.js';

function Ring() {
  return <>
    <circle cx="200" cy="135" r="115" fill="none" stroke={c.primary} strokeWidth="2.5" />
    <Line from={[85,135]} to={[315,135]} />
    {[85,200,315].map(x=><Dot key={x} at={[x,135]} color={x===200?c.ink:c.primary} />)}
    <Label x={200} y={165}>You</Label>
    <Label x={143} y={123}>1 km</Label>
    <Label x={257} y={123}>1 km</Label>
    <Span x1={85} x2={315} y={270} />
    <Label x={200} y={294}>2 km apart</Label>
  </>;
}

function Held() {
  return <>
    <Arrow x1={22} y1={92} x2={381} y2={92} color={c.muted} />
    <Span x1={48} x2={208} y={49} />
    <Label x={128} y={31}>Fit to three</Label>
    <Line from={[266,22]} to={[266,134]} dash="4 4" />
    <Label x={327} y={48}>Check</Label>
    {[48,128,208,326].map((x,i)=><g key={x}>
      <Dot at={[x,92]} color={i===3?c.accent:c.primary} r={7} />
      <Label x={x} y={122}>{i+1}</Label>
    </g>)}
    <Label x={200} y={161}>Observation order</Label>
  </>;
}

function Range() {
  return <>
    <Line from={[83,228]} to={[224,228]} />
    <Line from={[224,228]} to={[224,40]} />
    <Line from={[83,228]} to={[224,40]} color={c.primary} width={3} />
    <Dot at={[83,228]} color={c.ink} /><Dot at={[224,40]} />
    <Label x={153} y={252}>600 km east</Label>
    <Label x={240} y={143} anchor="start">800 km up</Label>
    <Label x={115} y={116}>1000 km</Label>
    <Label x={74} y={207} anchor="end">Site</Label>
    <Line from={[86,300]} to={[314,300]} color={c.accent} width={3} />
    <Dot at={[86,300]} /><Dot at={[314,300]} color={c.accent} />
    <Label x={200} y={291}>+12 m</Label>
    <Label x={86} y={327}>1000 km</Label>
    <Label x={314} y={327}>1000.012 km</Label>
  </>;
}

function Weighted() {
  const x=n=>191+4.2*n;
  const readings=[[30,10],[-10,20]], fit=weightedMean(readings);
  return <>
    <Line from={[x(fit),23]} to={[x(fit),195]} color={c.accent} dash="5 4" />
    {readings.map(([v,s],i)=><g key={v}>
      <Span x1={x(v-s)} x2={x(v+s)} y={52+62*i} />
      <Dot at={[x(v),52+62*i]} r={6} />
      <Label x={x(v)} y={34+62*i}>{i?'−10 ± 20':'30 ± 10'}</Label>
    </g>)}
    <Label x={x(fit)+11} y={151} anchor="start">Fit 22</Label>
    <Line from={[x(-40),184]} to={[x(40),184]} />
    <Dot at={[x(fit),184]} color={c.accent} />
    {[-40,-20,0,20,40].map(t=><Label key={t} x={x(t)} y={209}>{t}</Label>)}
    <Label x={191} y={240}>Offset (m)</Label>
  </>;
}

function Intersection() {
  const plot=axes([-12,-4,4,12,20],[-4,4,12,20,28],72,344,42,314);
  return <>
    <Grid plot={plot} vertical="Up correction (m)" horizontal="East correction (m)" />
    <Curve plot={plot} fn={t=>(12-.6*t)/.8} />
    <Curve plot={plot} values={[[-8,-4],[16,28]]} color={c.secondary} dash="7 4" />
    <Dot at={plot.point([4,12])} color={c.accent} r={6} />
    <Label x={143} y={65} fill={c.primary}>+12 m reading</Label>
    <Label x={253} y={94} anchor="end" fill={c.secondary}>+4 m reading</Label>
    <Label x={208} y={137}>(4, 12)</Label>
  </>;
}

function Fan() {
  const plot=axes([0,200,400,600],[-60,-30,0,30,60]);
  return <>
    <Grid plot={plot} horizontal="Time (s)" vertical="Along-track error (m)" />
    <Curve plot={plot} fn={t=>0.1*t} />
    <Curve plot={plot} fn={t=>-0.1*t} color={c.accent} />
    <Label x={156} y={64}>+0.1 m/s</Label>
    <Label x={156} y={195}>−0.1 m/s</Label>
  </>;
}

function Legs() {
  const {initial,motion,combined}=driftSpread(600);
  return <>
    <Line from={[66,154]} to={[306,154]} color={c.primary} width={3} />
    <Line from={[306,154]} to={[306,74]} color={c.secondary} width={3} />
    <path d="M290 154V138H306" fill="none" stroke={c.muted} strokeWidth="1.5" />
    <Line from={[66,154]} to={[306,74]} color={c.accent} width={3} />
    <Label x={188} y={185}>From speed · {motion} m</Label>
    <Label x={327} y={117} transform="rotate(-90 327 117)">Initial · {initial} m</Label>
    <Label x={173} y={84} transform="rotate(-18.435 173 84)">Combined · {combined.toFixed(2)} m</Label>
  </>;
}

function Validation() {
  return <>
    <Line from={[36,68]} to={[200,68]} color={c.primary} width={8} />
    <Line from={[200,68]} to={[366,68]} color={c.accent} width={8} />
    <Label x={114} y={40}>Fit</Label>
    <Label x={286} y={40}>Check</Label>
    <Label x={36} y={99}>0 s</Label>
    <Label x={200} y={99}>600 s</Label>
    <Label x={353} y={99}>1200 s</Label>
    <Line from={[365,111]} to={[365,212]} dash="4 4" />
    <Line from={[52,157]} to={[365,157]} color={c.muted} />
    <Line from={[52,205]} to={[365,205]} color={c.muted} />
    <Dot at={[365,157]} color={c.accent} />
    <Dot at={[365,205]} />
    <Label x={53} y={148} anchor="start">Observed 112 m</Label>
    <Label x={53} y={231} anchor="start">Predicted 100 m</Label>
    <Arrow x1={298} y1={205} x2={298} y2={157} color={c.accent} />
    <Label x={281} y={186} anchor="end">+12 m</Label>
  </>;
}

function Quarter() {
  return <>
    <circle cx="182" cy="165" r="131" fill="none" stroke={c.muted} strokeDasharray="5 4" strokeWidth="2" />
    <Turn centre={[182,165]} r={131} start={0} end={90} color={c.primary} />
    <Line from={[182,165]} to={[313,165]} />
    <Line from={[182,165]} to={[182,34]} />
    <Arrow x1={313} y1={165} x2={313} y2={90} color={c.accent} width={3} />
    <Arrow x1={182} y1={34} x2={107} y2={34} color={c.accent} width={3} />
    <Dot at={[313,165]} /><Dot at={[182,34]} />
    <Label x={95} y={60} anchor="end">Finish</Label>
    <Label x={331} y={172} anchor="start">Start</Label>
    <Label x={248} y={151}>7000 km</Label>
    <Label x={182} y={227}>1457.1 s</Label>
  </>;
}

function Station() {
  const centre=[180,169], spin=EARTH_SPIN*period(7e6)/4/RAD;
  const tip=polar(centre,128,spin);
  return <>
    <circle cx="180" cy="169" r="128" fill={c.secondary} fillOpacity=".1" stroke={c.secondary} strokeWidth="2" />
    <Line from={[22,169]} to={[380,169]} dash="5 4" />
    <Line from={[180,22]} to={[180,311]} dash="5 4" />
    <Line from={centre} to={tip} color={c.primary} width={2} />
    <Dot at={[308,169]} color={c.muted} />
    <Dot at={tip} color={c.primary} />
    <Label x={323} y={191} anchor="start">Start</Label>
    <Label x={314} y={141} anchor="start">End</Label>
    <Label x={250} y={129}>6.09°</Label>
    <Label x={119} y={196}>Pole</Label>
    <Dot at={centre} color={c.ink} />
  </>;
}

export default {
  'range-ring':[314,Ring], 'held-arc':[181,Held], 'orbit-determination':[347,Range],
  'weighted-points':[260,Weighted], 'row-lines':[381,Intersection], 'spread-fan':[271,Fan],
  'variance-legs':[210,Legs], 'validation-strip':[254,Validation], 'quarter-check':[321,Quarter],
  'dated-station':[326,Station],
};
