import React from 'react';
import { laminarSpeed, pipeFlow, stagnationRatios, blasiusSpeed, boundaryLayer, cylinderSurface } from '../labs/flow-models.js';
import { label, line, arrow, dot, box, repeat, curve, blue, green, axis, ink, amber, violet } from './parts.jsx';

function Profile({ x, flat = false }) {
  const speed = f => flat ? .02 : laminarSpeed(.02,f);
  return <>
    {line(curve(40,t=>[x+1750*speed(t*2-1),54+t*110]),blue,2.5)}
    {repeat(5,i=>arrow(x,109+22*(i-2),1750*speed(.4*(i-2))))}
  </>;
}

function Layer({ two = false }) {
  const height = x => 35000*boundaryLayer(.5,x,1e-6).thickness;
  return <>
    {line('M28 162H382',axis,5)}
    {line(curve(90,t=>[30+320*t,162-height(t*.2)])+'V162Z',blue,2.5,null,blue)}
    {label(35,188,'0')}{label(350,188,'0.20')}{label(202,215,'From leading edge (m)')}
    {arrow(350,162,0,-height(.2),green,true)}{label(338,33,'3.16 mm',green)}
    {two ? <>{arrow(110,162,0,-height(.05),green,true)}{label(110,188,'0.05')}{label(101,89,'1.58 mm',green)}</> :
      <>{arrow(33,66,104)}{label(96,43,'0.50 m/s')}{label(220,145,'Slower water')}</>}
  </>;
}

function Drop({ elbows = false }) {
  return <>
    {line('M70 38V215H368')}
    {label(15,22,'Cumulative loss (Pa)',ink,'start')}
    {line(elbows?'M70 215L160 170V158L280 98V86L370 41':'M70 215L370 65',blue,3)}
    {elbows ? <>{label(126,142,'+200')}{label(245,71,'+200')}{label(327,38,'2900')}
      {line('M160 170V158M280 98V86',amber,5)}</> :
      <>{label(322,62,'2500')}{label(200,277,'Same pipe, two factor names')}
        {line('M178 292V353')}{line('M178 302H362',green,7)}{line('M178 338H224',violet,7)}
        {label(165,308,'Darcy 0.025',green,'end')}{label(165,344,'Fanning 0.00625',violet,'end')}
        {label(200,379,'4 × 0.00625 = 0.025')}</>}
    {label(54,229,'0')}{label(364,238,'10')}{label(215,240,'Length (m)')}
  </>;
}

