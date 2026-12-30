import React from 'react';

import { heeledPontoon, loadingDefaults, pontoonLoading } from '../labs/models.js';
import { Arrow as Vector, HaloLabel } from '../../../components/lab/FigureKit.jsx';
import { ink } from '../labs/views.jsx';

function Arrow({ from, to, tone, width }) {
  return <Vector x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={tone} width={width} />;
}

function Mark({ x, y, children, anchor = 'start' }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={17.5} weight={650} mono>{children}</HaloLabel>;
}

function Water({ y = 105, left = 20, right = 380 }) {
  return <>
    <rect x={left} y={y} width={right - left} height={193 - y} fill={ink.water} fillOpacity=".12" />
    <line x1={left} x2={right} y1={y} y2={y} stroke={ink.water} strokeWidth="2.2" />
  </>;
}

export default function TwoSections() {
  const pattern = React.useId();
  const loading = pontoonLoading(loadingDefaults);
  const waterY = 113;
  const scale = 59;
  return <>
    {[0,1].map(i=><pattern key={i} id={pattern+i} width="6" height="6" patternUnits="userSpaceOnUse">
      <path d={i?'M0 0L6 6':'M0 6L6 0'} stroke={i?ink.exact:ink.limit} strokeWidth="2"/>
    </pattern>)}
    {[[200, 0, 'Upright'], [200, 14, 'Small heel']].map(([centre, angle, name]) => {
      const { hull, wetHull, waterline, centreOfGravity, buoyancy } = heeledPontoon(loadingDefaults, angle, loading);
      const draw = ([x, z]) => [centre + x * scale, waterY - (z - waterline) * scale];
      const outline = points => points.map(point => draw(point).join(',')).join(' ');
      const [kX, kY] = draw([0, 0]);
      const [bX, bY] = draw(buoyancy);
      const [gX, gY] = draw(centreOfGravity);
      // At finite heel use the intersection of the buoyant vertical and the rotated centreline.
      const mZ = angle ? buoyancy[0] / Math.tan(angle * Math.PI / 180) : loading.kb + loading.bm;
      const [, mY] = draw([buoyancy[0], mZ]);
      return <g key={name} transform={angle ? "translate(0 222)" : undefined}><Water y={waterY}/><g data-section={name}>
        <polygon points={outline(hull)} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
        <polygon points={outline(wetHull)} fill={ink.water} fillOpacity=".20" stroke={ink.water} />
        {angle>0 && [-1,1].map((side,i)=>{
          const [x,y]=draw([side*1.5*Math.cos(angle*Math.PI/180)+.5*Math.sin(angle*Math.PI/180),
            .5*Math.cos(angle*Math.PI/180)-side*1.5*Math.sin(angle*Math.PI/180)]);
          const mid=draw([.5*Math.sin(angle*Math.PI/180),waterline])[0];
          const edge=x+(y-waterY)*Math.tan(angle*Math.PI/180);
          return <path key={side} d={'M'+mid+' 113H'+edge+'L'+x+' '+y+'Z'} fill={'url(#'+pattern+i+')'} stroke={i?ink.exact:ink.limit}/>;
        })}
        <line x1={kX} y1={kY} x2={bX} y2={mY} stroke={ink.hull} strokeDasharray="4 4" />
        <Arrow from={[bX, bY]} to={[bX, mY - 12]} tone={ink.water} />
        {angle > 0 && <line x1={gX} x2={bX} y1={gY} y2={gY} stroke={ink.model} strokeWidth="2" />}
        <rect x={gX - 4} y={gY - 4} width="8" height="8" fill={ink.model}
          transform={'rotate(45 ' + gX + ' ' + gY + ')'} />
        <circle cx={bX} cy={bY} r="4" fill={ink.water} />
        <path d={'M' + (bX - 5) + ' ' + mY + 'h10m-5 -5v10'} stroke={ink.exact} strokeWidth="2" />
        <Mark x={gX - 10} y={gY + 5} anchor="end">G</Mark>
        {angle > 0 && <Mark x={bX + 9} y={gY + 5}>Z</Mark>}
        {angle ? <>
          <path d={'M'+bX+' '+bY+'L247 163'} stroke={ink.water} />
          <Mark x={247} y={184} anchor="middle">B′</Mark>
        </> : <Mark x={bX + 10} y={bY + 6}>B</Mark>}
        <Mark x={bX + 10} y={mY + 5}>M</Mark>
        <Mark x={kX - 9} y={kY + 19} anchor="end">K</Mark>
        <Arrow from={[gX,gY+6]} to={[gX,gY+49]} tone={ink.model}/>
        {angle > 0 && <>
          <path d="M74 75L139 104M337 162L274 124" stroke={ink.hull}/>
          <Mark x={71} y={67} anchor="middle">Comes out</Mark>
          <Mark x={331} y={184} anchor="middle">Goes under</Mark>
        </>}
        <Mark x={centre} y={211} anchor="middle">{angle ? name + ' · ' + angle + '°' : name}</Mark>
      </g></g>;
    })}
  </>;
}
