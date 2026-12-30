import React from 'react';
import { Scope, Capacitor, Source, Resistor, Inductor, Joint, Switch, Diode, label, line, arrow, dot, box, repeat, curve, blue, axis, amber, green, ink } from './parts.jsx';
import { Samples } from './experiments.jsx';


const stepMv = 3300 / 4096;
const sine = t => 2 - Math.cos(2*Math.PI*t);

function Sensor() {
  return <Scope yName="Voltage (V)" xMax={500} yMax={3.3} xs={[0,250,500]} ys={[0,1,2,3]}>
    {(x,y)=><>
      {line(curve(120,t=>[x(500*t),y(sine(t))]),blue,3)}
      {label(250,23,'Output · 1 to 3 V',blue)}
      {line(curve(120,t=>[x(500*t),y(sine(t)/10)]),green,3,'6 4')}
      {label(217,147,'Sensor · 0.10 to 0.30 V',green)}
    </>}
  </Scope>;
}

function Held({ dac = false }) {
  const value = t => dac ? Math.round(sine(t))*stepMv : sine(t);
  return <Scope yName={dac?'Output (mV)':'Voltage (V)'} xMax={100} yMax={dac?3:3.3} xs={[0,12.5,50,75,100]} ys={dac?[0,1,2,3]:[0,1,2,3]}>
    {(x,y)=><>
      {line('M67 '+y(value(0))+Array.from({length:8},(_,i)=>'H'+x((i+1)*12.5)+'V'+y(value((i+1)/8))).join(''),blue,2.6)}
      {line(curve(100,t=>[x(100*t),y(sine(t)*(dac?stepMv:1))]),green,2.7,'5 4')}
      {repeat(9,i=>dot(x(i*12.5),y(value(i/8)),blue))}
      {label(209,23,'Held',blue)}{label(313,23,dac?'Smoothed':'Continuous',green)}
    </>}
  </Scope>;
}

function Buck({ on }) {
  return <>
    <Source from={[28,182]} to={[28,69]} />
    <Switch from={[28,69]} to={[92,69]} closed={on} color={on?green:axis} body={25}/>
    <Joint x={92} y={69} /><Joint x={92} y={182}/>
    <Diode x={92} top={69} bottom={182} reverse color={on?axis:green} />
    <Inductor from={[92,69]} to={[143,69]} color={green} turns={3}/>
    <Capacitor from={[143,69]} to={[143,182]} plate={24} color={blue}/>
    <Joint x={143} y={69}/><Joint x={143} y={182}/>
    {line('M143 69H181',green)}
    <Resistor from={[181,69]} to={[181,182]} color={green}/>
    {line('M28 182H92',on?green:axis)}{line('M92 182H181',green)}
    {arrow(105,95,28,0,green)}{arrow(134,164,-29,0,green)}
    {on?arrow(53,152,0,-50,green):arrow(69,151,0,-49,green)}
    {label(96,28,on?'Closed · 66%':'Open · 34%')}
    {label(95,211,on?'Source supplies':'Diode conducts',green)}
  </>;
}

const delivered = 3.3 / 5;

