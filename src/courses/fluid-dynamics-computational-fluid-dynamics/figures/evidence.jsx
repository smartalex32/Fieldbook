import React from 'react';
import { diffusionProfile, pressureSequences } from '../labs/discrete-models.js';
import { Cube, Flap, Work } from './comparisons.jsx';
import { label, line, dot, arrow, box, repeat, blue, green, amber, axis, Pipe } from './parts.jsx';

function Comparison({ tolerance = false }) {
  return <>
    {line('M40 89H360')}
    {tolerance && box(120,76,160,26,green)}
    {repeat(2,i=>{
      const x=tolerance?[136,200][i]:[88,312][i];
      return <>
        {line('M'+x+' 89v'+(i?26:-26),i?green:blue,3)}
        {dot(x,89,i?green:blue,6)}
        {label(i?286:112,i?139:47,tolerance?['Prediction 19.2','Gauge 20'][i]:['Solver 31.86','Exact 32.00'][i],i?green:blue)}
      </>;
    })}
    {label(40,113,tolerance?'18':'31.83')}{label(360,73,tolerance?'22':'32.03')}
    {label(200,171,'Pressure loss (Pa)')}
  </>;
}

function RefinementPlot({ pressure = false }) {
  const values = pressure ? pressureSequences.systematic : [.08,.02,.005];
  const x = i => 68+292/2**i;
  const y = n => 166-(pressure?n-10:n*5)*290;
  return <>
    {label(13,21,pressure?'Pressure loss (Pa)':'Error (m/s)',axis,'start')}
    {line('M68 35V166H373')}
    {pressure && <>{line('M68 166Q214 166 360 50',green,2,'5 5')}{dot(68,166,green)}{label(35,172,'10')}</>}
    {!pressure&&label(43,172,'0')}
    {repeat(3,i=><>
      {line('M'+x(i)+' 166V'+y(values[i]),blue,2)}
      {dot(x(i),y(values[i]))}{label(x(i)-6,y(values[i])-12,pressure?values[i].toString():values[i].toFixed(3),blue)}
      {label(x(i),191,pressure?4/2**i:(.2/2**i).toFixed(2))}
    </>)}
    {label(68,191,'0')}{label(214,222,pressure?'Spacing ÷ fine spacing':'Grid spacing (m)')}
  </>;
}

