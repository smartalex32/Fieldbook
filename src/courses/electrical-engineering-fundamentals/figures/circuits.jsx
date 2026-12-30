import React from 'react';
import { divider, ohmicLoad } from '../labs/models.js';
import { Source, Resistor, Joint, Switch, Scope, label, line, arrow, dot, repeat, blue, green, axis, amber } from './parts.jsx';
import { Fork } from './experiments.jsx';

function Lamp({ x, y }) {
  return <g transform={'translate('+x+' '+y+')'}>
    <circle cx="0" cy="0" r="19" stroke={axis} strokeWidth="2.4" fill="none" />
    {line('M-13 -13L13 13M13 -13L-13 13',axis,2.5)}
  </g>;
}

function Mesh({ currents = false, simple = false }) {
  return <>
    <Source from={[43,187]} to={[43,50]} />
    {simple ? line('M43 50H203') : <Resistor from={[43,50]} to={[203,50]} />}
    {line('M203 50H353M43 187H353')}
    <Joint x={203} y={50} /><Joint x={203} y={187} />
    <Resistor from={[203,50]} to={[203,187]} /><Resistor from={[353,50]} to={[353,187]} />
    {simple ? <>{label(200,29,'Upper node')}{label(200,215,'Return node')}</> :
      <>{label(118,28,'1 kΩ')}{label(235,29,'X · 3 V',green)}{label(78,168,'6 V')}{label(200,219,'0 V reference')}</>}
    {currents || simple ? repeat(2,i=><g transform={'translate('+(123+155*i)+' 118)'}>
      {line('M-34 3A34 34 0 1 1 -19 28',blue,2.6)}{arrow(-19,28,-11,-11)}
      {label(0,5,simple?'Loop '+(i+1):i?'1.5 mA':'3 mA',blue)}
    </g>) : <>
      {label(150,124,'2 kΩ')}{label(300,124,'2 kΩ')}{arrow(104,72,50)}
      {label(129,98,'3 mA',blue)}{arrow(225,81,0,60,green)}{arrow(375,81,0,60,green)}
    </>}
    {currents && <>{arrow(221,83,0,71,green)}{label(250,176,'1.5 mA',green)}</>}
  </>;
}

function Plates({ work = false }) {
  return <>
    {line('M59 40V160M341 40V160',axis,6)}
    {label(60,24,'+4 V')}{label(341,24,'0 V')}
    {repeat(4,i=><>{label(39,65+28*i,'+',blue)}{label(361,65+28*i,'−',green)}</>)}
    {work ? <>
      {arrow(187,96,-121,0,green)}{arrow(213,96,86,0,blue)}
      {dot(200,96,axis,13)}{label(200,102,'+')}
      {label(130,72,'Move +1 µC',green)}{label(261,72,'Force',blue)}
      {label(200,137,'Energy rises by 4 µJ')}
    </> : <>
      {repeat(3,i=>arrow(83,65+36*i,225))}
      {line('M141 47V153',green,6)}{line('M209 83H283',amber,6)}
      {label(141,25,'Across',green)}{label(248,25,'Along',amber)}
    </>}
    {arrow(59,178,282,0,axis,true)}{label(200,204,'2 mm')}
  </>;
}

const port = divider(5,10000,10000);
const load = ohmicLoad(5,1000);

