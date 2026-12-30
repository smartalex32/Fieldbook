import React from 'react';
import { integrateStations, stationsDefaults, layeredPressure, denserWater } from '../labs/models.js';
import { Box, c, Dot, Hatch, Label, Line, Pair, Push, Water } from './parts.jsx';

const { stations } = integrateStations(stationsDefaults);
const x = position => 209 + position*45;

function Cuts(){
  return <>
    <Line d="M74 46Q209 1 344 46V136Q209 181 74 136Z" fill={c.primary} color={c.primary}/>
    {stations.map(({x:position,area})=><g key={position}>
      <Line d={`M${x(position)} ${91-area*45}v${area*90}`} color={c.secondary} width={4}/>
      <Line d={`M${x(position)} ${91+area*45}V202`} dash="4 4"/>
      <Box x={x(position)-area*31} y={202} w={area*62} h={15.5} color={c.secondary}/>
      <Label x={x(position)} y={246}>{position} m</Label>
    </g>)}
    <Label x={142} y={96}>3 m</Label><Label x={276} y={96}>3 m</Label>
  </>;
}

function Slab(){
  return <>
    <Line d="M51 109L166 47H346L231 109Z" fill={c.primary}/>
    <Line d="M231 109L346 47V107L231 169Z" fill={c.primary}/>
    <Hatch x={51} y={109} w={180} h={60}/>
    <Label x={141} y={145}>1.50 m²</Label>
    <Label x={310} y={163}>3 m long</Label>
    <Label x={150} y={204}>4.50 m³</Label>
  </>;
}

function Quadrature({curved=false}){
  return <>
    <Label x={99} y={24}>Wet area (m²)</Label>
    <Line d="M74 45V205H352" />
    {[0,1,1.5].map(a=><Label key={a} x={53} y={210-96*a} anchor="end">{a}</Label>)}
    <Line d="M74 109Q209 13 344 109" color={c.secondary} width={3}/>
    <Line d={(curved?'M74 109Q209 13 344 109':'M74 109L209 61L344 109')+'V205H74Z'}
      color={curved?c.secondary:c.accent} fill={curved?c.secondary:c.accent} dash={curved?undefined:'6 4'}/>
    {stations.map(({x:position,area},i)=><g key={position}>
      <Line d={`M${x(position)} ${205-area*96}V205`} dash="3 4"/>
      <Dot x={x(position)} y={205-area*96}/>
      <Label x={x(position)} y={230}>{position} m</Label>
      {curved&&<Label x={x(position)+(i===2?-22:22)} y={163}>×{i===1?4:1}</Label>}
    </g>)}
    <Label x={209} y={260}>Position from middle</Label>
  </>;
}

function Layers({volume=false}){
  return <>
    <Water y={33} h={194} w={164}/>
    <Water y={159} h={68} w={164}/>
    {volume ? <>
      <Box x={63} y={98} w={66} h={122} color={c.ink}/>
      <Hatch x={63} y={159} w={66} h={61}/>
      <Label x={96} y={137}>0.05 m³</Label><Label x={96} y={196}>0.05 m³</Label>
      <Label x={274} y={107}>1,000 kg/m³</Label><Label x={274} y={134}>50 kg</Label>
      <Label x={274} y={183}>1,025 kg/m³</Label><Label x={274} y={210}>51.25 kg</Label>
      <Label x={95} y={68}>Upper layer</Label>
    </>:<>
      {[0,3,3.5].map((depth,i)=><g key={depth}>
        <Dot x={139} y={33+depth*42}/>
        <Line d={`M145 ${33+depth*42}L196 ${[33,135,199][i]}H214`}/>
        <Label x={224} y={[38,140,204][i]} anchor="start">{depth} m</Label>
        <Label x={224} y={[59,161,225][i]} anchor="start">{(layeredPressure(depth,denserWater)/1000).toFixed(3)} kPa</Label>
      </g>)}
      <Label x={88} y={96}>1,000 kg/m³</Label><Label x={84} y={212}>1,025 kg/m³</Label>
    </>}
  </>;
}