const gas = stagnationRatios(.8);
const flank = cylinderSurface(90,.5);
export default {
  'pipe-case-briefing': [218, () => <>
    {box(14,54,372,110,blue)}{repeat(3,i=><Profile x={[35,159,289][i]} flat={!i} />)}
    {line('M159 54V32M289 54V32',axis,3)}
    {label(49,27,'Inlet')}{label(159,24,'A')}{label(289,24,'B')}
    {arrow(159,181,130,0,axis,true)}{label(224,206,'3 m')}
  </>, 'Choose taps where the speed profiles match', 'The initially flat profile rounds out. At A and B the same parabola has centre speed 2 × 0.020 = 0.040 m/s. Both taps are in developed flow.'],
  'bore-gauge': [210, () => <>
    <circle cx="125" cy="104" r="81" fill="none" stroke={axis} strokeWidth="18" />
    {arrow(53,104,144,0,blue,true)}{label(125,87,'10 mm')}{dot(125,104,green)}
    {arrow(125,104,0,72,green)}{label(163,143,'5 mm',green)}
    {line('M197 50H252',axis)}{label(302,56,'Wall')}
    {label(300,107,'Bore area')}{label(300,134,'78.54 mm²',blue)}
  </>, 'Measure between the inside surfaces', 'A 10 mm bore has radius 5 mm. The area open to water is π × 5² = 25π ≈ 78.54 mm². The pipe wall carries no water.'],
  'tube-scale': [216, () => <>
    {repeat(2,i=><g transform={'translate(0 '+(i*104)+')'}>
      {box(24,18+i*18,211,72-i*36,blue)}{arrow(52,54,75*(i+1))}
      {label(300,38,i?'5 mm':'10 mm')}{label(300,63,i?'0.04 m/s':'0.02 m/s')}
      {label(300,88,'Re = '+pipeFlow(i?.04:.02,0,i?.005:.01).reynolds,green)}
    </g>)}
  </>, 'Halve the bore and double the speed', 'In the same water, both products are 0.0002 m²/s. Dividing by kinematic viscosity 0.000001 m²/s gives Reynolds number 200 in both tubes.'],
  'regime-band': [179, () => <>
    {label(200,24,'Reynolds number (unitless)')}
    {box(20,69,138,42,blue)}{box(158,69,102,42,amber)}{box(260,69,120,42,green)}
    {repeat(10,i=>line('M'+(159+i*10)+' 110l2 -8m6 -24l2 -8',amber,1.3))}
    {label(87,96,'Laminar')}{label(209,96,'Transition')}{label(320,96,'Turbulent')}
    {label(158,57,'2300')}{label(260,57,'4000')}{label(158,136,'0.23')}{label(260,136,'0.40')}{label(207,166,'Speed in a 10 mm bore (m/s)')}
  </>, 'A band where the loss estimate is withheld', 'For this water and bore, multiply speed in m/s by 10,000. From 0.23 through 0.40 m/s the lab withholds a unique friction factor. These are teaching boundaries.'],
  'parabolic-cut': [205, () => <>
    {line('M35 35H365M35 165H365',axis,5)}
    {line(curve(60,t=>[66+4000*laminarSpeed(.02,2*t-1),35+130*t]),blue,3)}
    {repeat(5,i=>arrow(66,35+i*32.5,4000*laminarSpeed(.02,i/2-1)))}
    {label(89,24,'Wall · 0 m/s')}{label(283,71,'Halfway · 0.03')}{label(304,106,'Centre · 0.04')}{label(200,193,'Axial speed (m/s)')}
  </>, 'Fastest at the centre, still at the wall', 'Multiply 0.04 m/s by one minus the squared radius fraction. Fractions 0, 0.5 and 1 give 0.04, 0.03 and 0 m/s.'],
  'double-bore': [296, () => <>
    {label(200,23,'Bore 10 mm · 0.020 m/s · 19.2 Pa')}
    {box(37,39,202,22,blue)}{arrow(50,50,95)}{label(311,55,'Start')}
    {repeat(2,i=><g transform={'translate(0 '+(i*104)+')'}>
      {label(200,101,i?'Same flow · 0.005 m/s':'Same speed · 0.020 m/s')}
      {box(37,115,202,44,blue)}{arrow(50,137,i?23.75:95)}
      {label(311,142,i?'1.2 Pa':'4.8 Pa',green)}
      {label(138,181,'20 mm')}
    </g>)}
  </>, 'Double the bore under two different conditions', 'In the same 3 m span at fixed speed, loss falls to one quarter. At fixed flow the area quadruples and the speed also falls to a quarter. Together these changes cut the loss to one sixteenth.'],
  'tap-line': [225, () => <>
    {label(14,24,'Gauge pressure (Pa)',ink,'start')}{line('M70 37V165H365')}
    {line('M70 45L350 121.8',blue,3)}{dot(70,45)}{dot(350,121.8)}
    {label(38,50,'30')}{label(38,126,'10.8')}{label(38,170,'0')}{label(70,187,'0')}{label(350,187,'3')}
    {label(265,61,'−6.4 Pa/m',blue)}{label(212,213,'Distance (m)')}
  </>, 'A uniform pressure gradient across the developed span', 'With illustrative gauge readings 30 and 10.8 Pa, the slope is (10.8 − 30) / 3 = −6.4 Pa/m. The speed profile stays the same as pressure falls.'],
  'darcy-line': [393,Drop,'Check which friction factor the equation uses', 'For this 10 m line with 50 mm bore, length divided by diameter is 200. With dynamic pressure 500 Pa, Darcy loss is 0.025 × 200 × 500 = 2500 Pa. The Fanning factor for the same pipe is one quarter as large.'],
  'fitting-steps': [253,()=><Drop elbows />,'Each elbow adds a local drop', 'Two example elbows each add 0.4 × 500 = 200 Pa. Together with 2500 Pa along the straight pipe that gives 2900 Pa. The lab uses a different pipe. Set combined K to 0.8 to include both fittings.'],
  'external-case-briefing': [190, () => <>
    {line('M95 155H382',axis,6)}{line(curve(48,t=>[95+287*t*t,155-69*t])+'V155Z',blue,2,null,blue)}
    {label(176,24,'Freestream · 0.50 m/s')}{arrow(22,47,114)}
    {repeat(6,i=>arrow(238.5,155-i*69/Math.SQRT2/3,114*blasiusSpeed(5*i/3)))}
    {line('M125 94L172 136',blue)}{label(116,86,'Slowed layer',blue)}
    {label(201,182,'Plate · 0 m/s')}
  </>, 'Choose the incoming reference outside the slowed water', 'The undisturbed flow moves at 0.50 m/s. Water touching the stationary plate has zero speed. At the upper edge of the shaded layer the speed has reached about 99% of the incoming speed. The vertical scale is enlarged.'],
  'wake-check': [259, () => <>
    {label(199,24,'Separation points · illustrative')}
    <circle cx="148" cy="131" r="61" stroke={axis} strokeWidth="3" fill="none"/>
    {repeat(3,i=>arrow(12,85+i*46,52))}
    {repeat(2,i=><g transform={i?'translate(0 262) scale(1 -1)':undefined}>
      {line('M79 131A69 69 0 0 1 172 66L169 74A61 61 0 0 0 87 131Z',green,2,null,green)}
      {line('M172 66Q251 92 375 81',blue,2,'6 4')}
      {dot(172,66,amber)}{line('M172 66L197 41',amber)}
    </g>)}
    {label(148,136,'Housing')}{label(298,119,'Slow wake')}
    {arrow(322,145,-55,0,amber)}{label(203,247,'Flow turns back inside the wake')}
  </>, 'The wall layer leaves a round housing', 'The thin shaded layer follows the front of the housing. Beyond the marked points it leaves the wall. Water in the wake can flow backwards. This sketch uses illustrative separation points. Their positions depend on Reynolds number and roughness.'],
  'layer-grow': [226, ()=><Layer two />,'Four times as far along gives twice the thickness', 'For steady laminar water at 0.50 m/s, multiply the square root of viscosity (0.000001 m²/s) times distance divided by speed by five. Thickness grows from 1.58 to 3.16 mm. The vertical scale is enlarged.'],
  'wall-layers-and-separation': [324, () => <>
    {label(200,22,'Downstream velocity (m/s)')}{arrow(321,16,55,0,axis)}
    {repeat(3,i=>{
      // t is distance above the wall in mm. The first derivative fixes wall shear.
      const offset = t => 1500 * [.040*t + .010*t*t, .040*t*t, -.010*t + .004*t*t + .010*t**4][i];
      return <g transform={'translate('+(132*i)+' 0)'}>
        {label(67,51,['Attached','Separating','Reversed'][i])}
        {line('M15 197H123',axis,4)}{line('M41 86V197',axis,1.6,'5 4')}
        {line('M41 82H116M41 79V85M116 79V85',axis,1.2)}
        {label(41,73,'0')}{label(112,73,'0.05')}
        {line(curve(48,t=>[41+offset(t),197-108*t]),blue,3)}
        {dot(41+offset(.5),143,i===2?amber:green,4)}
        {arrow(i===2?100:34,300,i===2?-66:66,0,i===2?amber:green)}
        {label(67,222,['+40 s⁻¹','0 s⁻¹','−10 s⁻¹'][i])}
        {label(67,246,['0.04 Pa','0 Pa','−0.01 Pa'][i])}
      </g>;
    })}
    {label(200,278,'Flow direction at each dot · 0.5 mm')}
  </>, 'Read the velocity just above the wall', 'Each curve starts at the wall and ends 1 mm above it. The dashed line marks zero velocity. In the last profile the dot lies to its left, so the water there moves upstream. The numbers below each wall give the velocity gradient there and the shear stress it produces in water of viscosity 0.001 Pa·s. These are example profiles as pressure rises downstream.'],
  'pressure-ring': [256, () => <>
    {label(47,23,'Cₚ')}{label(144,23,'Pressure (Pa)')}
    {line('M74 50V226')}{repeat(5,i=><>{line('M67 '+(50+44*i)+'h14')}{label(43,56+44*i,1-i)}</>)}
    {label(122,56,'+125',green)}{label(122,100,'0',blue)}{label(122,232,'−375')}
    <circle cx="311" cy="147" r="62" stroke={axis} strokeWidth="3" fill="none"/>
    {line('M155 50H249V147',green,2,'5 4')}{dot(249,147,green)}
    {arrow(153,94,68)}{label(200,120,'Stream',blue)}{label(299,153,'Front',green)}
    {label(278,233,'U = 0.50 m/s')}
  </>, 'Measure pressure relative to the incoming water', 'At density 1000 kg/m³ the dynamic pressure is ½ × 1000 × 0.50² = 125 Pa. Divide the pressure difference from the incoming stream by 125 Pa. In this ideal example the water stops at the front, giving a rise of 125 Pa and a coefficient of 1.'],
  'force-directions': [287, () => <>
    {arrow(53,29,94)}{label(251,35,'Incoming flow')}
    <circle cx="99" cy="149" r="46" stroke={axis} strokeWidth="3" fill="none"/>
    {repeat(2,i=><>{arrow(13,132+34*i,42,0,amber)}{arrow(159,132+34*i,-16,0,amber)}</>)}
    {label(49,89,'High')}{label(149,89,'Low')}{arrow(91,149,81,0,green)}
    {label(99,226,'Pressure drag',green)}
    {line('M215 151Q228 100 383 151Q265 174 215 151Z',axis,3,null,blue)}
    {repeat(3,i=><>{arrow(249+i*44,210,0,-44,amber)}{arrow(249+i*44,104,0,15,amber)}</>)}
    {arrow(311,151,0,-89,green)}{label(268,69,'Lift',green)}
    {label(286,237,'Higher below')}
    {label(198,273,'Short arrows · weaker pressure',amber)}
  </>, 'Unequal pressure can push along or across the flow', 'A high front pressure and low wake pressure give a downstream force. Higher pressure underneath the second body produces upward lift. The long green arrows show the net forces.'],
  'cylinder-flanks': [243, () => <>
    <circle cx="188" cy="120" r="64" fill="none" stroke={axis} strokeWidth="3" />
    {repeat(2,i=><>{dot(188,56+128*i)}{arrow(114,45+150*i,148)}
      {label(188,24+i*205,(i?'270°':'90°')+' · '+flank.relativePressure+' Pa',blue)}</>)}
    {dot(124,120,green)}{dot(252,120,green)}{label(61,126,'+125 Pa')}{label(322,126,'+125 Pa')}
    {label(188,112,'Flanks',blue)}{label(188,137,'1 m/s',blue)}
  </>, 'Equal pressure on the two flanks', 'The arrows show surface flow at 1 m/s. At either flank the pressure coefficient is 1 − 4 = −3. Relative pressure is −3 × 125 = −375 Pa. Matching front and rear pressures cancel drag in this ideal solution.'],
  'shear-paddle': [199, () => <>
    {arrow(56,47,276)}{label(182,26,'At 0.2 m · 0.6 m/s')}
    {arrow(56,100,138)}{dot(56,153)}{line('M56 153L332 47',blue,1.5,'5 6')}
    {line('M233 88l53 53M233 141l53 -53',axis,6)}{dot(259,115,green)}
    {line('M278 69Q312 78 311 117',green,3)}{arrow(311,117,-5,17,green)}
    {label(88,183,'At 0 m · still')}{label(282,183,'Clockwise',green)}
  </>, 'A faster upper stream turns a paddle', 'When horizontal speed is three times height in SI units, it rises from 0 to 0.60 m/s over 0.20 m. The upper blades are carried farther right. Clockwise turning gives negative vorticity here.'],
  'circulation-square': [221, () => <>
    {box(127,47,132,132,axis)}
    {arrow(127,179,132,0,green)}{arrow(259,179,0,-132,green)}{arrow(259,47,-132,0,green)}{arrow(127,47,0,132,green)}
    {arrow(127,23,132)}{label(325,29,'0.6 m/s',blue)}
    {label(193,116,'0.2 m side')}{label(193,207,'Still water')}
  </>, 'Walk anticlockwise around the square', 'Along the top you walk against the flow. Its contribution is −0.6 × 0.2 = −0.12 m²/s. The vertical sides cross the flow and the bottom is still, so the top gives the whole circulation.'],
  'sound-scale': [167, () => <>
    {line('M32 92H367')}{label(200,24,'Speed in air at 293 K (m/s)')}
    {repeat(3,i=>{const x=32+335*[20/343,.8,1][i];return <>
      {line('M'+x+' 75V103',blue,3)}{label(x,64,['20','274.4','343'][i])}
    </>})}
    {label(77,131,'Mach 0.058')}{label(300,131,'Mach 0.8')}{label(383,154,'Mach 1 · sound',ink,'end')}
  </>, 'Divide speed by the local sound speed', 'Using 343 m/s as the rounded sound speed gives 20 / 343 ≈ 0.058 and 274.4 / 343 = 0.8. The reference changes with the air temperature.'],
  'gas-rise': [203, () => <>
    {label(200,25,'At rest ÷ in flight (unitless)')}
    {repeat(2,i=>{const r=[gas.temperature,gas.pressure][i];return <>
      {box(134,56+i*69,r*135,28,i?green:blue)}{label(68,76+i*69,i?'Pressure':'Temperature')}
      {label(134+r*135,47+i*69,r.toFixed(3),i?green:blue)}
    </>})}
    {line('M269 54V166',axis,2,'5 5')}{label(269,188,'1 · unchanged')}
  </>, 'Bring ideal air to rest from Mach 0.8', 'Without heat exchange or losses, the absolute temperature ratio is 1 + 0.2 × 0.8² = 1.128. Raising this to the power 3.5 gives the larger pressure ratio, about 1.524.'],
};
