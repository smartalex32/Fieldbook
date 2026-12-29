import React from 'react';
import { deckContactAngle, heeledPontoon, loadingDefaults, pontoonLoading, wallSidedArm } from '../labs/models.js';
import { Box, c, Dot, Label, Line, Pair, Push, Water } from './parts.jsx';

// Draw in world coordinates. The same transform projects the wet polygon, corners and forces.
function Slice({angle, depth=1.2, scale=76, water=136, centre=165, children}){
  const point=heeledPontoon({...loadingDefaults,hullDepth:depth},angle);
  const at=([x,z])=>[centre+x*scale,water+(point.waterline-z)*scale];
  const path=points=>'M'+points.map(p=>at(p).join(' ')).join('L')+'Z';
  return <>
    <Line d={path(point.hull)} color={c.ink} fill={c.axis}/>
    <Line d={path(point.wetHull)} color={c.primary} fill={c.primary} opacity={0.26}/>
    {children?.(point,at)}
  </>;
}

function Tops(){
  return <Pair>{i=><>
    <Label x={0} y={23}>{i?'1.20':'0.75'} m deep</Label>
    <Water x={-92} w={184} y={117} h={56}/>
    <Slice angle={0} depth={i?1.2:0.75} centre={0} scale={55} water={117}/>
    <Label x={0} y={199}>{i?'0.70':'0.25'} m dry</Label>
  </>}</Pair>;
}

function Compare({contact=false}){
  return <Pair>{i=>{
    const depth=contact&&!i?0.75:1.2;
    const angle=contact?deckContactAngle(.5,depth):i*30;
    return <>
      <Label x={0} y={24}>{contact?depth.toFixed(2)+' m hull':angle+'°'}</Label>
      <Water x={-94} y={138} h={74} w={188}/>
      <Slice angle={angle} depth={depth} centre={-9} scale={50} water={138}>
        {({hull},at)=>contact&&<Dot x={at(hull[2])[0]} y={138} color={c.accent}/>}
      </Slice>
      <Label x={0} y={239}>{contact?angle.toFixed(2)+'°':'1.50 m² wet'}</Label>
    </>;
  }}</Pair>;
}

function Axes(){
  return <>
    <Line d="M23 146H372M180 24V241" dash="4 4"/>
    <Line d="M60 146H300" color={c.axis} width={3}/>
    <g transform="rotate(30 180 146)">
      <Box x={60} y={50} w={240} h={96} color={c.ink}/>
      <Dot x={300} y={146} color={c.accent}/>
    </g>
    <Line d="M246 146A66 66 0 0 1 237.16 179"/>
    <Label x={270} y={169}>30°</Label><Dot x={300} y={146} color={c.axis}/>
    <Push x={320} y={146} dy={60} both/>
    <Label x={351} y={181}>0.75 m</Label>
    <Label x={99} y={171}>Keel before</Label>
    <Label x={281} y={238}>Corner after</Label>
  </>;
}

function Strip(){
  return <>
    <Water y={166} h={99}/>
    <Slice angle={90} centre={135} scale={80} water={166}/>
    <Label x={183} y={79}>90°</Label>
    <Label x={183} y={140}>1.20 m</Label>
    <Label x={183} y={222}>1.5 m²</Label>
    <Push x={259} y={166} dy={100} both/>
    <Label x={315} y={221}>1.25 m</Label>
  </>;
}

function Arm({forces=false,check=false}){
  const angle=check?15:30;
  return <>
    <Water y={158} h={109}/>
    <Slice angle={angle} water={158} scale={88} centre={158}>
      {({centreOfGravity,buoyancy,rightingArm},at)=>{
        const [gx,gy]=at(centreOfGravity),[bx,by]=at(buoyancy);
        return <>
          <Line d={`M${gx} 38V249M${bx} 38V249`} dash="3 4" />
          <Push x={gx} y={43} dx={bx-gx} both color={c.secondary}/>
          <Label x={(gx+bx)/2} y={24}>Arm {rightingArm.toFixed(5)} m</Label>
          {forces&&<>
            <Push x={gx} y={gy} dy={107}/><Push x={bx} y={by} dy={-107} color={c.primary}/>
          </>}
          <Dot x={gx} y={gy} color={c.accent}/><Dot x={bx} y={by} color={c.primary}/>
          <Label x={gx-15} y={gy+6} anchor="end">G</Label>
          <Label x={bx+15} y={by+6} anchor="start">B</Label>
          <Label x={91} y={248}>{forces?'88.29 kN down':check?'Wet outline':'G at 0.425 m'}</Label>
          <Label x={316} y={59}>{forces?'88.29 kN up':check?'Side walls':'B at 0.84993 m'}</Label>
          {check&&<Line d={`M${gx} 53h${88*wallSidedArm(pontoonLoading(loadingDefaults),15)}`} width={4} color={c.accent}/>}
        </>;
      }}
    </Slice>
  </>;
}