function Basin(){
  return <>
    <Label x={200} y={23}>Prediction · 0.500 m</Label>
    <Line d="M158 30V39M158 68V98M158 130V183" color={c.accent} dash="4 4"/>
    <Label x={210} y={60}>A agrees · 0.510 ± 0.020 m</Label>
    <Box x={106} y={73} w={208} h={18} color={c.secondary}/><Dot x={210} y={82}/>
    <Label x={210} y={121}>B falls outside · 0.520 ± 0.005 m</Label>
    <Box x={236} y={133} w={52} h={18} color={c.violet}/><Dot x={262} y={142} color={c.violet}/>
    <Line d="M54 177H366"/>
    {[.48,.5,.52,.54].map((v,i)=><Label key={v} x={54+104*i} y={205}>{v.toFixed(2)}</Label>)}
    <Label x={210} y={235}>Draft (m)</Label>
  </>;
}

function Criteria(){
  return <>
    {['Initial height (m)','Arm at 30° (m)'].map((name,i)=><g key={name} transform={`translate(0 ${i*133})`}>
      <Label x={34} y={27} anchor="start">{name}</Label>
      <Line d="M36 67H352"/>
      <Line d={`M36 67h${316*(i ? .424926:.9)}`} color={c.secondary} width={7}/>
      <Line d={`M${36+316*(i ? .2:.15)} 45v45`} color={c.accent} dash="4 3"/>
      <Label x={36} y={52}>0</Label><Label x={352} y={52}>1</Label>
      <Label x={92} y={111}>Rule {i?'0.20':'0.15'}</Label>
      <Label x={i?227:307} y={93}>Box {i?'0.425':'0.90'}</Label>
    </g>)}
  </>;
}

function Leak({both=false}){
  const draw=(x,added)=><g transform={'translate('+x+' 0)'}>
    <Water x={-94} w={188} y={108} h={91}/>
    <Box x={-67} y={46.33} w={134} h={120}/>
    <Box x={-67} y={121} w={134} h={45.33} color={c.primary} opacity={.32}/>
    <Hatch x={33.5} y={121} w={33.5} h={45.33} color={c.axis}/>
    <Line d="M-67 129V152" width={6} color={c.plot}/>
    <Push x={-90} y={141} dx={36} color={c.primary}/>
    <Label x={0} y={28}>{!both?'Open breach':added?'Added weight':'Lost buoyancy'}</Label>
    <Label x={-8} y={148}>1.5 m³</Label>
    {both && <>
      <Label x={0} y={83}>Draft 0.583 m</Label>
      <Label x={0} y={223}>{added?'18T = 9 + 1.5':'18T − 1.5 = 9'}</Label>
      <Label x={0} y={251}>{added?'1,500 kg added':'14,715 N lost'}</Label>
    </>}
  </g>;
  return both?<>{draw(100,false)}{draw(300,true)}</>:<>
    {draw(119,false)}
    <Label x={119} y={225}>2 m³ space</Label>
    <Line d="M174 134L253 96" dash="4 4"/>
    <Label x={302} y={74}>Solid contents</Label><Label x={302} y={98}>0.5 m³</Label>
  </>;
}

function Platforms(){
  return <>
    <Water y={103} h={190}/>
    <Label x={68} y={25}>Pontoon</Label><Label x={208} y={25}>Semisubmersible</Label><Label x={345} y={25}>Spar</Label>
    <Box x={20} y={65} w={99} h={70}/>
    <Box x={143} y={45} w={126} h={15}/>
    {[154,238].map(x=><g key={x}>
      <Box x={x} y={60} w={20} h={116}/>
      <Box x={x-14} y={176} w={48} h={32}/>
    </g>)}
    <Box x={326} y={53} w={37} h={218}/>
    <Hatch x={327} y={232} w={35} h={38} color={c.accent}/>
    <Line d="M20 103H119M154 103H174M238 103H258M326 103H363" color={c.primary} width={6}/>
    {[[70,84,119,53,87],[206,79,170,189,206],[344,213,187,307,307]].map(([x,g,b,gLabel,bLabel])=><g key={x}>
      {x === 344 && <Line d="M318 213H344M318 187H344"/>}
      <Dot x={x} y={g} color={c.accent}/><Label x={gLabel} y={g+5}>G</Label>
      <Dot x={x} y={b}/><Label x={bLabel} y={bLabel === x ? b-12 : b+5}>B</Label>
    </g>)}
    <Label x={70} y={165}>Waterplane</Label>
    <Line d="M30 148L34 106" color={c.primary}/>
    <Line d="M183 227L165 202M292 264L329 253"/>
    <Label x={151} y={243}>Submerged pontoons</Label>
    <Label x={233} y={269}>Low ballast</Label>
  </>;
}

