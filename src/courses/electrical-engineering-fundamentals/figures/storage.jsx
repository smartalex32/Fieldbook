import React from 'react';
import { firstOrderStep, seriesRlcParameters, seriesRlcStep } from '../labs/models.js';
import { Capacitor, Inductor, Switch, Source, Resistor, Scope, label, line, arrow, dot, repeat, curve, blue, green, amber, axis } from './parts.jsx';

function Field({ energy = false }) {
  return <>
    {line('M15 97H137M263 97H385',axis,3)}
    {line('M137 47V153M263 47V153',axis,6)}
    {repeat(4,i=><>
      {label(114,61+28*i,'+',blue)}{label(285,61+28*i,'−',green)}
      {energy && arrow(152,60+27*i,96)}
    </>)}
    {label(113,28,'+500 µC',blue)}{label(287,28,'−500 µC',green)}
    {label(200,184,'100 µF across 5 V')}
    {energy&&label(200,216,'Energy in field · 1250 µJ',blue)}
  </>;
}

function Exponential({ rise = false }) {
  const value = t => firstOrderStep(t,1,rise?0:5,rise?5:0);
  return <Scope yName="Voltage (V)" xName={rise?'Time (s)':'Time constants elapsed'} xMax={4} yMax={5} xs={[0,1,2,3,4]}>
    {(x,y)=><>
      {line(curve(120,t=>[x(4*t),y(value(4*t))]),blue,3)}
      {repeat(rise?1:2,i=>{
        const u=x(i+1), v=y(value(i+1));
        return <>{line('M'+u+' 182V'+v,green,2,'4 4')}{dot(u,v,green)}
          {label(u+(rise?48:31),v+(rise?27:-13),value(i+1).toFixed(i+2)+' V',green)}
        </>;
      })}
      {rise && <>
        {line('M67 42H369',axis,1.5,'5 4')}{arrow(x(1),42,0,y(value(1))-42,amber,true)}
        {label(225,24,'Gap · 1.84 V',amber)}
      </>}
    </>}
  </Scope>;
}

function SeriesLoop({ ring = false }) {
  return <>
    <Source from={[40,182]} to={[40,65]} />
    <Switch from={[40,65]} to={[129,65]} closed />
    <Resistor from={[129,65]} to={[225,65]} />
    {line('M40 182H343')}
    {ring ? <Inductor from={[225,65]} to={[343,65]} color={green} /> : line('M225 65H343')}
    <Capacitor from={[343,65]} to={[343,182]} color={blue} plate={48}/>
    {label(87,41,'Closed')}{label(176,40,ring?'R':'10 kΩ')}
    {ring && label(282,35,'10 mH',green)}
    {label(86,129,'5 V')}{label(257,136,'100 µF',blue)}
    {label(366,103,'+')}{label(366,154,'−')}
    {ring ? arrow(280,78,32,34,amber,true) :
      <>{arrow(133,90,100)}{label(159,154,'0.50 mA at first',blue)}</>}
    {label(197,209,ring?'Energy moves between fields':'Final current · 0 mA')}
  </>;
}