function Opening(){
  return <>
    <Water y={149} h={108}/>
    <Slice angle={30} water={149} centre={139} scale={83}>
      {({hull},at)=>{
        const [x,y]=at(hull[2]);
        return <>
          <Dot x={x} y={y} color={c.danger}/>
          <Line d={`M${x+6} ${y}L335 190`} color={c.danger}/>
          <Label x={326} y={228}>0.105 m under</Label>
          <Label x={310} y={130}>Waterline</Label>
          <Label x={105} y={229}>Held at 30°</Label>
        </>;
      }}
    </Slice>
  </>;
}

function Arms({start=false,shift=false}){
  const end=start?5:shift?30:50, max=start?.08:.5, min=start?0:-.1;
  const x=a=>65+295*a/end, y=v=>220-170*(v-min)/(max-min);
  const points=Array.from({length:end*2+1},(_,i)=>i/2);
  return <>
    <Label x={70} y={25}>Arm (m)</Label>
    {[min,max/2,max].map(v=><g key={v}>
      <Line d={`M65 ${y(v)}H360`} color={c.grid}/>
      <Label x={53} y={y(v)+5} anchor="end">{v}</Label>
    </g>)}
    <Line d={`M65 50V220M65 ${y(0)}H360`} />
    {Array.from({length:6},(_,i)=>end*i/5).map(a=><Label key={a} x={x(a)} y={242}>{a}°</Label>)}
    <Label x={210} y={269}>Held heel</Label>
    {[0,1].map(i=>{
      const settings={...loadingDefaults,transverse:shift&&i?1.5:0,hullDepth:!shift&&i ? .75:1.2};
      const arm=a=>start&&i ? .9*a*Math.PI/180:heeledPontoon(settings,a).rightingArm;
      const color=i?c.accent:c.primary;
      return <g key={i}>
        <Line d={'M'+points.map(a=>[x(a),y(arm(a))].join(' ')).join('L')} color={color} width={i?2.5:4} dash={i?'6 5':undefined}/>
        <Line d={`M${i?210:53} 298h30`} color={color} dash={i?'6 5':undefined} width={3}/>
        <Label x={i?249:92} y={303} anchor="start">{(start?['Both hulls','Tangent']:shift?['Centred','Shifted']:['1.20 m','0.75 m'])[i]}</Label>
        {(start?[1]:shift?[0,30]:[40]).map(a=><Dot key={a} x={x(a)} y={y(arm(a))} color={color} r={i?4:6}/>)}
      </g>;
    })}
  </>;
}

export default {
  'beyond-the-first-degree':[216,Tops,'The same draft leaves different dry heights','Subtract the same 0.50 m draft from each hull depth. The lower deck has only 0.25 m of freeboard. The other has 0.70 m.'],
  'equal-area':[257,Compare,'The wet shape changes while its area stays fixed','Both sections must displace 9 m³ along a 6 m hull. Each shaded area is 9/6 = 1.50 m². At 30° the left bottom corner has lifted clear and the right deck edge is under water.'],
  'tilt-axes':[257,Axes,'A positive turn lowers the right corner','Rotate about the keel midpoint. The right corner starts 1.5 m away at height zero. Its new height is −1.5 × sin(30°) = −0.75 m. The horizontal reference stays level.'],
  'side-strip':[281,Strip,'A quarter turn makes the side the base','The width under water is now the old hull depth of 1.20 m. A vertical strip 1.50/1.20 = 1.25 m deep gives the required wet area.'],
  'arm-gap':[279,Arm,'Measure horizontally at 30°','The wet centre B lies 0.84993 m to the right of the keel origin. G lies 0.85 × sin(30°) = 0.425 m to its right. The two vertical lines are 0.42493 m apart.'],
  'arm-turn':[279,()=> <Arm forces/>,'Equal forces lift the right side','At 30° the buoyant force pushes up to the right of the weight line. Multiply 88.29 kN by the 0.42493 m arm to get a restoring moment of 37.52 kN·m.'],
  'tangent-start':[320,()=> <Arms start/>,'Both curves start with the same slope','Both hulls follow the solid line here. The initial slope is 0.90 m per radian, or 0.90 × π/180 ≈ 0.0157 m per degree. The straight estimate gives 0.07854 m at 5°, close to 0.07894 m.'],
  'sealed-curves':[320,Arms,'The advantage of a higher sealed deck at 40°','At the dots the deep box has an arm of 0.38383 m and the shallow box only 0.04699 m. The difference is 0.33684 m. Both assume no water gets inside.'],
  'deck-wet':[257,()=> <Compare contact/>,'First contact at the right deck edge','The dots mark the first touch. The shallow deck reaches water at 9.46° while both bottom corners are wet. At 25.64° the deeper deck touches after the left bottom corner has emerged.'],
  'wall-check':[280,()=> <Arm check/>,'Two measurements of the same gap at 15°','The double arrow uses the wet outline. The short line below uses the straight sides. Both give 0.24687 m. The side formula stops applying when a corner crosses the waterline.'],
  'shift-curve':[320,()=> <Arms shift/>,'Moving the package shifts the whole curve','At 0° the arm changes from zero to −0.10 m. At 30° it changes from 0.42493 to 0.33832 m. The shifted hull would turn if released from upright.'],
  'opening-test':[274,Opening,'A sealed result depends on the corner staying closed','At 30° the low corner is 0.105 m below water. That is 4.36° beyond first deck contact. An open vent there would invalidate the dry interior assumption.'],
};
