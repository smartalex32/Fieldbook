import React from 'react';
import { loadingDefaults, pontoonLoading } from '../labs/models.js';
import { Box, c, Dot, Hatch, Label, Line, Pair, Push, Water } from './parts.jsx';



function Displacement() {
  return <Pair>{i => <>
    <Label x={0} y={24}>{i ? 'Water put back' : 'Floating box'}</Label>
    <Water x={-93} y={107} w={186} h={79}/>
    {!i && <Box x={-75} y={72} w={150} h={60} color={c.ink}/>}
    <Hatch x={-75} y={107} w={150} h={25} color={i ? c.primary : c.secondary}/>
    <Label x={0} y={162}>{i ? '9,000 kg' : '9 m³ excluded'}</Label>
    <Line d="M-75 191v8h150v-8" />
    <Label x={0} y={223}>3 m across</Label>
  </>}</Pair>;
}

function Forces() {
  return <Pair>{i => <>
    <Label x={0} y={23}>{i ? '0.10 m apart' : 'In line'}</Label>
    <Water x={-92} y={122} w={184} h={61}/>
    <Box x={-84} y={83} w={168} h={67} />
    <Line d={`M-16 44V184M${-16+i*39} 44V184`} dash="3 4"/>
    <Push x={-16} y={136} dy={-88} color={c.primary} />
    <Push x={-16+i*39} y={102} dy={88}/>
    <Dot x={-16} y={136} color={c.primary}/><Dot x={-16+i*39} y={102} color={c.accent}/>
    <Label x={-36} y={142}>B</Label><Label x={4+i*39} y={105}>G</Label>
    <Label x={0} y={215}>{i ? 'Clockwise turn' : 'No turn'}</Label>
  </>}</Pair>;
}

function Draft() {
  return <Pair>{i => {
    const {draft} = pontoonLoading({...loadingDefaults, density:i?1025:1000});
    const y = 178 + (draft - 0.5)*6000;
    return <>
      <Label x={0} y={25}>{i?'Salt water':'Fresh water'}</Label>
      <rect x="-91" y="33" width="182" height="182" fill={c.primary} opacity=".10"/>
      <Line d={'M-65 33V40l-5 4 10 4-5 4V'+y+'H65V52l5-4-10-4 5-4V33'} color={c.ink} width={3} />
      <Line d="M-91 58h182M-91 178h182" dash="3 4" />
      <Label x={0} y={49}>0.480 m</Label>
      <Label x={0} y={i?y-10:166}>{draft.toFixed(3)} m</Label>
      {i && <Label x={0} y={201}>0.500 m</Label>}
    </>;
  }}</Pair>;
}

function Reserve(){
  return <>
    <Water y={123} h={80}/>
    <Box x={37} y={53} w={245} h={120} color={c.ink}/>
    <Hatch x={37} y={53} w={245} h={70}/>
    <Label x={160} y={94}>12.6 m³ dry</Label>
    <Label x={160} y={155}>9 m³ displaced</Label>
    <Push x={303} y={53} dy={70} color={c.secondary} both/>
    <Push x={303} y={123} dy={50} color={c.primary} both/>
    <Label x={351} y={94}>0.7 m</Label><Label x={351} y={154}>0.5 m</Label>
    <Label x={160} y={32}>Sealed deck</Label>
  </>;
}

export default {
  'balance-and-displacement': [240, Displacement, 'What would fill the gap?', 'Imagine lifting out a box 6 m long, 3 m across and 0.5 m under water. Fresh water fills the striped space. Its volume is 6 × 3 × 0.5 = 9 m³ and its mass is 9,000 kg.'],
  'float-lines': [234, Forces, 'Equal forces can still turn the hull', 'Buoyancy pushes up through B and weight pulls down through G. Each is 88.29 kN. Move G 0.10 m right and the turn is 88.29 × 0.10 = 8.829 kN·m. The gap is enlarged.'],
  'raft-depth': [230, Draft, 'The same mass needs less salt water', 'Divide 9,000 kg by density and then by the 18 m² base. Draft falls from 0.500 to 0.488 m. To magnify the 12 mm rise, compare the solid hull bottoms between the two dashed depth marks. The surface lies above this enlarged view.'],
  'reserve-slice': [220, Reserve, 'How much sealed space remains?', 'The dry strip stands 1.2 − 0.5 = 0.7 m high. Multiply by the 18 m² base to find 12.6 m³ in reserve. With another 900 kg aboard, 0.05 m of this strip goes under and 11.7 m³ remains.'],
};
