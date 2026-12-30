import React from 'react';
import { heeledPontoon, loadingDefaults } from '../labs/models.js';
import { Box, c, Dot, Label, Line, Pair, Push } from './parts.jsx';

function Gate() {
  return <>
    <Line d="M45 49H199A154 154 0 0 1 45 203Z" fill={c.primary}/>
    <Line d="M45 49H199" color={c.primary} width={3}/>
    <Line d="M199 49A154 154 0 0 1 45 203" color={c.ink} width={5}/>
    <Label x={120} y={33}>Water level</Label>
    <Label x={100} y={90}>Water</Label>
    <Label x={95} y={117}>0.785 m³</Label>
    {[15,35,55,75].map(a=>{
      const t=a*Math.PI/180, length=53*Math.sin(t);
      return <Push key={a} x={45+(154-length)*Math.cos(t)} y={49+(154-length)*Math.sin(t)}
        dx={length*Math.cos(t)} dy={length*Math.sin(t)} color={c.cyan}/>;
    })}
    <Line d="M199 49H266M45 203H266" dash="3 4"/>
    <Line d="M266 49V203" color={c.secondary} width={5}/>
    <Label x={328} y={83}>Vertical</Label><Label x={328} y={106}>shadow</Label>
    <Label x={328} y={131}>1 m</Label>
    <Push x={266} y={152} dx={69}/><Label x={328} y={181}>4.91 kN</Label>
    <Push x={110.36} y={203} dy={57}/>
    <Label x={177} y={246}>7.70 kN</Label><Label x={232} y={188}>Air</Label>
  </>;
}

function Orientation() {
  return <Pair>{i=>{
    const side=i?1:-1;
    const x=side*35*Math.sin(Math.PI/12);
    const y=133-side*35*Math.cos(Math.PI/12);
    return <>
      <Label x={0} y={23}>G {i?'above':'below'} B</Label>
      <g transform="rotate(15 0 133)">
        <Box x={-35} y={69} w={70} h={128} fill={c.primary}/>
        <Line d="M0 69V197" dash="3 4"/>
      </g>
      <Push x={0} y={133} dy={-77} color={c.primary}/>
      <Push x={x} y={y} dy={77}/>
      <Dot x={0} y={133} color={c.primary}/><Dot x={x} y={y} color={c.accent}/>
      <Label x={-18} y={139}>B</Label><Label x={x+17} y={y+5}>G</Label>
      <Line d={i?'M54 61Q92 105 73 164':'M73 164Q92 105 54 61'} color={c.secondary} width={3}/>
      <Push x={i?78:65} y={i?146:76} dx={i?-5:-11} dy={i?18:-15} color={c.secondary}/>
      <Label x={0} y={263}>{i?'Tilt increases':'Turns upright'}</Label>
    </>;
  }}</Pair>;
}

function Corners() {
  const section=heeledPontoon(loadingDefaults,30);
  const project=([x,z])=>[165+77*x,137+77*(section.waterline-z)];
  const path=points=>'M'+points.map(p=>project(p).join(' ')).join('L')+'Z';
  return <>
    <Line d={path(section.hull)} width={3}/>
    <Line d="M18 137H380" color={c.primary} dash="6 4"/>
    <Line d={path(section.wetHull)} color={c.secondary} fill={c.secondary} width={3}/>
    {section.hull.map((p,i)=>{
      const [x,y]=project(p);
      return <g key={i}>
        <circle cx={x} cy={y} r="6" stroke={c.secondary} strokeWidth="3" fill={p[1]<=section.waterline?c.secondary:c.plot}/>
        <Label x={x+[-18,-5,18,19][i]} y={y+[6,26,18,-4][i]}>{i+1}</Label>
      </g>;
    })}
    {section.wetHull.filter(p=>p[1]===section.waterline).map(p=>{
      const [x,y]=project(p);
      return <Line key={x} d={'M'+(x-6)+' '+(y-6)+'l12 12m-12 0l12 -12'} width={4} color={c.accent}/>;
    })}
    <Label x={297} y={37}>30° right down</Label>
    <Label x={288} y={68}>○ Dry · ● Keep</Label>
    <Label x={292} y={98}>× Crossing</Label>
    <Label x={92} y={222}>Wet outline</Label>
    <Line d="M140 215L205 188" color={c.secondary}/>
  </>;
}

export default {
  'gate-arc':[278,Gate,'Split the curved load into two pushes','Each short arrow meets the gate at a right angle. The 1 m wide gate has a vertical shadow of 1 m². Its average depth is 0.50 m, giving 4.91 kN to the right. The quarter-cylinder of water above the gate weighs 7.70 kN and pushes down.'],
  'camera-turn':[280,Orientation,'Which way does a tilted camera turn?','Both cameras balance vertically in uniform water. At 15° right down, buoyancy pushes up through B and weight pulls down through G. With G lower, the upward push lies to the right and lifts that side. Swap their heights and the turn reverses.'],
  'wet-corners':[286,Corners,'Trace the submerged part at 30°','Start at the left crossing. Keep corners 2 and 3, then follow the next crossing back along the surface. Dry corners 1 and 4 drop out. The enclosed area is 1.50 m².'],
};
