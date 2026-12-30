import React from 'react';
import { rcLowPass, halfPowerEdges, seriesRlcFilter, sinusoidalPower } from '../labs/models.js';
import { label, line, arrow, dot, curve, repeat, Scope, Resistor, green, blue, amber, violet, axis } from './parts.jsx';

const turn = 2 * Math.PI;
const band = halfPowerEdges(5,.01,.0001);
const power = sinusoidalPower(5,.4,60);

function Phase({ three = false }) {
  return <Scope xMax={20} yName="Fraction of peak" yMin={-1} yMax={1} xs={[0,5,10,15,20]} ys={[-1,0,1]}>
    {(x,y)=>repeat(three?3:2,i=>{
      const colour=[blue,green,violet][i], lag=i/(three?3:4);
      return <>
        {line(curve(120,t=>[x(20*t),y(Math.cos(turn*(t-lag)))]),colour,2.7,[null,'7 4','2 5'][i])}
        {dot(x(20*lag),y(1),colour)}
        {label(three?196+i*77:217+100*i,23,three?[0,120,240][i]+'°':i?'Current':'Voltage',colour)}
      </>;
    })}
  </Scope>;
}

function Heating({ returns = false }) {
  // With a quarter-cycle lag, peaks of √2 times the quoted samples give ±2 W.
  const watts = t => returns ? 2*Math.sin(2*turn*t) : 2*Math.cos(turn*t)**2;
  return <Scope yName={returns?'Power (W)':null} xMax={20} yMin={returns?-2:0} yMax={2} xs={[0,5,10,15,20]}>
    {(x,y)=><>
      {returns && repeat(2,i=>line(curve(48,t=>[x(5+10*i+5*t),y(watts(.25+.5*i+.25*t))])+'Z',amber,2,null,amber))}
      {line(curve(160,t=>[x(20*t),y(watts(t))]),blue,3)}
      {returns ? <>
        {dot(x(17.5),y(-2),amber,6)}{label(281,25,'+5 V × −0.4 A',amber)}
      </> : <>
        {dot(x(0),y(2))}{dot(x(10),y(2))}
        {label(x(0),23,'+5 V × +0.4 A',blue)}{label(x(10),23,'−5 V × −0.4 A',blue)}
        {label(349,23,'Power (W)')}
        {line('M67 28V42M218 28V42',blue,1.8)}
      </>}
    </>}
  </Scope>;
}

