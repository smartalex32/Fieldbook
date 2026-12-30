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
    <Water y={166} h={100}/>
    <Slice angle={90} centre={135} scale={80} water={166}/>
    <Push x={135} y={18} dx={96} both/>
    <Label x={283} y={24}>1.20 m</Label>
    <Line d="M135 26V269M183 216V98M203 146V64" dash="3 4"/>
    <Dot x={135} y={146} color={c.ink}/><Label x={114} y={151}>K</Label>
    <Dot x={183} y={216}/><Dot x={203} y={146} color={c.accent}/>
    <Line d="M183 98H249M203 64H249" dash="3 4"/>
    <Label x={303} y={69}>G · 0.85 m</Label>
    <Label x={303} y={103}>B · 0.60 m</Label>
    <Label x={68} y={61}>90°</Label>
    <Label x={75} y={221}>1.50 m²</Label>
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
          {check ? <>
            <Label x={83} y={49} fill={c.secondary}>From wet outline</Label>
            <Label x={297} y={69} fill={c.violet}>From side formula</Label>
            <Line d={'M'+gx+' 63h'+(88*wallSidedArm(pontoonLoading(loadingDefaults),15))} width={4} color={c.violet}/>
          </> : <>
            <Label x={91} y={248}>{forces?'88.29 kN down':'G at 0.425 m'}</Label>
            <Label x={316} y={59}>{forces?'88.29 kN up':'B at 0.84993 m'}</Label>
          </>}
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
  const end=start?40:shift?30:80;
  const x=a=>60+312*a/end, y=v=>248-279*v;
  const angles=Array.from({length:end*2+1},(_,i)=>i/2);
  const path=(values,fn)=>'M'+values.map(a=>[x(a),y(fn(a))].join(' ')).join('L');
  const deep=a=>heeledPontoon(loadingDefaults,a).rightingArm;
  const full=!start&&!shift;
  return <>
    <Label x={59} y={22}>Arm (m)</Label>
    {(full ? [-.4,-.2,0,.2,.4,.6] : [0,.2,.4,.6]).map(v=><g key={v}>
      <Line d={'M60 '+y(v)+'H372'} color={v?c.grid:c.axis}/>
      <Label x={49} y={y(v)+5} anchor="end">{v}</Label>
    </g>)}
    <Line d={full ? "M60 57V371" : "M60 57V299"}/>
    {Array.from({length:5},(_,i)=>end*i/4).map(a=><Label key={a} x={x(a)} y={full?395:318}>{a}°</Label>)}
    <Label x={215} y={full?420:341}>Held heel</Label>
    {full&&<Line d={path(angles.filter(a=>a<=40),deep)+'V248Z'} color={c.primary} fill={c.primary} opacity={.19}/>}
    {start&&<>
      <Line d={path(angles,a=>.9*a*Math.PI/180)} color={c.secondary} dash="3 5" width={3}/>
      <Label x={304} y={41} fill={c.secondary}>GM × radians</Label>
    </>}
    {[0,1].map(i=>{
      const setting={...loadingDefaults,transverse:shift&&i?1.5:0,hullDepth:!shift&&i?.75:1.2};
      const arm=a=>heeledPontoon(setting,a).rightingArm;
      const color=i?c.accent:c.primary;
      const contact=deckContactAngle(.5,setting.hullDepth);
      const peak=i?18:30.6, zero=i?44.3:72.1;
      return <g key={i}>
        <Line d={path(angles,arm)} color={color} width={i?2.5:3} dash={i?'6 5':undefined}/>
        <Line d={'M'+(i?220:53)+(full?' 482h30':' 368h30')} color={color} dash={i?'6 5':undefined} width={3}/>
        <Label x={i?259:92} y={full?487:373} anchor="start">{(shift?['Centred','Shifted']:['1.20 m','0.75 m'])[i]}</Label>
        {start && <>
          <Line d={'M'+x(contact)+' 76V248'} color={color} dash="3 4"/>
          <Dot x={x(contact)} y={y(arm(contact))} color={color}/>
          <Label x={x(contact)} y={69} fill={color}>{contact.toFixed(2)}°</Label>
        </>}
        {full&&<>
          <Dot x={x(peak)} y={y(arm(peak))} color={color}/>
          <Label x={x(peak)} y={y(arm(peak))+(i?26:-13)} fill={color}>{arm(peak).toFixed(3)} m</Label>
          <Dot x={x(zero)} y={248} color={color}/>
          <Label x={x(zero)+(i?18:8)} y={i?225:233} fill={color}>{zero}°</Label>
          <Push x={60} y={i?437:460} dx={x(zero)-60} both color={color}/>
        </>}
        {shift&&[0,30].map(a=><Dot key={a} x={x(a)} y={y(arm(a))} color={color}/>)}
      </g>;
    })}
    {shift&&<>
      <Dot x={x(6.2774)} y={248} color={c.accent}/>
      <Line d={'M'+x(6.2774)+' 248l40 27'} color={c.accent}/>
      <Label x={256} y={285}>Settles near 6.28°</Label>
    </>}
    {full&&<Label x={251} y={54}>Shaded to 40° · 0.198 m·rad</Label>}
    {start&&<Label x={192} y={22}>Deck contact</Label>}
  </>;
}

