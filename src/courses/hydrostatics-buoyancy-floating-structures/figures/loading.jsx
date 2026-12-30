import React from 'react';
import { loadingDefaults, pontoonLoading, layeredInstrument, instrumentDefaults } from '../labs/models.js';
import { Box, c, Dot, Hatch, Label, Line, Pair, Push, Water } from './parts.jsx';

function Ledger({ ballastMass = 0, register = false }) {
  const {draft,gravityPoint} = pontoonLoading({...loadingDefaults,ballastMass});
  const y = z => 210 - 105*z;
  return <>
    <Water x={20} y={y(draft)} w={212} h={210-y(draft)}/>
    <Box x={35} y={84} w={182} h={126}/>
    <Line d={ballastMass ? 'M126 47V158M126 182V210' : 'M126 47V210'} dash="4 4" />
    <Box x={103} y={33} w={46} h={28} color={c.accent}/>
    <Line d="M103 61V84M149 61V84"/>
    <Line d="M149 47H244M188 126L235 139H245" dash="4 4"/>
    <Label x={252} y={42} anchor="start">600 kg</Label>
    <Label x={252} y={64} anchor="start">at 1.55 m</Label>
    <Label x={252} y={135} anchor="start">8,400 kg</Label>
    <Label x={252} y={157} anchor="start">at 0.80 m</Label>
    <Dot x={188} y={126} color={c.axis}/>
    <Line d={`M126 ${y(gravityPoint.z)}L58 76`} color={c.secondary}/>
    <Dot x={126} y={y(gravityPoint.z)}/>
    <Label x={57} y={68}>G {gravityPoint.z.toFixed(2)} m</Label>
    {ballastMass>0 && <>
      <Line d="M20 157.5H232M35 120.75H126" dash="4 4"/>
      <Dot x={85} y={120.75} color={c.axis} r={4}/>
      <Label x={59} y={110}>Old G</Label>
      <Hatch x={58} y={182} w={137} h={25}/>
      <Line d="M195 195H247"/><Label x={252} y={201} anchor="start">1,000 kg</Label>
      <Label x={121} y={176}>Draft {draft.toFixed(3)} m</Label>
    </>}
    <Label x={126} y={236}>Keel · 0 m</Label>
    {register && <Label x={302} y={236}>9,000 kg total</Label>}
  </>;
}

function Shift({ moment = false }) {
  return <>
    <Label x={200} y={24}>3 m beam · part of length shown</Label>
    <Line d="M50 199V49H182l8 -6 10 12 10 -12 8 6H350V199H218l-8 6-10 -12-10 12-8 -6Z" fill={c.axis}/>
    <Label x={82} y={74}>Left</Label><Label x={326} y={74}>Right</Label>
    <Line d="M200 49V199" dash="4 4"/>
    <Box x={181} y={87} w={38} h={27} color={c.accent} dash="3 4"/>
    <Push x={221} y={100} dx={104}/>
    <Box x={331} y={87} w={38} h={27} color={c.accent}/>
    <Label x={268} y={83}>1.5 m</Label><Label x={99} y={105}>600 kg</Label>
    <Line d="M200 160H210" width={4} color={c.secondary}/>
    <Dot x={200} y={160} color={c.axis}/><Dot x={210} y={160}/>
    <Label x={125} y={167}>Old G</Label><Label x={282} y={167}>New G</Label>
    <Label x={200} y={230}>{moment?'Added moment 900 kg·m':'G moves 0.10 m right'}</Label>
  </>;
}

function Camera({ tether = false }) {
  return <Pair>{i=>{
    const result=layeredInstrument({...instrumentDefaults,offset:i?1:-1});
    return <>
      <Water x={-90} y={40} w={180} h={183}/>
      <Label x={0} y={24}>{i?'1,025':'1,000'} kg/m³</Label>
      <Box x={-23} y={81} w={46} h={94} color={c.ink} fill={c.surface} opacity={1}/>
      <Box x={-15} y={90} w={30} h={17} color={c.secondary}/>
      <Dot x={0} y={142} r={15} color={c.ink}/><Dot x={0} y={142} r={9} color={c.primary}/>
      {tether ? <>
        <Line d={i?'M0 175V216M-20 216H20':'M0 81V47M-20 47H20'} width={3}/>
        <Push x={0} y={i?175:81} dy={i?38:-31}/>
        <Label x={20} anchor="start" y={i?194:59}>12.26 N</Label>
        <Label x={27} anchor="start" y={i?215:79}>{i?'down':'up'}</Label>
      </>:<>
        <Push x={-72} y={81} dy={94} both color={c.axis}/>
        <Label x={-47} y={134}>1 m</Label><Label x={0} y={65}>0.10 m²</Label>
        <Label x={0} y={207}>{result.displacedMass} kg displaced</Label>
      </>}
    </>;
  }}</Pair>;
}