export default {
  'signal-span': [247, Sensor,'Fit the sensor range inside a 0 to 3.3 V converter span', 'For a 2 Hz example, the sensor changes by 0.30 − 0.10 = 0.20 V. A gain of ten gives 1 to 3 V, a span of 2 V. Both curves use the same voltage scale.'],
  'sample-hold': [247,Held,'Keep one value until the next sample', 'At 80 samples per second the dots are 1 / 80 s = 12.5 ms apart. The solid steps hold each reading. Changes between dots on this illustrative 10 Hz signal are absent from the stored values.'],
  'op-amps-filters': [258, () => <>
    {line('M121 29L121 143L239 86Z',axis,2.5,null,blue)}
    {line('M22 59H121M239 86H377M121 114H81V187M300 86V187H260')}
    {label(139,65,'+')}{label(139,120,'−')}
    <Resistor from={[81,187]} to={[260,187]}/>
    <Resistor from={[81,187]} to={[81,243]} body={30}/>
    <Joint x={300} y={86}/><Joint x={81} y={187}/>
    {label(65,43,'0.30 V')}{label(329,67,'3 V out',blue)}
    {label(174,165,'90 kΩ')}{label(135,224,'10 kΩ')}
    {line('M63 243H99',axis,3)}{label(38,247,'0 V')}
    {arrow(275,208,-64,0,green)}{label(268,237,'0.30 V back',green)}
  </>, 'Trace the return to the minus input', 'The feedback divider takes 10 / (90 + 10) of 3 V, giving 0.30 V at the minus input. In the linear range the gain is 1 + 90 / 10 = 10.'],
  'swing-margin': [306, ()=><>
    <Scope yName="Output (V)" xMax={500} yMax={4} xs={[0,250,500]} ys={[0,1,2,3.2,4]}>
      {(x,y)=><>
        {line('M67 '+y(3.2)+'H369',amber,1.8,'4 5')}
        {line(curve(160,t=>[x(500*t),y(sine(t))]),blue,3)}
        {line(curve(160,t=>[x(500*t),y(1.2*sine(t))]),green,2,'4 4')}
        {line(curve(160,t=>[x(500*t),y(Math.min(3.2,1.2*sine(t)))]),green,3)}
        {label(216,35,'3.6 V ideal',green)}
        {label(220,110,'3 V',blue)}
        {label(327,59,'3.2 V',amber)}
      </>}
    </Scope>
    {line('M56 263h44',blue,3)}{label(157,269,'Gain 10',blue)}
    {line('M224 263h44',green,3)}{label(323,269,'Gain 12',green)}
    {label(200,296,'Dashed peak without clipping',green)}
  </>, 'Where the peak flattens', 'At 250 ms, gain 10 gives 3 V and leaves 0.2 V of margin. Gain 12 would give 3.6 V. The 3.2 V swing limit cuts off the top of that wave. The 3.3 V converter span is a separate limit.'],
  'logic-switches': [286, () => <>
    {repeat(2,i=><g transform={'translate('+(i*194)+' 0)'}>
      {label(102,23,i?'High input':'Low input')}
      {line('M42 58H113M42 237H165M74 138H165V156')}
      <Switch from={[74,58]} to={[74,138]} closed={!i} color={i?axis:blue} />
      <Switch from={[74,138]} to={[74,237]} closed={!!i} color={i?green:axis} />
      <Capacitor from={[165,156]} to={[165,237]} color={green}/>
      <Joint x={74} y={138} />
      {label(76,49,'3.3 V')}{label(25,243,'0 V')}
      {label(141,126,i?'Falls':'Rises')}
      {label(100,272,i?'Discharging':'Charging',i?green:blue)}
      {i?arrow(144,155,-51,0,green):arrow(96,155,49)}
      {arrow(52,i?160:74,0,51,i?green:blue)}
    </g>)}
  </>, 'An inverter uses one path at a time', 'A low input closes the upper switch. Current from the supply charges the output capacitance. A high input closes the lower switch instead. The capacitor discharges towards 0 V.'],
  'logic-bands': [205, () => <>
    {label(198,23,'Receiver input (V)')}
    {box(25,73,84,53,blue)}{box(109,73,126,53,axis)}{box(235,73,136.5,53,green)}
    {label(67,105,'Low')}{label(172,105,'Unspecified')}{label(302,105,'High')}
    {repeat(4,i=>{const v=[0,.8,2,3.3][i];return label(25+105*v,61,v)})}
    {dot(67,126,blue)}{dot(319,126,green)}{label(67,157,'0.4 V')}{label(319,157,'2.8 V')}
    {label(193,191,'Guaranteed driver limits')}
  </>, 'Compare each guaranteed output with the input threshold', 'For these synthetic limits, the low-side margin is 0.8 − 0.4 = 0.4 V. The high-side margin is 2.8 − 2.0 = 0.8 V. The low side has less room for noise.'],
  'digital-logic': [248, () => <>
    {box(211,18,80,163,green)}
    {repeat(3,i=><g transform={'translate(0 '+(i*56)+')'}>
      {label(43,46,['Armed','Ready','AND'][i])}
      {line('M91 61H'+[131,211,211][i]+'V26H'+[291,331,291][i]+'V61H371',i===2?green:blue,3)}
    </g>)}
    {line('M91 195H371')}{repeat(8,i=>label(91+i*40,216,i))}
    {label(227,240,'Time (ms)')}
  </>, 'Only the overlap triggers the AND output', 'A raised line means one and a lowered line means zero. Armed is high from 1 to 5 ms and ready from 3 to 6 ms. Both hold from 3 to 5 ms, a 2 ms interval before any gate delay.'],
  'code-step': [247, ()=><Scope yName="Code number" xName="Input (mV)" xMax={4*stepMv} yMax={4} xs={[0,.806,1.61,2.42,3.22]} ys={[0,1,2,3]}>
    {(x,y)=><>
      {line('M67 182H'+x(stepMv)+'V147H'+x(2*stepMv)+'V112H'+x(3*stepMv)+'V77H369',blue,3)}
      {dot(x(1),147,green)}{dot(x(1.4),147,green)}{dot(x(1.5*stepMv),147,amber,4)}
      {line('M'+x(1.5*stepMv)+' 142V72H151',amber,1.5)}
      {label(140,60,'Middle · 1.21',amber)}
      {line('M'+x(1.4)+' 140V93h12',green,1.5)}{label(x(1.4)+4,85,'1.40',green,'start')}
      {arrow(x(1.5*stepMv),118,x(1.4-1.5*stepMv)-x(0),0,blue,true)}
      {label(283,157,'Gap · 0.19 mV',blue)}
    </>}
  </Scope>, 'Magnify the first four of 4096 codes', 'A 12-bit converter over 3.3 V has steps of 3300 / 4096 ≈ 0.806 mV. In this example each bin starts at its lower boundary. Inputs of 1.0 and 1.4 mV both give code 1. Using its midpoint of 1.21 mV for the 1.4 mV input gives an error of about 0.19 mV.'],
  'folded-tone': [247,Samples,'Two different tones pass through every dot', 'At 80 Hz the samples come every 12.5 ms. A 50 Hz cosine and a 30 Hz cosine agree at those instants because 80 − 50 = 30. Filter out unwanted tones before sampling.'],
  'adc-dac': [247, ()=><Held dac />,'Hold a level and smooth the steps', 'In a 12-bit, 3.3 V digital-to-analogue converter the difference from code 1 to 3 is two steps, about 1.61 mV. The dashed curve illustrates smoothing. Its exact shape depends on the reconstruction filter.'],
  'reservoir-ripple': [342, () => <>
    {label(16,23,'Rectified voltage (V)',ink,'start')}
    {line('M66 39V134H369')}
    {label(45,50,'5')}{label(45,140,'0')}
    {line(curve(200,t=>[66+300*t,134-89*Math.abs(Math.cos(2*Math.PI*t))]),blue,3)}
    {line('M66 45L216 49V45L366 49V45',green,3)}
    {label(68,156,'0')}{label(216,156,'10')}{label(366,156,'20')}
    {label(214,184,'Capacitor voltage · enlarged (V)',green)}
    {line('M66 199V281H369')}
    {label(34,211,'5.00')}{label(34,273,'4.79')}
    {line('M66 205L216 268V205L366 268V205',green,3)}
    {line('M66 205H366',axis,1.5,'4 4')}
    {arrow(196,205,0,54,amber,true)}
    {label(126,267,'0.21 V',amber)}
    {label(68,302,'0')}{label(216,302,'10')}{label(366,302,'20')}
    {label(216,330,'Time (ms)')}
  </>, 'The capacitor supplies the load between peaks', 'For a 5 V peak, the enlarged scale starts above zero. A 10 mA load on 470 µF loses about 0.21 V over 10 ms, leaving about 4.79 V. This first estimate uses the entire peak interval for discharge and ignores the short recharge time.'],
  'regulator-loss': [175, () => <>
    {label(200,27,'Input · 5 V × 80 mA = 400 mW')}
    {box(20,56,360*delivered,60,green)}{box(20+360*delivered,56,360*(1-delivered),60,amber)}
    {label(138,93,'264 mW')}{label(320,93,'136 mW')}
    {label(138,148,'Delivered to load',green)}{label(320,148,'Heat',amber)}
  </>, 'Account for the input power', 'Ignoring the regulator’s own supply current, 3.3 V × 80 mA = 264 mW reaches the load. The remaining 1.7 V × 80 mA = 136 mW becomes heat.'],
  'power-conversion': [228, () => <>
    {repeat(2,i=><g transform={'translate('+200*i+' 0)'}><Buck on={!i} /></g>)}
  </>, 'Follow the coil current through both switch positions', 'With a 5 V source the ideal switch closes for 3.3 / 5 = 66% of each cycle. When it opens, the catch diode carries current upwards so the coil current still goes right. The capacitor across the load smooths the voltage. This example assumes continuous coil current.'],
  'probe-load': [201, () => <>
    <Source from={[46,164]} to={[46,59]} /><Resistor from={[46,59]} to={[307,59]} />
    <Resistor from={[307,59]} to={[307,164]} color={green}/>
    {line('M46 164H307M307 59H372')}{dot(307,59,green)}
    {label(160,34,'10 kΩ')}{label(320,34,'0.297 V',green)}
    {label(110,118,'0.30 V')}{label(237,105,'Probe',green)}{label(237,133,'1 MΩ',green)}
    {label(203,190,'0 V reference')}
  </>, 'The probe completes a divider', 'The probe’s 1 MΩ is 1000 kΩ. Of the 0.30 V source it sees 0.30 × 1000 / 1010 ≈ 0.297 V. The lab uses a different source, the equal-leg divider with 5 kΩ output resistance.'],
  'measurement-emc-safety': [208, () => <>
    {line('M34 44H182V154H34M182 99H197M317 99H371')}
    <Resistor from={[197,99]} to={[317,99]} />
    <Joint x={182} y={99}/>{dot(371,99,green)}
    {label(100,28,'Sensor return')}{label(104,182,'Pulsed return')}
    {arrow(61,135,94,0,blue)}{label(106,117,'20 mA',blue)}
    {label(256,74,'0.10 Ω')}{label(352,132,'0 V',green)}{label(227,132,'+2 mV')}
    {arrow(198,49,118)}
  </>, 'The two returns share one resistance', 'Trace the pulse from left to right through the common 0.10 Ω section. With negligible sensor current, 0.020 A × 0.10 Ω = 0.002 V. The junction rises by 2 mV relative to the remote reference. This is a virtual signal-return example.'],
};
