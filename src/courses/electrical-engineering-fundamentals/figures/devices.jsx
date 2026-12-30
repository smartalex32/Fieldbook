import React from 'react';
import { label, line, box, arrow, dot, repeat, Diode, blue, axis, amber, green, Scope, curve, ink } from './parts.jsx';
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
  transformers: [271, () => <>
    <path d="M112 51H288V204H112Z" stroke={axis} strokeWidth="32" strokeOpacity=".35" fill="none" />
    {line('M112 51H288V204H112Z',green,3,'6 4')}
    {arrow(174,51,52,0,green)}{arrow(226,204,-52,0,green)}
    {label(200,23,'Flux at one instant',green)}
    {repeat(2,i=>{
      const x=i?288:112,n=i?2:6,dir=i?1:-1;
      const top=127-8*n;
      return <>
        {line('M'+(x+dir*70)+' '+top+'H'+(x-dir*28)+' M'+(x+dir*70)+' '+(top+n*16)+'H'+(x+dir*28),blue,2)}
        {repeat(n,j=><g transform={'translate('+x+' '+(top+16*j)+') scale('+dir+' 1)'}>
          {line('M-28 0L28 10Q36 13 28 16',blue,3)}
          {j<n-1&&line('M28 16H-28',blue,1.6,'4 4')}
        </g>)}
        {label(x+dir*64,133,i?'4 V':'12 V',blue)}
        {label(x,247,i?'2 turns':'6 turns',blue)}
      </>;
    })}
    {label(200,112,'Shared')}{label(200,136,'core')}
  </>, 'Changing flux links both windings', 'The loop runs inside the core and reverses as the supply alternates. At 12 V RMS across six turns each turn links the same changing flux and develops 2 V RMS. The two secondary turns give 4 V RMS.'],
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
  'diode-line': [247, ()=><Scope xName="Diode voltage (V)" yName="Current (mA)" xMax={3.3} yMax={4} xs={[0,.7,2,3.3]} ys={[0,2.6,3.3]}>
    {(x,y)=><>
      {line('M67 '+y(3.3)+'L369 182',blue,3)}
      {line('M'+x(.7)+' 42V182',amber,2,'4 4')}
      {line(curve(120,t=>[x(.74*t),y(2.6*(.74*t/.7)**7)]),green,3)}
      {dot(x(.7),y(2.6),blue,6)}
      {label(249,53,'0.7 V model',amber)}
      {line('M191 49H137',amber,1.5)}
      {label(235,84,'0.7 V · 2.6 mA',blue)}
      {label(238,165,'Load line',blue)}
      {label(277,23,'Illustrative diode',green)}
      {line('M196 20H147L135 50',green,1.5)}
    </>}
  </Scope>, 'Only one point satisfies both parts of the circuit', 'The resistor permits 3.3 mA at zero diode voltage and zero current at 3.3 V. The illustrative diode curve meets that load line at 0.7 V and 2.6 mA. The dashed vertical line uses a fixed 0.7 V drop for conduction.'],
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
    {label(15,23,'Output change (mV)',ink,'start')}
    {line('M46 117H373M201 40V190',axis)}
    {line('M52 37C152 37 250 197 350 197',blue,3)}
    {line('M103 38L299 196',green,2,'6 4')}
    {dot(201,117)}{dot(272,174,green)}
    {line('M201 174H272V117',green,1.6,'3 4')}
    {label(152,139,'Bias')}{label(300,56,'Tangent',green)}{line('M255 51h-39',green,2,'6 4')}{label(220,108,'0')}{label(274,106,'+10')}{label(173,180,'−40',green)}
    {label(204,228,'Gate change (mV)')}
  </>, 'Use the tangent for small changes near bias', 'The dashed tangent represents a gain of −2 mS × 2 kΩ = −4. A +10 mV gate change predicts about −40 mV at the output. The solid curve is illustrative. The local slope alone cannot predict the response to large signals.'],
};
