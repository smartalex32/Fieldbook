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

function Tank({ tank, result, hullDepth }) {
  const split = tank === 'split';
  const level = 207 - .275*76;
  const y = z => 207 - z*76;
  const g = y(result.gravityPoint.z);
  const effective = g - 76*result.freeSurfaceCorrection;
  const m = y(result.kb+result.bm);
  return <Schematic viewBox="0 0 340 265" label="Closed tank with water above its floor. Actual G stays fixed. Effective G rises by the free surface correction.">
    <rect x="56" y={y(hullDepth)} width="228" height={hullDepth*76} stroke={ink.hull} fill="none"/>
    <path d={'M170 '+m+'V'+g} stroke={ink.hull} strokeDasharray="3 3"/>
    <rect x="94" y={y(.45)} width="152" height={.425*76} fill="var(--surface)" stroke={ink.hull} strokeWidth="2"/>
    <rect x="95" y={level} width="150" height={.25*76} fill={ink.water} fillOpacity=".42"/>
    <path d={'M95 '+level+'h150'} stroke={ink.water} strokeWidth="2"/>
    {split && <path d="M170 173V205" stroke={ink.text} strokeWidth="5"/>}
    <path d={'M170 '+m+'H60V'+effective+'H170'} stroke={ink.exact} fill="none" strokeWidth="2"/>
    <Label x="69" y={(m+effective)/2+5}>GM</Label>
    <Label x="182" y={m+4}>M</Label>
    <circle cx="170" cy={m} r="4" fill={ink.exact}/>
    <path d={'M150 '+effective+'l45 -28h113'} stroke={ink.limit} fill="none"/>
    <Label x="201" y={effective-34}>Effective G</Label>
    <Label x="170" y="30" textAnchor="middle">Effective G (stiffness only)</Label>
    {/* Mark the corrected height on the bracket so a small correction cannot hide behind the real G. */}
    <rect x="146" y={effective-4} width="8" height="8" fill={ink.limit}/>
    <circle cx="170" cy={g} r="4" fill={ink.model}/>
    <path d={'M174 '+g+'l20 -10'} stroke={ink.model} fill="none"/>
    <Label x="200" y={g-5}>Real G</Label>
    <Label x="170" y="232" textAnchor="middle">{split ? 'Two widths of 1 m' : 'One width of 2 m'}</Label>
    <Label x="170" y="255" textAnchor="middle">1,000 kg water · depth 0.25 m</Label>
  </Schematic>;
}

export function UprightSection({ result, settings, mode }) {
  const { hullDepth, tank, payloadHeight, transverse, beam } = settings;
  const floating = result.status === 'floating';
  if (floating && tank !== 'fixed') return <Tank result={result} tank={tank} hullDepth={hullDepth}/>;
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
      {['metacentre','ballast'].includes(mode) && <>
        <path d={'M162 '+mY+'h16m-8 -8v16'} stroke={ink.exact} strokeWidth="2"/>
        <Label x="150" y={mY+5} textAnchor="end">M</Label>
      </>}
      <Arrow from={[284,210]} to={[284,water]} tone={ink.water}/>
      <Label x="288" y={(water+210)/2+4} style={{fontSize:13}}>{fixed(result.draft,2)} m</Label>
    </>}
    <rect x={gX-4} y={gY-4} width="8" height="8" transform={'rotate(45 '+gX+' '+gY+')'} fill={ink.model}/>
    <Label x={gX+12} y={gY+5}>G</Label>
    <Label x="165" y="229">K</Label>
    {mode === 'weights' ? <>
      <path d={'M170 232v11m0 -6H'+gX+'m0 -5v11'} stroke={ink.model} strokeWidth="2"/>
      <Label x="170" y="265" textAnchor="middle">G offset · {fixed(result.gravityPoint.x)} m right (+)</Label>
    </> : <Label x="170" y="259" textAnchor="middle">{trim ? !floating || result.list === null ? 'List unavailable' :
      change ? (change>0 ? 'Right' : 'Left')+' side down · '+fixed(Math.abs(result.list),2)+'°' : 'Level across the beam' : 'Upright section'}</Label>}
  </Schematic>;
}
