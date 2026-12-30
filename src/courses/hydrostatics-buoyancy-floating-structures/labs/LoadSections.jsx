import React from 'react';
import { loadingDefaults, pontoonLoading } from './models.js';
import { Arrow, fixed, ink, Label, Schematic } from './views.jsx';

export function Package({ x, y, startX, startY, height }) {
  const raised = y < 31;
  const row = raised ? 40 : y;
  return <>
    <rect x={startX-12} y={startY-8} width="24" height="16" stroke={ink.hull} strokeDasharray="3 3" fill="none"/>
    <rect x={x-10} y={row-7} width="20" height="14" fill={ink.limit} stroke={ink.text}/>
    {raised && <path d={'M'+(x-7)+' 32l7 -6 7 6m-14 4l7 -6 7 6'} stroke={ink.limit} fill="none" strokeWidth="2"/>}
    <Label x="170" y="19" textAnchor="middle">600 kg · {fixed(height,2)} m above keel{raised ? ' ↑' : ''}</Label>
  </>;
}

export function GravityCallout({ x, y }) {
  return <>
    <path d={'M'+x+' '+y+'L39 62H28'} stroke={ink.model} fill="none"/>
    <Label x="10" y="67">G</Label>
  </>;
}

function BallastSection({ tank, result, hullDepth, ballastMass }) {
  const solid = tank === 'fixed';
  const split = tank === 'split';
  const scale = 76;
  const y = z => 207 - z * scale;
  const g = y(result.gravityPoint.z);
  const b = y(result.kb);
  const effective = g - scale * result.freeSurfaceCorrection;
  const m = y(result.kb + result.bm);
  const water = y(result.draft);
  const arrangement = solid ? 'Fixed ballast' : split ? 'Two widths of 1 m' : 'One width of 2 m';
  const load = solid ? fixed(ballastMass, 0) + ' kg fixed' : '1,000 kg water · depth 0.25 m';
  return <Schematic viewBox="0 0 340 276" label={arrangement + '. ' + load +
    '. Real G stays at the same height for the same ballast mass. The bracket runs from effective G to M.'}>
    <rect x="55" y="13" width="10" height="10" fill={ink.limit}/>
    <Label x="73" y="23">Effective G</Label>
    <circle cx="203" cy="18" r="5" fill={ink.model}/>
    <Label x="216" y="23">Real G</Label>
    <rect x="56" y={y(hullDepth)} width="228" height={hullDepth*scale} stroke={ink.hull} fill="none" strokeWidth="2"/>
    <path data-point="waterline" d={'M41 '+water+'H56M284 '+water+'H332'} stroke={ink.water} strokeWidth="3"/>
    <path d={'M170 '+m+'V'+g} stroke={ink.hull} strokeDasharray="3 3"/>
    <rect x="94" y={y(.45)} width="152" height={.425*scale} fill="var(--surface)" stroke={ink.hull} strokeWidth="2"/>
    {ballastMass > 0 && <rect x="95" y={y(.275)} width="150" height={.25*scale}
      fill={solid ? ink.hull : ink.water} fillOpacity={solid ? '.85' : '.42'}/>}
    {!solid && <path d={'M95 '+y(.275)+'h150'} stroke={ink.water} strokeWidth="2"/>}
    {split && <path d="M170 173V205" stroke={ink.text} strokeWidth="5"/>}
    <path d={'M170 '+m+'H36V'+effective+'H170'} stroke={ink.exact} fill="none" strokeWidth="2"/>
    <Label x="30" y={(m+effective)/2+5} textAnchor="end">GM</Label>
    <path d={'M170 '+m+'H303'} stroke={ink.exact}/>
    <Label x="311" y={m+5}>M</Label>
    <circle cx="170" cy={m} r="4" fill={ink.exact}/>
    {/* The two marks coincide for a fixed load. Offset the square along the bracket for the small split-tank correction. */}
    <rect data-point="effective" x={solid ? 163 : 143} y={effective-7} width="14" height="14" fill={ink.limit}/>
    <circle data-point="gravity" cx="170" cy={g} r="5" fill={ink.model} stroke="var(--surface)"/>
    <path d={'M170 '+b+'H303'} stroke={ink.water} strokeWidth="1.5"/>
    <circle data-point="buoyancy" cx="170" cy={b} r="3" fill={ink.water} stroke="var(--surface)"/>
    <Label x="311" y={b+5}>B</Label>
    <Label x="170" y="225" textAnchor="middle">K</Label>
    <Label x="170" y="247" textAnchor="middle">{solid ? ballastMass ? 'Solid block' : 'Empty tank' : arrangement}</Label>
    <Label x="170" y="268" textAnchor="middle">{load}</Label>
  </Schematic>;
}