export default {
  'plate-charge': [198,Field,'Separation without a net gain of charge', 'Capacitance measures stored charge per volt. A 100 microfarad (µF) capacitor at 5 V separates 100 × 5 = 500 microcoulombs (µC). The two charges sum to zero.'],
  'fade-shape': [247, Exponential,'One discharge interval always removes the same fraction', 'Start at 5 V. Each time constant leaves about 36.8% of what was there. The voltage falls to 1.84 V and then 0.677 V. The second drop is smaller because it starts from less.'],
  'plate-energy': [232,()=><Field energy />,'The electric field stores the energy', 'The arrows point across the insulating gap from positive to negative. Half the capacitance times voltage squared gives ½ × 100 × 5² = 1250 microjoules (µJ), or 1.25 mJ.'],
  'charge-ramp': [247, ()=><Scope yName="Positive plate charge (µC)" xMax={2} yMin={8} yMax={16} xs={[0,1,2]} ys={[8,10,13,16]}>
    {(x,y)=><>
      {line('M67 147H369V42',green,2,'6 4')}
      {line('M67 147L369 42',blue,3)}
      {dot(x(0),y(10))}{dot(x(2),y(16))}
      {label(158,73,'Slope · 3 mA',blue)}
      {label(219,171,'2 ms',green)}{label(333,113,'6 µC',green)}
    </>}
  </Scope>, 'The slope of charge against time gives current', 'Charge rises from 10 to 16 µC in 2 ms. Dividing the rise by the time gives 3 µC per millisecond, or 3 mA into the positive plate.'],
  'coil-field': [242, () => <>
    {label(200,22,'Magnetic field',green)}
    {repeat(2,i=><g transform={i?'translate(0 234) scale(1 -1)':undefined}>
      {line('M69 109H331C398 109 386 42 292 42H108C14 42 2 109 69 109Z',green,2)}
      {arrow(177,109,47,0,green)}{arrow(224,42,-47,0,green)}
    </g>)}
    {repeat(6,i=><g transform={'translate('+(98+i*41)+' 0)'}>
      {line('M0 72C-19 72 -19 162 0 162',blue,2,'4 4')}
      {line('M0 72C19 72 19 162 0 162',blue,3)}
      {arrow(14,102,0,30,blue)}
    </g>)}
    {arrow(52,208,0,26,blue)}{label(215,227,'Current down the near side',blue)}
  </>, 'The magnetic field loops back outside the coil', 'The six turns carry current down the near side and up the hidden side. The field points right through the turns and returns to the left outside them. Increasing the current strengthens the field in this ideal coil.'],
  'capacitors-inductors': [270, () => <>
    {repeat(2,i=><g transform={'translate('+(i*196)+' 0)'}>
      {label(102,23,i?'Just after':'Just before')}
      <Switch from={[46,66]} to={[160,66]} closed={!!i} />
      <Capacitor from={[42,106]} to={[162,106]} plate={36} color={blue}/>
      {label(68,111,'+')}{label(135,111,'−')}
      {label(102,147,'100 µF · 5 V',blue)}
      {arrow(63,177,80,0,green)}
      <Inductor from={[35,211]} to={[169,211]} radius={10} color={green}/>
      {label(102,248,'10 mH · 0.20 A',green)}
    </g>)}
  </>, 'What carries over when the switch moves?', 'These are component readings at the instant of switching. With finite current the capacitor stays at 5 V and stores 1.25 mJ. With finite voltage the coil current stays at 0.20 A and its energy is 0.20 mJ.'],
  'initial-slope': [247, ()=><Scope yName="Initial voltage change (V)" xMax={0.2} yMax={0.4} xs={[0,0.1,0.2]} ys={[0,0.2,0.4]}>
    {(x,y)=><>
      {line('M67 182L369 42',blue,3)}
      {line('M67 182H218V112',green,2,'5 4')}
      {dot(x(.1),y(.2))}
      {label(153,69,'2 V/ms',blue)}{label(278,148,'0.20 V',green)}
      {label(142,171,'0.10 ms',green)}
    </>}
  </Scope>, 'Starting current sets the first slope', 'This straight line is the tangent at the switch, extended to show its slope. At 0.20 A into 100 µF it rises 0.20 V per 0.10 ms. The actual voltage bends as the current changes.'],
  'switch-state': [224,SeriesLoop,'Close a switch on an uncharged capacitor', 'The capacitor starts at zero volts, leaving all 5 V across 10 kΩ. The current starts at 0.50 mA. When the capacitor reaches 5 V no voltage remains across the resistor.'],
  'rise-state': [247, ()=><Exponential rise />,'Mark the distance still to go', 'For 10 kΩ and 100 µF the time constant is 1 s. After 1 s the capacitor has gained 5 × (1 − 1/e) ≈ 3.16 V. The remaining 1.84 V is the same as in the discharge example.'],
  'ring-path': [225, ()=><SeriesLoop ring />,'One loop stores energy in two places', 'The coil stores magnetic energy and the capacitor stores electric energy. The two-headed arrow indicates exchange, while resistance R dissipates energy. For 0.010 H and 0.0001 F the natural angular frequency is one divided by the square root of their product, or 1000 rad/s.'],
  'ring-peaks': [247, ()=><Scope yName="Capacitor voltage (V)" xMax={12} yMax={6} xs={[0,3,6,9,12]} ys={[0,5]}>
    {(x,y)=><>
      {line('M67 '+y(5)+'H369',axis,1.6,'4 4')}
      {repeat(3,i=>{
        const r=[10,20,40][i], parameters=seriesRlcParameters(r,.01,.0001);
        return <>
          {line(curve(180,t=>[x(12*t),y(5*seriesRlcStep(.012*t,parameters))]),[blue,green,amber][i],2.8,[null,'7 4','2 5'][i])}
          {line('M258 '+(104+i*27)+'h43',[blue,green,amber][i],2.8,[null,'7 4','2 5'][i])}
          {label(334,110+i*27,r+' Ω',[blue,green,amber][i])}
        </>;
      })}
    </>}
  </Scope>, 'Only the 10 Ω trace overshoots', 'From rest, apply a 5 V step. Critical resistance is twice the square root of 0.010 / 0.0001, or 20 Ω. At 10 Ω the first peak is about 5.82 V. At 40 Ω the approach to 5 V is slower than at 20 Ω.'],
};