export default {
  'beyond-the-first-degree':[216,Tops,'The same draft leaves different dry heights','Subtract the same 0.50 m draft from each hull depth. The lower deck has only 0.25 m of freeboard. The other has 0.70 m.'],
  'equal-area':[257,Compare,'The wet shape changes while its area stays fixed','Both sections must displace 9 m³ along a 6 m hull. Each shaded area is 9/6 = 1.50 m². At 30° the left bottom corner has lifted clear and the right deck edge is under water.'],
  'tilt-axes':[257,Axes,'A positive turn lowers the right corner','Rotate about the keel midpoint. The right corner starts 1.5 m away at height zero. Its new height is −1.5 × sin(30°) = −0.75 m. The horizontal reference stays level.'],
  'side-strip':[281,Strip,'A quarter turn makes the side the base','The width under water is now the old hull depth of 1.20 m. The wet strip is 1.50/1.20 = 1.25 m deep. Measure both horizontal distances from the vertical through the keel midpoint K.'],
  'arm-gap':[279,Arm,'Measure horizontally at 30°','The wet centre B lies 0.84993 m to the right of the keel origin. G lies 0.85 × sin(30°) = 0.425 m to its right. The two vertical lines are 0.42493 m apart.'],
  'arm-turn':[279,()=> <Arm forces/>,'Equal forces lift the right side','At 30° the buoyant force pushes up to the right of the weight line. Multiply 88.29 kN by the 0.42493 m arm to get a restoring moment of 37.52 kN·m.'],
  'tangent-start':[389,()=> <Arms start/>,'Both curves start with the same slope','The dotted tangent predicts 0.628 m at 40°. Vertical markers show deck contact. Both sealed curves bend away from the tangent. The initial slope is 0.90 m per radian, or 0.90 × π/180 ≈ 0.0157 m per degree. The straight estimate gives 0.07854 m at 5°, close to 0.07894 m.'],
  'sealed-curves':[503,Arms,'Read each peak, positive range and later zero','The arrows span the positive ranges to 44.3° and 72.1°. The shaded area is for the deeper hull to 40°. At 40° the deep box has an arm of 0.38383 m and the shallow box only 0.04699 m. The difference is 0.33684 m. Both assume no water gets inside.'],
  'deck-wet':[257,()=> <Compare contact/>,'First contact at the right deck edge','The dots mark the first touch. The shallow deck reaches water at 9.46° while both bottom corners are wet. At 25.64° the deeper deck touches after the left bottom corner has emerged.'],
  'wall-check':[280,()=> <Arm check/>,'Two measurements of the same gap at 15°','The double arrow uses the wet outline. The short line below uses the straight sides. Both give 0.24687 m. The side formula stops applying when a corner crosses the waterline.'],
  'shift-curve':[389,()=> <Arms shift/>,'Moving the package shifts the whole curve','At 0° the arm changes from zero to −0.10 m. At 30° it changes from 0.42493 to 0.33832 m. The shifted curve rises through zero between 6.27° and 6.28°. With damping the sealed hull settles near 6.28°.'],
  'opening-test':[274,Opening,'A sealed result depends on the corner staying closed','At 30° the low corner is 0.105 m below water. That is 4.36° beyond first deck contact. An open vent there would invalidate the dry interior assumption.'],
};
