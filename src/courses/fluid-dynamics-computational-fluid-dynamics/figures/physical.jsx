import React from 'react';
import { laminarSpeed, pipeFlow, stagnationRatios, blasiusSpeed, boundaryLayer, cylinderSurface } from '../labs/flow-models.js';
import { label, line, arrow, dot, box, repeat, curve, blue, green, axis, amber, violet } from './parts.jsx';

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
    {label(15,22,'Cumulative loss (Pa)',axis,'start')}
    {line(elbows?'M70 215L160 170V158L280 98V86L370 41':'M70 215L370 65',blue,3)}
    {elbows ? <>{label(126,142,'+200')}{label(245,71,'+200')}{label(327,38,'2900')}
      {line('M160 170V158M280 98V86',amber,5)}</> :
      <>{label(322,62,'2500')}{label(178,64,'Darcy 0.025',green)}{label(178,91,'Fanning 0.00625',violet)}
        {line('M95 71H261',green,4)}{line('M95 99H136.5',violet,4)}</>}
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
    {repeat(10,i=>line('M'+(159+i*10)+' 110l10 -40',amber,1.3))}
    {label(87,96,'Laminar')}{label(209,96,'Transition')}{label(320,96,'Turbulent')}
    {label(158,57,'2300')}{label(260,57,'4000')}{label(158,136,'0.23')}{label(260,136,'0.40')}{label(207,166,'Speed in a 10 mm bore (m/s)')}
  </>, 'A band where the loss estimate is withheld', 'For this water and bore, multiply speed in m/s by 10,000. From 0.23 through 0.40 m/s the lab withholds a unique friction factor. These are teaching boundaries.'],
  'parabolic-cut': [205, () => <>
    {line('M35 35H365M35 165H365',axis,5)}
    {line(curve(60,t=>[66+4000*laminarSpeed(.02,2*t-1),35+130*t]),blue,3)}
    {repeat(5,i=>arrow(66,35+i*32.5,4000*laminarSpeed(.02,i/2-1)))}
    {label(89,24,'Wall · 0 m/s')}{label(283,71,'Halfway · 0.03')}{label(304,106,'Centre · 0.04')}{label(200,193,'Axial speed (m/s)')}
  </>, 'Fastest at the centre, still at the wall', 'Multiply 0.04 m/s by one minus the squared radius fraction. Fractions 0, 0.5 and 1 give 0.04, 0.03 and 0 m/s.'],
  'tap-line': [198, () => <>
    {label(14,24,'Gauge pressure (Pa)',axis,'start')}{line('M70 37V141H365')}
    {line('M70 45L350 121',blue,3)}{dot(70,45)}{dot(350,121)}
    {label(38,50,'30')}{label(38,126,'10.8')}{label(70,163,'0')}{label(350,163,'3')}
    {label(265,61,'−6.4 Pa/m',blue)}{label(212,186,'Distance (m)')}
  </>, 'A uniform pressure gradient across the developed span', 'With illustrative gauge readings 30 and 10.8 Pa, the slope is (10.8 − 30) / 3 = −6.4 Pa/m. The speed profile stays the same as pressure falls.'],
  'darcy-line': [253,Drop,'Check which friction factor the equation uses', 'For this 10 m line with 50 mm bore, length divided by diameter is 200. With dynamic pressure 500 Pa, Darcy loss is 0.025 × 200 × 500 = 2500 Pa. The Fanning factor for the same pipe is one quarter as large.'],
  'fitting-steps': [253,()=><Drop elbows />,'Each elbow adds a local drop', 'Two example elbows each add 0.4 × 500 = 200 Pa. Together with 2500 Pa along the straight pipe that gives 2900 Pa. The separate 3 m lab has no elbows.'],
  'external-case-briefing': [190, () => <>
    {line('M95 155H382',axis,6)}{line(curve(48,t=>[95+287*t*t,155-69*t])+'V155Z',blue,2,null,blue)}
    {label(176,24,'Freestream · 0.50 m/s')}{arrow(22,47,114)}
    {repeat(6,i=>arrow(238.5,155-i*69/Math.SQRT2/3,114*blasiusSpeed(5*i/3)))}
    {label(165,149,'Slowed layer',blue)}
    {label(201,182,'Plate · 0 m/s')}
  </>, 'Choose the incoming reference outside the slowed water', 'The undisturbed flow moves at 0.50 m/s. Water touching the stationary plate has zero speed. At the upper edge of the shaded layer the speed has reached about 99% of the incoming speed. The vertical scale is enlarged.'],
  'wake-check': [226, Layer,'Enlarge the thin layer next to the plate', 'At 0.20 m in this example the layer is about 3.16 mm thick. That is 3.16 / 200 ≈ 1.58% of the length. The vertical scale is enlarged so the slowed region is visible.'],
  'layer-grow': [226, ()=><Layer two />,'Four times as far along gives twice the thickness', 'For steady laminar water at 0.50 m/s, multiply the square root of viscosity (0.000001 m²/s) times distance divided by speed by five. Thickness grows from 1.58 to 3.16 mm. The vertical scale is enlarged.'],
  'wall-layers-and-separation': [324, () => <>
    {label(200,22,'Downstream velocity (m/s)')}{arrow(321,16,55,0,axis)}
    {repeat(3,i=>{
      // t is distance above the wall in mm. The first derivative fixes wall shear.
      const offset = t => 1500 * [.050*t, .040*t*t, -.010*t + .014*t**4][i];
      return <g transform={'translate('+(132*i)+' 0)'}>
        {label(67,51,['Attached','Separating','Reversed'][i])}
        {line('M15 197H123',axis,4)}{line('M41 86V197',axis,1.6,'5 4')}
        {line('M41 82H116M41 79V85M116 79V85',axis,1.2)}
        {label(41,73,'0')}{label(112,73,'0.05')}
        {line(curve(48,t=>[41+offset(t),197-108*t]),blue,3)}
        {dot(41+offset(.5),143,i===2?amber:green,4)}
        {arrow(i===2?100:34,300,i===2?-66:66,0,i===2?amber:green)}
        {label(67,222,['+50 s⁻¹','0 s⁻¹','−10 s⁻¹'][i])}
        {label(67,246,['0.05 Pa','0 Pa','−0.01 Pa'][i])}
      </g>;
    })}
    {label(200,278,'Flow direction at each dot · 0.5 mm')}
  </>, 'Read the velocity just above the wall', 'Each curve starts at the wall and ends 1 mm above it. The dashed line marks zero velocity. In the last profile the dot lies to its left, so the water there moves upstream. The numbers below each wall give the velocity gradient there and the shear stress it produces in water of viscosity 0.001 Pa·s. These are example profiles as pressure rises downstream.'],
  'pressure-ring': [184, () => <>
    <circle cx="293" cy="92" r="74" fill="none" stroke={axis} strokeWidth="4" />
    {arrow(293,92,74,0,green)}{dot(293,92,green)}{label(315,76,'0.05 m')}
    {arrow(25,92,144)}{label(111,39,'Undisturbed water')}{label(105,70,'0.50 m/s')}{label(105,126,'Scale · 125 Pa')}
  </>, 'Measure pressure relative to the incoming water', 'At density 1000 kg/m³ the dynamic pressure is ½ × 1000 × 0.50² = 125 Pa. Divide a surface pressure difference by this scale to obtain the pressure coefficient.'],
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
    {label(77,131,'Mach 0.058')}{label(261,131,'Mach 0.8')}{label(354,154,'Sound')}
  </>, 'Divide speed by the local sound speed', 'Using 343 m/s as the rounded sound speed gives 20 / 343 ≈ 0.058 and 274.4 / 343 = 0.8. The reference changes with the air temperature.'],
  'gas-rise': [203, () => <>
    {label(200,25,'At rest ÷ in flight (unitless)')}
    {repeat(2,i=>{const r=[gas.temperature,gas.pressure][i];return <>
      {box(134,56+i*69,r*135,28,i?green:blue)}{label(68,76+i*69,i?'Pressure':'Temperature')}
      {label(134+r*135,47+i*69,r.toFixed(3),i?green:blue)}
    </>})}
    {line('M269 42V166',axis,2,'5 5')}{label(269,188,'1 · unchanged')}
  </>, 'Bring ideal air to rest from Mach 0.8', 'Without heat exchange or losses, the absolute temperature ratio is 1 + 0.2 × 0.8² = 1.128. Raising this to the power 3.5 gives the larger pressure ratio, about 1.524.'],
};