export function UprightSection({ result, settings, mode }) {
  const { hullDepth, tank, payloadHeight, transverse, beam } = settings;
  const floating = result.status === 'floating';
  if (floating && mode === 'ballast') return <BallastSection result={result} tank={tank}
    hullDepth={hullDepth} ballastMass={settings.ballastMass}/>;
  const scale = 65;
  const y = z => 210 - z*scale;
  const left = 170 - beam*scale/2;
  const width = beam*scale;
  const gX = 170 + result.gravityPoint.x*scale;
  const gY = y(result.gravityPoint.z);
  const mY = y(result.kb + result.bm);
  const water = y(floating ? result.draft : hullDepth);
  const trim = mode === 'trim';
  const slope = trim && floating && result.list !== null ? Math.tan(result.list*Math.PI/180) : 0;
  const change = width*slope/2;
  const moving = ['weights','metacentre','trim'].includes(mode);
  const prior = pontoonLoading({...settings, payloadHeight: loadingDefaults.payloadHeight, transverse: 0});
  return <Schematic viewBox="0 0 340 277" label={'Upright pontoon section with gravity and keel' +
    (moving ? ', package position and starting outline' : '') + (trim ? ', estimated list shown by waterline tilt' : '')}>
    <rect x={left} y={y(hullDepth)} width={width} height={hullDepth*scale} fill="var(--surface)" stroke={ink.hull} strokeWidth="2"/>
    <path d={'M'+left+' '+(water+change)+'l'+width+' '+(-2*change)+'V210H'+left+'Z'} fill={ink.water} fillOpacity=".2"/>
    <path d={'M21 '+water+'H319'} stroke={ink.water} strokeWidth="2"/>
    {change!==0 && <path d={'M'+left+' '+(water+change)+'l'+width+' '+(-2*change)} stroke={ink.model} strokeWidth="3" strokeDasharray="7 3"/>}
    <path d="M170 44V210" stroke={ink.hull} strokeDasharray="2 4"/>
    {moving && <>
      <Package x={170+transverse*scale} y={y(payloadHeight)} height={payloadHeight} startX={170} startY={y(1.55)}/>
      <circle cx="170" cy={y(prior.gravityPoint.z)} r="7" fill="none" stroke={ink.hull} strokeDasharray="3 2" strokeWidth="2"/>
    </>}
    {floating && !trim && <>
      <circle cx="170" cy={y(result.kb)} r="4" fill={ink.water}/>
      <Label x="147" y={y(result.kb)+5}>B</Label>
      {mode === 'metacentre' && <>
        <path d={'M162 '+mY+'h16m-8 -8v16'} stroke={ink.exact} strokeWidth="2"/>
        <Label x="150" y={mY+5} textAnchor="end">M</Label>
      </>}
      <Arrow from={[284,210]} to={[284,water]} tone={ink.water}/>
      <Label x="288" y={(water+210)/2+4} style={{fontSize:13}}>{fixed(result.draft,2)} m</Label>
    </>}
    <rect x={gX-4} y={gY-4} width="8" height="8" transform={'rotate(45 '+gX+' '+gY+')'} fill={ink.model}/>
    {trim || mode === 'draft' || mode === 'weights' ?
      <GravityCallout x={gX} y={gY}/> : <Label x={gX+12} y={gY+5}>G</Label>}
    <Label x="165" y="229">K</Label>
    {mode === 'weights' ? <>
      <path d={'M170 237v11m0 -6H'+gX+'m0 -5v11'} stroke={ink.model} strokeWidth="2"/>
      <Label x="170" y="269" textAnchor="middle">G offset · {fixed(result.gravityPoint.x)} m right (+)</Label>
    </> : <Label x="170" y="259" textAnchor="middle">{trim ? !floating || result.list === null ? 'List unavailable' :
      change ? (change>0 ? 'Right' : 'Left')+' side down · '+fixed(Math.abs(result.list),2)+'°' : 'Level across the beam' : 'Upright section'}</Label>}
  </Schematic>;
}