function Supports(){
  return <Pair>{i=>{
    const d=i?3:2;
    return <>
      <Label x={0} y={28}>{d} m each side</Label>
      <Line d="M0 46V183" dash="4 4"/>
      {[-1,1].map(sign=><g key={sign}>
        <Box x={sign*d*20-20} y={88} w={40} h={40} color={c.primary}/>
        <Dot x={sign*d*20} y={108}/>
        <Label x={sign*d*20} y={155}>4 m²</Label>
      </g>)}
      <Label x={0} y={210}>Offset {8*d*d} m⁴</Label>
    </>;
  }}</Pair>;
}

export default {
  'from-sections-to-a-hull':[263,Cuts,'Match each cut to a wet section','The plan shows three cuts, 3 m apart. At 0.5 m draft the end sections are 2 m wide and the middle one is 3 m wide. That gives areas of 1, 1.5 and 1 m².'],
  'slice-volume':[221,Slab,'A slice with parallel sides','A constant wet area of 1.50 m² over 3 m gives 4.50 m³. Using the middle area for a narrowing end would count water outside the hull.'],
  'trapezoid-plan':[277,Quadrature,'Straight joins miss two curved strips','The dashed joins lie below the true area curve. The two equal intervals give 2 × 3 m × (1 + 1.5)/2 m² = 7.50 m³.'],
  'simpson-plan':[277,()=> <Quadrature curved/>,'Use the middle section four times','The curve through these three samples follows this hull exactly. Multiply the weighted sum by one third of the spacing to get 3 × (1 + 4 × 1.5 + 1)/3 = 8 m³.'],
  'layer-taps':[248,Layers,'Pressure rises faster below the boundary','The first 3 m add 29.43 kPa. Pressure stays continuous as the density changes. The last half metre adds 1,025 × 9.81 × 0.5 ≈ 5,028 Pa. At 3.5 m the gauge reads about 34.458 kPa.'],
  'split-volume':[245,()=> <Layers volume/>,'Equal volumes displace unequal masses','Each half of the instrument excludes 0.05 m³. Multiply each half by its own water density. The displaced masses add to 50 + 51.25 = 101.25 kg. The boundary region is enlarged.'],
  'observed-draft':[250,Basin,'Compare two separate draft readings','At the same nominal load and keel reference, the predicted 0.500 m lies inside range A but below range B. Each dot marks a synthetic reading. The bars show its uncertainty.'],
  'rule-curve':[259,Criteria,'Two different lengths to check','The box starts 0.90 − 0.15 = 0.75 m above the example initial-height criterion. At 30° its sealed arm is 0.425 m. The separate arm criterion asks for 0.20 m at some angle of at least 30°. These comparisons cannot establish compliance.'],
  'flooding-and-compartments':[244,Leak,'How much space can water reach?','At this waterline solid contents occupy a quarter of the 2 m³ compartment. Water entering through the breach can fill 2 × 0.75 = 1.5 m³.'],
  'lost-volume':[269,()=> <Leak both/>,'One breach, one final draft','The same 1.50 m³ fills in both views. Subtract that volume from the support or include its mass aboard. Either way the full 18 m² base encloses 10.50 m³ below the surface. The draft T is 10.50 / 18 ≈ 0.583 m.'],
  'offshore-platform-tradeoffs':[307,Platforms,'Three ways to float at one waterline','Thick blue segments mark the waterplane in each side view. A broad box spreads support. Narrow columns lead down to submerged pontoons. Low ballast in this spar puts G below B. The shapes and centres are illustrative.'],
  'column-spacing':[230,Supports,'The same columns farther apart','Moving each centre from 2 to 3 m raises the offset contribution from 32 to 72 m⁴. Divide the 40 m⁴ gain by 100 m³ displaced to find a 0.40 m gain in initial height if both centres keep their heights.'],
};
