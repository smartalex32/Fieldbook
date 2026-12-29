import React from 'react';
import { Arrow, c, Dot, Label, Line, Span } from './parts.jsx';
import { axes, Curve, Grid } from './plots.jsx';
import { reserve } from '../labs/mission-model.js';

function Payload({ y }) {
  return <g transform={'translate(0 '+y+')'} strokeWidth="2.4" stroke={c.primary} fill="none">
    <path d="M37 39V7H78V39ZM44 7V0H70V7M39 39L29 51H86L76 39" />
    <ellipse cx="57.5" cy="51" rx="28.5" ry="6" fill={c.primary} fillOpacity=".18" />
    <path d="M167 9H231V55H167ZM173 3H237V49H231M173 48L188 29L200 41L209 34L222 48Z" />
    <circle cx="210" cy="22" r="5" />
    <path d="M302 5Q288 69 354 53Z M310 43L338 21 M316 50L307 62H334L323 52" />
    <circle cx="338" cy="21" r="3" />
    <path d="M346 10Q356 14 358 24M352 2Q364 7 367 20" stroke={c.accent} />
    <Arrow x1={96} y1={27} x2={152} y2={27} color={c.muted} />
    <Arrow x1={248} y1={27} x2={287} y2={27} color={c.muted} />
  </g>;
}

function Image() {
  return <>
    <path d="M15 105V45H277V132H15Z" fill={c.secondary} fillOpacity=".06" stroke={c.muted} strokeDasharray="6 4" />
    <Payload y={57} />
    <Label x={57} y={27}>Camera</Label>
    <Label x={200} y={27}>Recorder</Label>
    <Label x={335} y={27}>Dish</Label>
    {['Capture','Store','Send later'].map((t,i)=><Label key={t} x={[57,200,335][i]} y={166}>{t}</Label>)}
  </>;
}

function Schedule() {
  const x=t=>99+2.9*t;
  return <>
    <rect x={x(80)} y={84} width={x(86)-x(80)} height="70" fill={c.primary} fillOpacity=".17" />
    {['Light','Contact'].map((t,i)=><Label key={t} x={84} y={72+66*i} anchor="end">{t}</Label>)}
    <Line from={[99,66]} to={[x(64),66]} color={c.accent} width={24} />
    <Line from={[x(64),66]} to={[x(96),66]} color={c.muted} width={24} />
    <Line from={[99,132]} to={[x(96),132]} />
    <Line from={[x(80),132]} to={[x(86),132]} color={c.primary} width={22} />
    <Span x1={x(64)} x2={x(96)} y={38} />
    <Label x={x(32)} y={23}>Sunlight</Label>
    <Label x={x(80)} y={23}>Eclipse</Label>
    <Label x={x(83)} y={111}>80–86</Label>
    {[0,32,64,96].map(t=><g key={t}>
      <Line from={[x(t),154]} to={[x(t),163]} />
      <Label x={x(t)} y={184}>{t}</Label>
    </g>)}
    <Label x={238} y={212}>Orbit time (min)</Label>
  </>;
}

// The same archived Vallado case used by TleCheck in the Orekit workflow.
const vanguard = [
  ['1 00005U 58002B   00179.78495062  .00000023  00000-0  28098-4 0  4753', [
    [2,7,'Catalogue number'],[7,8,'Classification'],[9,17,'Launch identifier'],[18,32,'Epoch'],
    [33,43,'First rate term'],[44,52,'Second rate term'],[53,61,'BSTAR'],[62,63,'Ephemeris type'],
    [64,68,'Set number'],[68,69,'Check digit'],
  ]],
  ['2 00005  34.2682 348.7242 1859667 331.7664  19.3264 10.82419157413667', [
    [2,7,'Catalogue number'],[8,16,'Inclination (°)'],[17,25,'Node (°)'],[26,33,'Eccentricity'],
    [34,42,'Periapsis angle (°)'],[43,51,'Mean anomaly (°)'],[52,63,'Motion (rev/day)'],
    [63,68,'Revolution number'],[68,69,'Check digit'],
  ]],
];

function Record() {
  return vanguard.map(([line,fields],i)=><g key={i} transform={'translate(0 '+i*343+')'}>
    <Label x={18} y={26} anchor="start" fill={c.primary}>Line {line[0]} · Vanguard 1</Label>
    {fields.map(([start,end,name],j)=>{
      const y=56+j*29;
      return <g key={name}>
        <Line from={[18,y+10]} to={[380,y+10]} color={c.grid} />
        <Label x={20} y={y} anchor="start">{name}</Label>
        <Label x={378} y={y} anchor="end" fill={c.secondary}>{line.slice(start,end).trim()}</Label>
      </g>;
    })}
  </g>);
}