function Plane(){
  return <Pair>{i=><>
    <Label x={0} y={27}>{i?'Side view':'From above'}</Label>
    {i ? <>
      <Water x={-93} y={122} h={43} w={186}/>
      <Box x={-85} y={102} w={170} h={34}/><Hatch x={-85} y={122} w={170} h={14}/>
      <Label x={0} y={84}>0.5 m draft</Label>
    </>:<><Box x={-85} y={62} w={170} h={85} color={c.primary}/><Label x={0} y={111}>6 m × 3 m</Label></>}
    <Label x={0} y={194}>{i?'9 m³ displaced':'18 m² at surface'}</Label>
  </>}</Pair>;
}

function Heights({compare = false}){
  const draw=(x,z)=>{
    const r=pontoonLoading({...loadingDefaults,payloadHeight:z});
    const y=h=>218-98*h;
    return <g transform={`translate(${x} 0)`}>
      <Water x={-91} y={169} w={182} h={49}/>
      <Box x={-80} y={y(1.2)} w={160} h={117.6}/>
      <Line d="M0 34V218" dash="4 4"/>
      {[[1.75,'M',c.secondary],[r.gravityPoint.z,'G',c.accent],[r.kb,'B',c.primary]].map(([h,label,color])=><g key={label}>
        <Dot x={0} y={y(h)} color={color}/>
        <Label x={-15} y={y(h)+5} anchor="end">{label}</Label>
        {!compare&&<Label x={-95} y={y(h)+5} anchor="end">{h.toFixed(2)} m</Label>}
      </g>)}
      <Push x={34} y={y(1.75)} dy={98*r.gm} both color={c.secondary}/>
      <Label x={compare?0:99} y={compare?249:89}>GM {r.gm.toFixed(2)} m</Label>
      {!compare&&<Label x={0} y={249}>Keel · 0 m</Label>}
      {compare&&<Label x={0} y={23}>G at {r.gravityPoint.z.toFixed(2)} m</Label>}
    </g>;
  };
  return compare?<>{draw(100,1.55)}{draw(300,3.05)}</>:draw(196,1.55);
}

function Strips(){
  return <>
    <Box x={32} y={26} w={336} h={168}/>
    <Line d="M12 110H388" dash="6 4"/>
    <Label x={103} y={131}>Roll axis</Label>
    {[0.5,1].map((d,i)=><g key={d}>
      <Hatch x={166} y={105-56*d} w={156} h={10}/>
      <Label x={117} y={115-56*d}>{d} m</Label>
      <Label x={345} y={115-56*d}>{i?'4×':'1×'}</Label>
    </g>)}
    <Label x={200} y={159}>Equal strips in plan</Label>
  </>;
}

function Incline({trim=false}){
  const r = pontoonLoading({...loadingDefaults,transverse:trim?0:1.5,longitudinal:trim?2.7:0});
  const slope = trim ? Math.tan(r.trimAngle*Math.PI/180)*3 : Math.tan(r.list*Math.PI/180);
  const dy=(trim ? 100 : 150)*slope;
  return <>
    <Label x={200} y={26}>{trim?'Load 2.7 m towards bow':'Load 1.5 m right'}</Label>
    <Box x={50} y={55} w={300} h={120}/>
    <Line d="M23 125H377" dash="4 4"/>
    <Line d={`M50 ${125+dy}L350 ${125-dy}V175H50Z`} color={c.primary} fill={c.primary}/>
    <Push x={200} y={88} dx={trim?135:150}/>
    <Label x={200} y={160}>{trim?'Mean 0.50 m':'List ≈ 6.34°'}</Label>
    <Label x={100} y={205}>{trim?'Stern 0.40 m':'Left rises'}</Label>
    <Label x={300} y={205}>{trim?'Bow 0.60 m':'Right sinks'}</Label>
    {!trim && <>
      <Line d="M149 253V385H237Z" width={3} color={c.secondary}/>
      <Line d="M149 373h12v12M149 304A51 51 0 0 0 177.3 295.4" />
      <Dot x={149} y={253}/><Dot x={149} y={385}/><Dot x={237} y={385}/>
      <Label x={129} y={253}>M</Label><Label x={100} y={327}>0.90 m</Label>
      <Label x={110} y={390}>Old G</Label><Label x={281} y={390}>New G</Label>
      <Label x={193} y={410}>0.10 m</Label>
      <Label x={271} y={279}>List ≈ 6.34°</Label>
      <Line d="M219 277L175 291" dash="3 3"/>
      <Label x={200} y={441}>Sideways distance enlarged ×6</Label>
    </>}
  </>;
}

