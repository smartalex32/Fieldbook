import React from 'react';
import { label, line, box, arrow, dot, repeat, Diode, blue, axis, amber, green } from './parts.jsx';
import { Windings, Clip } from './experiments.jsx';

function Channel({ active }) {
  return <>
    {box(10,104,174,57,axis)}
    {box(10,104,33,39,green)}{box(151,104,33,39,green)}
    {line('M43 91H151',axis,6)}{line('M97 61V91')}
    {label(96,46,active?'Gate on':'Gate off')}
    {line('M26 104V78H10M167 104V78H184',green)}
    {active && <>{box(43,104,108,24,blue)}
      {repeat(4,i=>dot(58+26*i,116,blue,5))}</>}
    {label(98,188,active?'Conducting path':'Gap')}
  </>;
}

export default {
  transformers: [236,Windings,'Count the turns linked by the same changing flux', 'The two dots identify corresponding winding ends. With six turns on the primary and two on the secondary, the output is 12 × 2 / 6 = 4 V. These are root mean square values for an ideal transformer.'],
  'turns-current': [236, ()=><Windings currents />,'The smaller voltage goes with the larger current', 'The arrows mark positive current directions. A 4 Ω load at 4 V draws 1 A and receives 4 W. The ideal primary supplies the same power at 12 V, so it draws 4 / 12 = ⅓ A.'],
  'hole-step': [209, () => <>
    {repeat(2,i=><>
      {label(46,65+87*i,i?'After':'Before')}
      {repeat(3,j=><g transform={'translate('+(125+104*j)+' '+(60+i*87)+')'}>
        <circle r="22" stroke={axis} fill="none" strokeWidth="2" />
        {j===2-i ? label(0,6,'+',amber) : <>{dot(0,0,blue,14)}{label(0,6,'−')}</>}
      </g>)}
    </>)}
    {arrow(229,27,104)}{label(149,31,'Electron',blue)}
    {arrow(333,185,-104,0,amber)}{label(158,191,'Vacancy',amber)}
  </>, 'One electron hop shifts the hole the other way', 'Read the top row first. Two electrons occupy three possible sites. The middle electron moves right to fill the vacancy. The new vacancy is one site to the left. The plus sign marks the missing electron.'],
  'gate-section': [204, () => <>
    {repeat(2,i=><g transform={'translate('+(i*200)+' 0)'}><Channel active={i===1}/></g>)}
  </>, 'An insulated gate changes the channel underneath', 'The gap between the gate and the material represents insulation. The gate field attracts mobile carriers to connect the two ends. Zero and four dots are symbolic counts. They illustrate the change in the conducting path.'],
  'diode-clip': [215,Clip,'Follow the excess voltage across the resistor', 'The 3.3 V input puts the anode above the cathode. With a fixed forward drop of 0.7 V the resistor takes 2.6 V. Its current, 2.6 V / 1 kΩ = 2.6 mA, also passes through the diode.'],
  'diodes-transistors': [249, () => <>
    {label(83,25,'Diode')}{label(280,25,'Insulated gate')}
    <Diode x={67} top={50} bottom={181} color={blue}/>
    {arrow(105,79,0,76)}{label(40,62,'+')}{label(40,186,'−')}
    {line('M293 47V80H255V151H293V180',green,3)}
    {line('M178 115H238M238 84V148',blue,3)}
    {arrow(325,78,0,70,green)}
    {label(345,58,'Drain +',green)}{label(345,179,'Source −',green)}
    {label(198,92,'Gate',blue)}{label(282,232,'+40 µA in path',green)}
    {label(282,208,'+20 mV at gate',blue)}{label(84,208,'Forward current',blue)}
  </>, 'A diode uses its two terminals. A transistor has a control terminal.', 'Forward current in the diode goes from anode to cathode, towards the bar. In this n-channel transistor the drain is positive relative to the source. Conventional current flows down to the source. Raising the gate voltage relative to the source by 20 mV increases the drain current by 40 µA at this operating point. Their ratio is 2 millisiemens (mS).'],
  'bias-slope': [245, () => <>
    {label(15,23,'Output change (mV)',axis,'start')}
    {line('M46 117H373M201 40V190',axis)}
    {line('M52 37C152 37 250 197 350 197',blue,3)}
    {line('M103 38L299 196',green,2,'6 4')}
    {dot(201,117)}{dot(272,174,green)}
    {line('M201 174H272V117',green,1.6,'3 4')}
    {label(152,139,'Bias')}{label(300,56,'Tangent',green)}{line('M255 51h-39',green,2,'6 4')}{label(201,108,'0')}{label(274,106,'+10')}{label(173,180,'−40',green)}
    {label(204,228,'Gate change (mV)')}
  </>, 'Use the tangent for small changes near bias', 'The dashed tangent represents a gain of −2 mS × 2 kΩ = −4. A +10 mV gate change predicts about −40 mV at the output. The solid curve is illustrative. The local slope alone cannot predict the response to large signals.'],
};