function Radiation() {
  return <>
    <Label x={106} y={24}>Total dose</Label>
    <Label x={300} y={24}>One particle</Label>
    <Line from={[27,48]} to={[27,194]} />
    <Line from={[27,194]} to={[183,194]} />
    <Line from={[27,69]} to={[183,69]} color={c.accent} dash="6 4" />
    <Label x={106} y={58}>Part limit</Label>
    <Line from={[27,194]} to={[177,79]} color={c.primary} width={4} />
    <Label x={105} y={222}>Time</Label>
    <rect x="266" y="98" width="68" height="62" rx="5" fill={c.secondary} fillOpacity=".14" stroke={c.secondary} strokeWidth="2" />
    {[108,122,136,150].map(y=><g key={y}>
      <Line from={[255,y]} to={[266,y]} /><Line from={[334,y]} to={[345,y]} />
    </g>)}
    <Arrow x1={245} y1={49} x2={296} y2={118} color={c.accent} width={3} />
    <Dot at={[300,125]} color={c.accent} />
    <Arrow x1={300} y1={165} x2={300} y2={196} />
    <Label x={300} y={222}>Restart</Label>
  </>;
}

function Digits() {
  return <>
    <Label x={200} y={28}>Seven places after the decimal point</Label>
    <Label x={32} y={79} fill={c.accent} size={27}>0.</Label>
    {'0012500'.split('').map((digit,k)=>{
      const x=76+46*k;
      return <g key={k}>
        <Label x={x} y={79} size={26} fill={digit==='0'?c.muted:c.primary}>{digit}</Label>
        <Line from={[x,90]} to={[x,103]} />
        <Label x={x} y={127}>10⁻{'¹²³⁴⁵⁶⁷'[k]}</Label>
      </g>;
    })}
    <Span x1={66} x2={362} y={150} />
    <Label x={207} y={181}>12,500 ÷ 10,000,000 = 0.00125</Label>
  </>;
}

function Cycles({ eclipse=false }) {
  return <>
    <Label x={200} y={22}>{eclipse?'One eclipse in each lap':'15 mean revolutions'}</Label>
    {Array.from({length:15},(_,i)=><g key={i}>
      <rect x={35+i*22} y="61" width="22" height="32" stroke={c.primary} fill={c.primary} fillOpacity=".09" />
      {eclipse && <rect x={35+(i+2/3)*22} y="61" width={22/3} height="32" fill={c.violet} />}
    </g>)}
    {[0,8,16,24].map((t,i)=><Label key={t} x={35+i*110} y={53}>{t} h</Label>)}
    <Line from={[35,94]} to={[35,169]} dash="3 3" />
    <Line from={[57,94]} to={[365,169]} dash="3 3" />
    <Line from={[35,169]} to={[365,169]} color={c.primary} width={6} />
    {eclipse ? <>
      <Line from={[255,169]} to={[365,169]} color={c.violet} width={12} />
      <Label x={310} y={201}>32 min</Label>
      <Label x={145} y={201}>64 min</Label>
    </> : <>
      <Dot at={[187,169]} color={c.accent} r={6} />
      <Label x={188} y={201}>Example contact</Label>
      <Label x={35} y={201}>0</Label>
      <Label x={355} y={201}>5760 s</Label>
    </>}
  </>;
}

function Downlink() {
  const plot=axes([0,2,4,6],[0,90,180],68,370,151,274);
  return <>
    <Payload y={12} />
    <Label x={68} y={115} anchor="start">Stored data (MB)</Label>
    <Grid plot={plot} horizontal="Contact time (min)" />
    <Curve plot={plot} fn={t=>180-30*t} />
    <Dot at={plot.point([6,0])} color={c.accent} />
    <Label x={292} y={182}>4 Mbit/s</Label>
  </>;
}

function Battery() {
  const { delivered, nominal }=reserve(32);
  return <>
    <Label x={200} y={25}>Installed · {nominal.toFixed(2)} Wh</Label>
    <rect x="37" y="55" width="320" height="76" rx="8" fill="none" stroke={c.ink} strokeWidth="2.5" />
    <rect x="358" y="77" width="10" height="32" fill={c.ink} />
    {[[0,.72,c.primary],[.72,.08,c.accent],[.8,.2,c.muted]].map(([start,width,color])=>
      <rect key={start} x={43+308*start} y="61" height="64" width={308*width} fill={color} fillOpacity=".65" />)}
    <Label x={155} y={99}>{delivered} Wh delivered</Label>
    <Line from={[277,137]} to={[236,168]} />
    <Line from={[320,137]} to={[320,190]} />
    <Label x={227} y={173} anchor="end">8% lost</Label>
    <Label x={320} y={212}>20% held back</Label>
  </>;
}

function Margin() {
  return <>
    <Label x={169} y={45}>2700 expected</Label>
    <Line from={[38,78]} to={[308,78]} color={c.primary} width={22} />
    <Line from={[308,78]} to={[362,78]} color={c.accent} width={22} />
    <Span x1={308} x2={362} y={50} />
    <Label x={335} y={34}>+540</Label>
    <Span x1={38} x2={362} y={109} />
    <Label x={200} y={139}>3240 test cycles</Label>
  </>;
}

export default {
  'vanguard-fields':[655,Record], 'radiation-effects':[242,Radiation],
  'store-image':[188,Image], 'sun-contact':[230,Schedule], 'tle-digits':[202,Digits],
  'model-time':[226,Cycles], 'spacecraft-subsystems':[345,Downlink], 'dark-load':[230,Battery],
  'cycle-ruler':[226,()=> <Cycles eclipse />], 'cycle-margin':[161,Margin],
};