function Tanks({split=false}){
  const cells=split?2:1;
  return <>
    <Label x={200} y={28}>{split?'Two sealed widths':'One free surface'}</Label>
    <g transform="rotate(9 200 134)">
      <Box x={60} y={66} w={280} h={136}/>
      {Array.from({length:cells},(_,i)=>{
        const w=280/cells,x=60+w*i,dy=w/2*Math.tan(Math.PI/20);
        return <g key={x}>
          <Line d={`M${x} ${134+dy}l${w} ${-2*dy}V202H${x}Z`} color={c.primary} fill={c.primary}/>
          <Line d={`M${x} 134h${w}`} dash="5 4"/>
          <Push x={x+w*.27} y={96} dx={w*.46}/>
          <Label x={x+w/2} y={183}>{2/cells} m</Label>
        </g>;
      })}
      {split&&<Line d="M200 66V202" width={5}/>}
    </g>
    <Label x={200} y={252}>Reduction in GM · {split?'0.0333':'0.1333'} m</Label>
  </>;
}

export default {
  'keel-scale':[250,Ledger,'Measure all heights from the keel','Multiply each mass by its height. The grey dot marks the structure height only. The structure contributes 6,720 kg·m and the package 930 kg·m. Divide their sum by 9,000 kg. G lies only 0.05 m above the heavier part.'],
  'package-shift':[248,Shift,'A small shift of the whole weight','The package accounts for 600/9,000 of the mass. A 1.5 m move shifts G by one fifteenth of that distance, or 0.10 m. The dashed box shows the start. The package centre ends at the right rail.'],
  'submerged-equilibrium':[240,Camera,'The camera keeps the same volume','The sealed prism displaces 0.10 m² × 1 m = 0.10 m³. The 101.25 kg camera outweighs 100 kg of fresh water but weighs less than the 102.5 kg displaced in denser water.'],
  'tether-pull':[240,()=> <Camera tether/>,'Choose the side that can pull','A rope can pull only towards its anchor. The mass difference of 1.25 kg requires 1.25 × 9.81 ≈ 12.26 N upwards in fresh water and downwards in denser water.'],
  'surface-cut':[212,Plane,'A cut at the surface and the space below','The waterplane covers 18 m². Multiply by the 0.50 m draft of this straight-sided box to get the 9 m³ it displaces.'],
  'top-load':[266,()=> <Heights compare/>,'Less room between G and M','Raise the package by 1.50 m. The combined weight rises by 0.10 m while the hull and the waterline stay the same. The gap to M falls from 0.90 to 0.80 m.'],
  'outer-strips':[217,Strips,'Distance counts twice','Compare the centres of two narrow strips of equal area. Doubling their distance from the axis from 0.5 to 1 m multiplies each strip’s contribution to the second moment by 1²/0.5² = 4.'],
  'height-stack':[266,Heights,'Build the height one step at a time','B is 0.25 m above the keel. Add 13.5 m⁴ divided by 9 m³ to find M at 1.75 m. Subtract the 0.85 m height of G to leave 0.90 m.'],
  'list-cut':[458,Incline,'The waterline climbs on the loaded side','Viewed in hull coordinates, the waterline tilts above the dashed starting level on the right. G moves 0.10 m right. The local slope is 0.10/0.90. Its inverse tangent gives a first estimate of 6.34°. Using the actual wet shape gives about 6.28°.'],
  'trim-profile':[223,()=> <Incline trim/>,'One end gains what the other loses','In the hull view the bow is on the right. G shifts forward by 600 × 2.7/9,000 = 0.18 m. Each end changes by 3 × 0.18/5.4 = 0.10 m. Vertical distances are enlarged.'],
  'ballast-depth':[250,()=> <Ledger ballastMass={1000}/>,'A lower weight and a deeper draft','Dashed levels mark the old G at 0.85 m and draft at 0.500 m. Add 1,000 kg at 0.15 m. The combined height becomes (7,650 + 150)/10,000 = 0.78 m. The draft grows to 10,000/18,000 ≈ 0.556 m.'],
  'ballast-and-free-surface':[268,Tanks,'Liquid runs towards the low side','The dashed line moves with the tank. The water stays level and fills a wedge on the right. For a 2 m long tank the initial sideways correction is 1,000 × (2 × 2³/12)/10,000 ≈ 0.1333 m. Tilt is exaggerated.'],
  'split-tank':[268,()=> <Tanks split/>,'A divider interrupts the transfer','Each half has its own level surface. Two 1 m widths give 2 × 1³/2³ = ¼ of the original sideways correction. The upright centre of gravity stays put.'],
  'case-register':[250,()=> <Ledger register/>,'One baseline for the review','The two centred masses add to 9,000 kg. Both heights use the keel as zero. The combined height is 0.85 m and the upright draft in fresh water is 0.50 m.'],
  'shift-case':[248,()=> <Shift moment/>,'Only the sideways position changes','Move the 600 kg package from the dashed position until its centre reaches the right rail. Its extra mass moment is 600 × 1.5 = 900 kg·m. Total mass stays at 9,000 kg.'],
};