export default {
  'repeat-ticks': [247, ()=><Scope yName="Voltage (V)" xMax={20} yMin={-1} yMax={1} xs={[0,5,10,15,20]} ys={[-1,0,1]}>
    {(x,y)=><>
      {line(curve(100,t=>[x(t*20),y(Math.sin(turn*t))]),blue,3)}
      {repeat(3,i=><>{dot(x(10*i),y(0),i===1?amber:green)}
        {arrow(x(10*i),i===1?82:141,0,i===1?57:-57,i===1?amber:green)}</>)}
      {label(117,166,'Rising',green)}{label(255,74,'Falling',amber)}{label(334,74,'Rising',green)}
    </>}
  </Scope>, 'Find two zero crossings in the same direction', 'A rising zero returns after 20 milliseconds (ms), so the frequency is 1 / 0.020 = 50 hertz (Hz), or cycles per second. At 10 ms the voltage is zero but falling.'],
  'trace-features': [291, () => <>
    {line('M42 52V233H377M42 156H377')}
    {label(27,161,'0')}{label(52,24,'Voltage')}
    {repeat(2,i=>{
      const colour=i?green:blue;
      return <>
        {line(curve(200,t=>[42+248*t,156-63*Math.sin(turn*248*t/168-i*Math.PI/2)]),colour,2.8,i?'7 5':undefined)}
        {dot(84+42*i,93,colour)}
      </>;
    })}
    {dot(252,93)}
    {line('M84 40V93M252 40V93M126 68V93',axis,1.4,'4 4')}
    {arrow(84,40,168,0,blue,true)}{label(168,24,'Period',blue)}
    {arrow(84,68,42,0,green,true)}{label(155,73,'90°',green)}
    {line('M252 93H339',blue,1.5,'4 4')}{arrow(339,156,0,-63,blue,true)}{label(337,75,'Amplitude',blue)}
    {arrow(44,257,329,0,axis)}{label(208,282,'Time')}
  </>, 'Measure height from zero and time between peaks', 'The solid wave repeats after one period. Its amplitude is the distance from zero to a peak. The dashed wave reaches the same height a quarter of a period later, so it lags by 90°.'],
  'angle-hand': [207, () => <>
    <circle cx="94" cy="103" r="70" stroke={axis} fill="none" strokeWidth="2"/>
    {line('M24 103H164M199 33V173M199 103H379',axis)}
    {arrow(94,103,0,-70)}{dot(94,103)}{line('M94 33H244',green,2,'5 4')}
    {line('M146 103A52 52 0 0 0 94 51',blue,2)}{label(118,91,'90°')}
    {line(curve(90,t=>[199+180*t,103-70*Math.sin(turn*t)]),blue,3)}
    {dot(244,33,green)}{label(244,22,'5 ms',green)}
    {label(94,199,'Quarter turn')}{label(287,199,'One cycle · 20 ms')}
  </>, 'A quarter turn projects to the peak', 'Start with the hand pointing right and rotate anticlockwise. Its height gives the wave at each instant. After 5 / 20 of a cycle the angle is 90° and the height is greatest.'],
  'heat-equivalent': [247, ()=><Scope yName="Voltage squared (V²)" xMax={20} yMax={100} xs={[0,5,10,15,20]} ys={[0,50,100]}>
    {(x,y)=><>
      {line(curve(100,t=>[x(20*t),y(100*Math.cos(turn*t)**2)]),blue,3)}
      {line('M67 112H369',green,2.8,'7 4')}{label(300,24,'Mean · 50 V²',green)}
    </>}
  </Scope>, 'Compare equal heating in the same resistor', 'Start at the 10 V peak. Squaring gives 100 V² at both the positive and negative peaks. The mean square is 100 / 2 = 50 V². The square root gives a steady equivalent of 7.07 V.'],
  'phase-arrow': [389, () => <>
    {arrow(113,33,98)}{arrow(113,33,0,98,green)}{dot(113,33,axis)}
    {line('M160 33A47 47 0 0 1 113 80',axis,2,'5 4')}
    {label(302,40,'Voltage · 0°',blue)}{label(246,109,'Current · −90°',green)}
    <g transform="translate(0 142)"><Phase /></g>
  </>, 'The current reaches its peak later', 'The arrows show relative phase with lengths normalised to one. The time traces use the same clock. At 50 Hz a delay of 5 ms in a 20 ms cycle is a lag of 5 / 20 × 360° = 90°.'],
  'reactance-legs': [238, () => <>
    {arrow(98,46,152)}{arrow(250,46,0,152,green)}{arrow(98,46,152,152,violet)}
    {line('M235 46V61H250',axis)}{label(174,26,'100 Ω real',blue)}
    {label(317,122,'−100 Ω',green)}{label(317,144,'imaginary',green)}
    {label(115,161,'141.4 Ω',violet)}{label(116,187,'−45°',violet)}
  </>, 'Resistance and capacitive reactance point at right angles', 'A 100 Ω resistor points right. Capacitive reactance of −100 Ω points down. The diagonal has length √(100² + 100²) ≈ 141.4 Ω and angle −45°.'],
  'cap-limit': [247, ()=><Scope xName="Frequency (Hz)" yName="Reactance magnitude (Ω)" xMax={100} yMax={180} xs={[10,50,100]} ys={[0,90,180]}>
    {(x,y)=><>
      {line(curve(150,t=>[x(10+90*t),y(1/(turn*.0001*(10+90*t)))]),blue,3)}
      {repeat(2,i=>dot(x(i?100:10),y(1/(turn*.0001*(i?100:10)))))}
      {label(164,63,'159 Ω',blue)}{label(313,142,'15.9 Ω',blue)}
    </>}
  </Scope>, 'Ten times the frequency gives one tenth the opposition', 'For 100 µF, divide one by 2π times frequency times 0.0001. From 10 to 100 Hz the reactance magnitude falls from about 159 to 15.9 Ω. At zero frequency the ideal capacitor blocks steady current.'],
  'cancel-reactance': [229, () => <>
    {arrow(168,191,0,-158,green)}{arrow(232,33,0,158,amber)}
    {arrow(170,205,79)}{label(91,99,'Coil',green)}{label(91,125,'+10 Ω · 2 V',green)}
    {label(312,99,'Capacitor',amber)}{label(312,125,'−10 Ω · 2 V',amber)}
    {label(99,211,'5 Ω · 1 V',blue)}{label(199,23,'Zero net reactance')}
  </>, 'At resonance only the resistance remains', 'At 1000 rad/s, or 159.15 Hz, 10 mH contributes +10 Ω and 100 µF contributes −10 Ω of reactance. At 0.20 A RMS each reactive element has 2 V RMS across it. Their voltages cancel, so the source supplies only 1 V RMS. The 5 Ω resistor sets the total impedance.'],
  'gain-decade': [247, ()=><Scope yName="RC gain (dB)" xName="Frequency ÷ corner frequency" xMax={3} yMin={-45} yMax={0} xs={[]} ys={[-40,-20,0]}>
    {(x,y)=><>
      {repeat(4,i=><>{line('M'+x(i)+' 182v6')}{label(x(i),207,[0.1,1,10,100][i])}</>)}
      {line(curve(140,t=>[x(3*t),y(20*Math.log10(rcLowPass(10**(3*t-1)/(turn*.04),400,.0001).magnitude))]),blue,3)}
      {line('M'+x(2)+' '+y(-20)+'V'+y(-40)+'H369',green,2,'5 4')}
      {arrow(247,y(-20),0,y(-40)-y(-20),green,true)}
      {label(172,142,'≈ 20 dB',green)}
    </>}
  </Scope>, 'Each equal width multiplies frequency by ten', 'From ten to one hundred times the corner frequency, the output drops from about a tenth to a hundredth of the input. That takes the gain from −20.04 dB to about −40.00 dB.'],
  'band-edges': [247, ()=><Scope xName="Frequency (Hz)" yName="Voltage gain (dB)" xMax={320} yMin={-16} yMax={0} xs={[0,160,320]} ys={[-16,-8,-3,0]}>
    {(x,y)=><>
      {line(curve(220,t=>{const f=48+272*t;return [x(f),y(20*Math.log10(seriesRlcFilter(f,5,.01,.0001).magnitude))]}),blue,3)}
      {line('M67 '+y(-3.0103)+'H369',green,2,'6 4')}
      {repeat(2,i=>{const f=i?band.high:band.low;return <>
        {line('M'+x(f)+' '+y(-3.0103)+'V132',green,1.5,'4 4')}{dot(x(f),y(-3.0103),green)}
        {label(x(f)+(i?10:-10),153,f.toFixed(1),green)}
      </>})}
      {arrow(x(band.low),123,x(band.high)-x(band.low),0,green,true)}{label(292,24,'Width 79.58 Hz',green)}
    </>}
  </Scope>, 'Read the two half-power crossings', 'The trace starts at 48 Hz. With the output across 5 Ω the peak is 0 dB. At −3.01 dB the power has halved. The width between the two rounded frequencies is 5 / (2π × 0.010) ≈ 79.58 Hz using full precision.'],
  'positive-heat': [247,Heating,'Reversing both signs keeps the power positive', 'Take a 50 Hz resistor example. At 0 ms, 5 V × 0.4 A gives 2 W. At 10 ms, −5 V × −0.4 A also gives 2 W. Between peaks the resistor keeps absorbing energy except at the zero crossings.'],
  'return-power': [247, ()=><Heating returns />,'Negative power means energy is coming back', 'Here the 50 Hz voltage and current have root mean square values of 5 V and 0.4 A. Current lags by a quarter cycle. In the shaded intervals their signs differ. At 17.5 ms, +5 V × −0.4 A = −2 W. An ideal inductor returns as much energy as it takes over a cycle.'],
  'power-triangle': [242, () => <>
    {arrow(86,194,95)}{arrow(181,194,0,-95*power.reactive,green)}
    {arrow(86,194,95,-95*power.reactive,violet)}
    {line('M167 194V180H181',axis)}{label(130,222,'1 W',blue)}
    {label(264,114,'1.732 var',green)}{label(92,83,'2 VA',violet)}
    {label(142,168,'60°')}
  </>, 'Read active power along the horizontal leg', 'With 5 V and 0.4 A root mean square, apparent power is 2 VA. At 60° lag, 2 cos 60° = 1 W of active power and 2 sin 60° ≈ 1.732 var of reactive power form the two legs.'],
  'correct-power': [275, () => <>
    {repeat(2,i=><g transform={'translate('+(i*195)+' 0)'}>
      {label(104,24,i?'With capacitor':'Load alone')}
      {arrow(58,205,81)}
      {i?<>{arrow(58,196,81,0,violet)}{label(96,178,'1 VA',violet)}{label(100,111,'0 var',green)}</>:<>
        {arrow(139,205,0,-81*power.reactive,green)}
        {arrow(58,205,81,-81*power.reactive,violet)}
        {label(62,101,'2 VA',violet)}{label(149,57,'1.73 var',green)}
      </>}
      {label(94,226,'1 W',blue)}{label(102,257,i?'Supply · 0.2 A':'Supply · 0.4 A')}
    </g>)}
  </>, 'The same power needs less supply current', 'Both bases show 1 W. A parallel capacitor supplies the reactive part of the load current. The supply triangle flattens to a line. At 5 V the supply current halves while the load still draws 0.4 A.'],
  'star-delta': [354, () => <>
    {repeat(2,i=><g transform={'translate('+(i*196)+' 0)'}>
      {label(102,24,i?'Delta':'Star')}
      {line('M102 40V76M18 209L36 187M186 209L168 187')}
      {arrow(119,38,0,33)}
      {[[102,76],[36,187],[168,187]].map(([x,y],j)=><g key={j}>
        <Resistor from={[x,y]} to={i?[[36,187],[168,187],[102,76]][j]:[102,150]} body={29}/>
        {dot(x,y,axis,4)}
      </g>)}
      {!i&&dot(102,150,axis)}
      {arrow(24,76,0,111,blue,true)}
      {line('M24 76H95M24 187H35',axis,1.4,'4 4')}
      {arrow(i?117:124,i?85:78,i?61:0,i?100:72,green,true)}
      {label(101,239,i?'Branch · 10.4 V':'Branch · 6 V',green)}
      {label(101,266,'Line pair · 10.4 V',blue)}
      {label(101,304,'Line current')}
      {label(101,329,i?'1.73 × branch':'Same as branch',blue)}
    </g>)}
  </>, 'Measure across one branch and between two lines', 'The blue double arrow spans two line terminals. The green arrow spans one branch. In star, 6 V per branch gives 6 × √3 ≈ 10.4 V between lines. In delta each branch takes the full line voltage. The short blue arrow marks incoming line current.'],
  'ac-power': [247, ()=><Phase three />,'Three equal peaks at different times', 'A balanced set divides one cycle into three equal parts, 360° / 3 = 120°. The dots mark successive peaks at 0, 6.67 and 13.33 ms in a 20 ms cycle. The labels give each delay from the first peak.'],
};