const gap = diffusionProfile('difference',4);
export default {
  'verification-case-briefing': [188,Comparison,'Compare solver output with an exact solution', 'In the published one-metre pipe case, the fine-grid value is 32.00 − 31.86 = 0.14 Pa below the analytical result. This checks the solution against its equations.'],
  'tolerance-dot': [188, ()=><Comparison tolerance />,'An example gauge test with a one-pascal allowance', 'The shaded band runs from 19 to 21 Pa. The prediction differs from the illustrative reading by 0.8 Pa, inside the band on central values alone. Include uncertainty before deciding.'],
  'residual-gap': [205, () => <>
    {repeat(2,i=><g transform={'translate(0 '+i*93+')'}>
      {label(192,24,i?'Profile error · '+gap.rmsError.toFixed(5)+' m/s':'Largest row imbalance · below 10⁻¹⁴ m/s')}
      {line('M44 54H349')}{dot(44+305*(i?gap.rmsError/.02:gap.residual/1e-14),54,i?blue:green,7)}
      {label(44,79,'0')}{label(349,79,i?'0.02':'10⁻¹⁴')}
    </g>)}
  </>, 'Solving the rows accurately still leaves a profile error', 'Read the two scales separately. With four intervals the largest scaled difference-row imbalance is below 10⁻¹⁴ m/s. The root mean square error against the sine profile is about 0.01746 m/s.'],
  'order-trace': [238,RefinementPlot,'Read from coarse to fine, right to left', 'Each halving of spacing cuts this example error by four. Since 2² = 4 the observed order is two. Only the finest of these grids meets 0.010 m/s.'],
  'pressure-limit': [238, ()=><RefinementPlot pressure />,'Extrapolate to zero spacing', 'The synthetic drops are 10.4, 10.1 and 10.025 Pa. The changes shrink by a factor of four, so subtract 0.075 / (4 − 1) from 10.025 Pa. The projected limit is 10 Pa.'],
  'tap-pair': [200, ()=><Pipe a="Tap A" b="Tap B" flow="Water" span="Same 3 m span" />,'Compare like with like at the same taps', 'Match the positions, flow rate and bore. If the measured drop is 20 Pa and the prediction is 19.2 Pa, the measured drop is 0.8 Pa higher.'],
  'uncertainty-span': [192, () => <>
    {label(241,26,'Tolerance · 1 Pa',amber)}
    {line('M241 38V133',amber,3,'6 4')}{box(87,84,230,24,blue)}
    {dot(202,96,blue,7)}{label(158,65,'Gap · 0.8 Pa',blue)}
    {line('M44 133H360')}{repeat(5,i=>label(44+i*79,156,(.4*i).toFixed(1)))}
    {label(200,183,'Measured minus predicted (Pa)')}
  </>, 'One combined standard uncertainty reaches past tolerance', 'The square root of 0.3² + 0.5² is 0.583 Pa for independent contributions. The gap is 0.8 / 0.583 ≈ 1.37 such units. The span from 0.217 to 1.383 Pa crosses 1 Pa.'],
  'benchmark-pipe': [199, ()=><Pipe a="32 Pa" b="0 Pa" flow="0.10 m/s" span="1 m · bore 10 mm" />,'Rebuild the reference for the shorter pipe', 'For developed laminar flow the pressure drop is 32 × 0.001 × 1 × 0.10 / 0.010² = 32 Pa. This separate benchmark uses a zero gauge outlet. The bore is enlarged here.'],
  'reported-gap': [188,Comparison,'Enlarge the fine-grid difference', 'SimScale reports 31.86 Pa on the fine grid. Relative to the 32 Pa analytical loss this is 100 × 0.14 / 32 = 0.4375% low. The two coarser values lie above the reference.'],
  'chord-mark': [228, () => <>
    {arrow(21,22,82)}{label(140,28,'Flow')}{label(285,28,'Incidence 10°')}
    <g transform="rotate(10 200 114)">
      {line('M40 114C40 80 172 99 360 114C172 129 40 148 40 114Z',axis,2,null,blue)}
      {line('M40 114H360',axis,1.5,'5 5')}
      {line('M204.89 100.70V169M40 114V169M360 114V169',green,1.5,'4 4')}
      {arrow(40,164,320,0,axis,true)}
      {dot(42.795,106.47,green)}{dot(204.89,100.70,green)}
    </g>
    {line('M46.5 79L63 64M207 102L243 64',green)}
    {label(95,57,'0.87% · −5.24',green)}{label(284,57,'51.53% · −0.54',green)}
    {label(171,211,'Chord from nose to tail')}
  </>, 'Compare two points on the upper surface', 'Each label gives distance from the nose as a percentage of chord length, then the pressure coefficient. The more negative value near the nose means lower pressure there. The points were digitised from a photocopy of the tunnel results at Reynolds number 2.88 million. The outline is schematic.'],
  'grid-cube': [236,Cube,'Bisect each dimension of one old cell', 'One field takes 2 million × 8 bytes = 16 MB. Five fields need 80 MB. Two divisions along each of three axes give eight times as many cells and 640 MB before overhead.'],
  'work-bars': [234,Work,'Count the cell updates for the same physical duration', 'Eight times as many cells and twice as many steps give 16 times as many updates. Elapsed time still depends on the computer and the cost of each update.'],
  'flap-gap': [238,Flap,'Compare the movement with the opening', 'A steady 2 N force divided by stiffness 400 N/m gives 0.005 m of motion. That takes 5 / 20 = 25% of the original gap, enough to investigate feedback on the load.'],
  'interface-work': [208, () => <>
    {line('M23 92H379',axis,5)}{line('M23 153H379',axis,2,'6 5')}
    {arrow(98,89,0,-63,blue)}{arrow(168,95,0,63,amber)}{arrow(345,93,0,59,green,true)}
    {label(179,27,'2 N on fluid',blue)}{label(196,188,'2 N on flap',amber)}{label(295,128,'5 mm',green)}
    {label(273,80,'Interface')}
  </>, 'Match the motion on both sides of the interface', 'If a constant 2 N force acts through 0.005 m in its direction, the flap gains 0.010 J of work. The reaction does −0.010 J on the fluid. A load that grows from zero needs a different work calculation.'],
};