export default {
  'what-is-a-circuit': [246, () => <>
    {repeat(2,i=><g transform={'translate('+(i*198)+' 0)'}>
      <Source from={[34,152]} to={[34,63]} />
      <Switch from={[34,63]} to={[164,63]} closed={!i} />
      {line('M164 63V88M164 126V152H34')}
      <Lamp x={164} y={107} />
      {label(99,24,i?'Contact lifted':'Contact closed')}
      {label(82,113,'5 V')}{label(135,139,'100 Ω')}
      {i ? <>
        {label(99,183,'5 V across gap')}
        {label(99,218,'0 mA',blue)}
      </> : <>
        {arrow(62,48,72)}{arrow(192,82,0,48)}
        {arrow(97,168,-55)}{label(105,174,'Current',blue,'start')}
        {arrow(42,193,55,0,green)}{label(105,199,'Electrons',green,'start')}
        {label(98,230,'50 mA',blue)}
      </>}
    </g>)}
  </>, 'Follow the wire back to the battery', 'Suppose a 5 volt (V) battery drives a lamp with resistance 100 ohms (Ω). The complete path carries 5 / 100 = 0.05 amperes, or 50 milliamperes (mA). Current runs right at the top and down through the lamp. In the bottom wire, conventional current runs left towards the negative terminal. Electrons drift right. Lift the contact and the current stops. The 5 V now appears across the gap.'],
  'meter-homes': [218, () => <>
    <Source from={[50,174]} to={[50,60]} />
    {line('M50 60H114M152 60H340V97M340 135V174H50M235 60V97M235 135V174')}
    <Joint x={235} y={60}/><Joint x={235} y={174}/><Lamp x={235} y={116}/>
    {repeat(2,i=><g transform={i?'translate(340 116)':'translate(133 60)'}>
      <circle r="19" fill="none" stroke={green} strokeWidth="2.5" />{label(0,6,i?'V':'A',green)}
    </g>)}
    {label(133,25,'50 mA',green)}{label(340,39,'5 V',green)}
    {label(104,122,'5 V')}{label(185,122,'Lamp')}{label(192,202,'Return wire')}
  </>, 'One meter lies in the path and one spans the lamp', 'The ideal ammeter A counts current through the lamp. The voltmeter V compares its two ends without drawing current. The lamp receives 5 × 0.05 = 0.25 watts (W).'],
  'charge-direction': [213, () => <>
    {line('M47 38V188M353 38V188',axis,6)}
    {label(47,24,'+4 V')}{label(353,24,'0 V')}
    {arrow(75,54,250,0,green)}{label(200,44,'Electric field',green)}
    {repeat(2,i=>{
      const y=105+62*i;
      return <>
        <circle cx="200" cy={y} r="15" stroke={blue} strokeWidth="2" fill="none" />
        {label(200,y+5,i?'−':'+',blue)}
        {arrow(i?182:218,y,i?-101:101)}
        {label(i?130:268,y-12,'Force',blue)}
      </>;
    })}
  </>, 'Reverse the charge and the force reverses', 'Compare two separate tests between the same plates. The field points towards 0 V. A positive charge feels a force to the right, a negative charge to the left.'],
  'charge-field-voltage': [218,Plates,'Which patch does the field cross?', 'Voltage falls from 4 V to zero in 0.002 m. The uniform field is 4 / 0.002 = 2000 V/m to the right. It crosses the upright patch head-on and runs along the horizontal one. The patches are shown edge on.'],
  'volt-work': [218,()=><Plates work />,'Move positive charge against the field', 'A microcoulomb (µC) is one millionth of a coulomb. Moving +1 µC from zero to 4 V raises its potential energy by 1 × 4 = 4 microjoules (µJ). Moving back releases that energy.'],
  'flux-skin': [220, () => <>
    {line('M128 77H238V187H128ZM128 77L166 40H276L238 77M276 40V150L238 187',axis)}
    {line('M128 187L166 150H276M166 150V40',axis,1.5,'5 5')}
    {repeat(3,i=>arrow(32,90+30*i,338))}
    {arrow(144,111,-66,0,green)}{arrow(257,111,66,0,green)}
    {label(73,29,'−20 V·m',green)}{label(323,29,'+20 V·m',green)}
    {label(200,211,'Uniform field · 2000 V/m',blue)}
  </>, 'Outward normals point in opposite directions', 'For two opposite faces of 0.01 m² each, the outgoing flux is 2000 × 0.01 = 20 V·m. The incoming flux is −20 V·m. The field runs along the other four faces. Net flux is zero.'],
  'wire-count': [188, () => <>
    {line('M26 53H374V129H26Z',axis,2,null,blue)}{line('M219 35V151',green,3,'6 4')}
    {repeat(10,i=>dot(48+31*i,82+i%2*18,blue,6))}
    {arrow(52,32,124)}{label(302,30,'One cut',green)}
    {label(200,176,'10 mC crosses in 2 s')}
  </>, 'Count each passing portion of charge once', 'Suppose 10 millicoulombs pass the marked cut in two seconds. The average current is 10 / 2 = 5 mA. The dots stand for positive charge moving in the conventional direction.'],
  'power-sign': [197, () => <>
    <Source from={[65,157]} to={[65,47]} /><Resistor from={[320,47]} to={[320,157]} />
    {line('M65 47H320M65 157H320')}{arrow(150,30,94)}
    {label(190,77,load.current*1000+' mA',blue)}{label(63,188,'5 V')}{label(317,188,'1 kΩ')}
    {label(348,75,'+')}{label(348,144,'−')}
    {label(136,109,'−25 mW',blue)}{label(250,109,'+25 mW',green)}
  </>, 'Current enters the positive end of the resistor', 'The resistor absorbs 5 V × 5 mA = 25 mW. At the source the current leaves the positive terminal. Its absorbed power is −25 mW. The signed powers sum to zero.'],
  'node-pair': [214, () => <>
    {label(106,25,'Series')}{label(300,25,'Parallel')}
    <Resistor from={[24,107]} to={[105,107]} /><Resistor from={[105,107]} to={[186,107]} />
    {dot(24,107)}{dot(186,107,green)}{dot(105,107,axis,4)}{label(64,84,'10 kΩ')}{label(148,84,'10 kΩ')}
    {line('M222 67V158M376 67V158')}
    {repeat(2,i=><>
      <Resistor from={[222,67+91*i]} to={[376,67+91*i]} />{label(300,49+91*i,'10 kΩ')}
    </>)}
    {dot(222,107)}{dot(376,107,green)}{label(105,197,'20 kΩ')}{label(300,197,'5 kΩ')}
  </>, 'Trace the two end nodes', 'In series the two resistors share just the middle node, so their resistances add to 20 kΩ. In parallel both reach the same two end nodes. Two equal paths halve the resistance to 5 kΩ.'],
  'series-parallel': [226, () => <>
    <Source from={[46,187]} to={[46,60]} /><Resistor from={[46,60]} to={[207,60]} />
    {line('M207 60H334M46 187H334')}{repeat(2,i=><>
      <Resistor from={[207+127*i,60]} to={[207+127*i,187]} color={i?green:axis} />
      <Joint x={207} y={60+i*127} />
    </>)}
    {label(123,34,'10 kΩ')}{label(268,31,'Output 1.667 V',green)}
    {label(85,163,'5 V')}{label(158,130,'10 kΩ')}{label(287,109,'Load',green)}{label(287,135,'10 kΩ',green)}
    {label(200,214,'0 V reference')}
  </>, 'The load shares both ends of the lower leg', 'Two 10 kΩ paths in parallel give 5 kΩ. The divider gives 5 × 5 / (10 + 5) ≈ 1.667 V. The top resistor now drops 3.333 V instead of 2.5 V.'],
  'wire-redraw': [171, () => <>
    {line('M40 52H360M40 137H109V94H200V137H274V94H360',blue,3)}
    {repeat(3,i=><>{dot(40+i*160,52)}{dot(40+i*160,i===2?94:137)}{label(40+i*160,31,'6 V')}</>)}
    {label(200,163,'Same three taps · 6 V each')}
  </>, 'Bends do not split an ideal wire into nodes', 'Each dot is 6 V above the same reference. A meter across any two dots on either version reads 6 − 6 = 0 V.'],
  'walk-loops': [229, ()=><Mesh simple />,'Two windows in a network of three branches', 'One source and two resistors join the same two nodes. Trace the left and right windows clockwise. The outer route combines those two walks.'],
  kirchhoff: [246,Fork,'The full 6 V reaches both branches', 'Trace the wire straight from the positive terminal to X. A 1 kΩ branch draws 6 mA and a 2 kΩ branch draws 3 mA. Their sum, 9 mA, enters the fork.'],
  'voltage-walk': [195, () => <>
    {line('M35 143H101V56H275V143H366',blue,3)}
    {label(201,34,'6 V at the fork')}{label(61,173,'0 V')}{label(326,173,'0 V')}
    {arrow(78,131,0,-65,green)}{arrow(300,65,0,65,amber)}
    {label(144,107,'Source',green)}{label(220,107,'Load',amber)}
  </>, 'Walk from the return through either branch', 'Follow the circuit from left to right on this potential trace. Rise by 6 V at the source, then drop 6 V through either resistor. Both routes give 0 + 6 − 6 = 0 V.'],
  'node-solve': [231,Mesh,'A resistor now sits between the source and X', 'The pair of 2 kΩ paths acts like 1 kΩ. The upper 1 kΩ resistor now takes half the supply. Relative to the return, X is at 6 × 1 / (1 + 1) = 3 V.'],
  'nodal-mesh': [231, ()=><Mesh currents />,'Subtract the two clockwise currents on the shared branch', 'The left mesh sends 3 mA down the middle 2 kΩ resistor. The right mesh sends 1.5 mA up it. The net 1.5 mA flows down, giving 3 V from X to the return. The outer right resistor is also 2 kΩ.'],
  'source-sum': [375, () => <>
    {repeat(3,i=><g transform={'translate(0 '+(i*123)+')'}>
      <Resistor from={[37,33]} to={[164,33]} />
      <Resistor from={[164,33]} to={[291,33]} />
      <Joint x={164} y={33} />
      {line('M37 104H291')}
      {repeat(2,j=>{
        const x=j?291:37;
        const off=i===2-j;
        return <>
          {off?line('M'+x+' 33V104',green,3):<Source from={[x,104]} to={[x,33]} />}
          {label(x+(j?-53:53),75,off?'Wire':j?'2 V':'6 V',off?green:blue)}
        </>;
      })}
      {label(164,22,[4,3,1][i]+' V',blue)}
      {label(164,93,'0 V')}
      {label(349,58,i?'Only':'Both')}{label(349,81,['sources','6 V','2 V'][i])}
    </g>)}
  </>, 'Add the two contributions to the centre voltage', 'The resistors are equal. Replace the inactive voltage source with a wire. Half of 6 V reaches the centre in the second circuit and half of 2 V in the third. Together they give 3 V + 1 V = 4 V.'],
  'source-equivalents': [223, () => <>
    <Source from={[32,165]} to={[32,56]} /><Resistor from={[32,56]} to={[172,56]} />
    {line('M32 165H172M232 56H375M232 165H375M232 56V90M232 130V165')}
    <circle cx="232" cy="110" r="20" fill="none" stroke={axis} strokeWidth="2"/>
    {arrow(232,123,0,-26)}
    <Resistor from={[325,56]} to={[325,165]} /><Joint x={325} y={56}/><Joint x={325} y={165}/>
    {label(102,30,'5 kΩ')}{label(324,30,'5 kΩ')}
    {label(104,116,'2.5 V')}{label(283,116,'0.5 mA')}
    {repeat(2,i=><>{dot(172+203*i,56)}{dot(172+203*i,165,green)}</>)}
    {label(100,204,'Thévenin')}{label(297,204,'Norton')}
  </>, 'Two ways to represent the same port', 'The upper dot is positive relative to the lower dot. The left port gives 2.5 V open. On the right, 2.5 V / 5 kΩ = 0.5 mA through the parallel resistance gives the same open voltage.'],
  'port-line': [247, () => <Scope yName="Terminal voltage (V)" xName="Load current (mA)" xMax={.5} yMax={2.5} xs={[0,.25,.5]} ys={[0,1.25,2.5]}>
    {(x,y)=><>
      {line('M67 42L369 182',blue,3)}
      {repeat(2,i=>{
        const s=divider(5,10000,10000,i?10000:20000);
        const px=x(s.loadCurrent*1000), py=y(s.outputVoltage);
        return <>
          {line('M'+px+' '+py+(i?'L225 88':'L186 56'),green,1.6)}
          {dot(px,py,green)}
        </>;
      })}
      {label(242,61,'20 kΩ · 2 V',green)}{label(302,93,'10 kΩ · 1.667 V',green)}
      {label(146,163,'Slope −'+port.outputResistance/1000+' kΩ')}
    </>}
  </Scope>,'More load current means less terminal voltage', 'Join the open point at 2.5 V to the short-circuit point at 0.5 mA. A fall of 2.5 V per 0.5 mA gives a slope of −5 kΩ. The dots show two loads on that same line.'],
};
