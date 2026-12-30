import React from 'react';
import { diffusionProfile, pressureSequences } from '../labs/discrete-models.js';
import { Cube, Flap, Work } from './comparisons.jsx';
import { label, line, dot, arrow, box, repeat, blue, green, amber, axis, ink, Pipe } from './parts.jsx';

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
    {label(13,21,pressure?'Pressure loss (Pa)':'Error (m/s)',ink,'start')}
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
  'tap-pair': [357, () => <>
    <Pipe a="Tap A" b="Tap B" flow="Water" span="Same 3 m span" />
    {repeat(3,i=><>
      {label(101,226+54*i,['Formula','Solver','Gauge'][i],ink,'end')}
      {dot(122,220+54*i,[green,blue,amber][i])}
      {label(177,226+54*i,['19.2 Pa','19.2 Pa','20.0 Pa'][i])}
    </>)}
    {repeat(2,i=><>
      {line('M223 '+(220+i*54)+'h12v54h-12')}
      {label(247,252+i*54,i?'Validation':'Verification',i?amber:green,'start')}
    </>)}
  </>, 'Compare the three drops over the same span', 'Suppose the solver matches the 19.2 Pa formula to the precision shown. That checks the calculation. The illustrative gauge reads 0.8 Pa higher. Testing the physical model also requires uncertainty estimates.'],
  'held-out-run': [231, () => <>
    {repeat(2,i=><g transform={'translate(0 '+i*108+')'}>
      {label(105,23,i?'Run 2 · held out':'Run 1 · calibration')}
      {line('M22 38V96H186')}{line('M27 90Q110 86 180 39',green,2.5)}
      {repeat(5,j=>dot(38+32*j,(i?[87,89,73,68,54]:[88,83,78,62,50])[j],blue))}
      {arrow(196,69,44)}{label(314,64,i?'Test the':'Fit the')}
      {label(314,87,i?'same curve':'curve')}
    </g>)}
  </>, 'Save a run to test the fitted model', 'The dots show pressure drop vertically as flow speed increases from left to right. The curve predicts pressure drop. Set the model inputs with run 1, then keep them fixed when comparing with run 2. These runs are illustrative.'],
  'uncertainty-span': [192, () => <>
    {label(241,26,'Tolerance · 1 Pa',amber)}
    {line('M241 38V133',amber,3,'6 4')}{box(87,84,230,24,blue)}
    {dot(202,96,blue,7)}{label(158,65,'Gap · 0.8 Pa',blue)}
    {line('M44 133H360')}{repeat(5,i=>label(44+i*79,156,(.4*i).toFixed(1)))}
    {label(200,183,'Measured minus predicted (Pa)')}
  </>, 'One combined standard uncertainty reaches past tolerance', 'The square root of 0.3² + 0.5² is 0.583 Pa for independent contributions. The gap is 0.8 / 0.583 ≈ 1.37 such units. The span from 0.217 to 1.383 Pa crosses 1 Pa.'],
  'benchmark-pipe': [199, ()=><Pipe a="32 Pa" b="0 Pa" flow="0.10 m/s" span="1 m · bore 10 mm" />,'Rebuild the reference for the shorter pipe', 'For developed laminar flow the pressure drop is 32 × 0.001 × 1 × 0.10 / 0.010² = 32 Pa. This separate benchmark uses a zero gauge outlet. The bore is enlarged here.'],
  'reported-gap': [307, () => <>
    {label(18,23,'Pressure loss (Pa)',ink,'start')}
    {line('M60 43V234H378')}
    {line('M54 65H66M54 125H66')}{label(31,71,'32.6')}{label(31,131,'32.3')}
    {line('M60 185H377',green,2.5,'6 4')}{label(31,191,'32.0',green)}{label(141,206,'Formula',green)}
    {line('M79.6 67L160.2 121.2L352.6 213',blue,2.5)}
    {repeat(3,i=>{
      const x=60+200*([.435,.838,1.8][i]-.337);
      const y=185-200*([32.59,32.319,31.86][i]-32);
      return <>{dot(x,y)}{label(x,256,['0.435','0.838','1.8'][i])}
        {label(x+(i===2?-12:18),i===2?159:y-14,['+1.84%','+1.00%','−0.44%'][i],blue)}
        {i===2 && line('M353 165V207',blue,1.5,'3 4')}</>;
    })}
    {label(205,289,'Cells (millions)')}
  </>, 'A small final gap can follow a change of sign', 'The reported pressure drops are 32.59, 32.319 and 31.86 Pa. SimScale’s first two values exceed the 32 Pa reference. The third falls below it. One small difference cannot establish the rate of convergence.'],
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
  'work-bars': [309,Work,'Four workers save time but use more worker-seconds', 'Each bar spans the time worked by one worker. Four workers take 40 s instead of 120 s. Speedup is 120 / 40 = 3 and efficiency is 3 / 4 = 75%. Combined time grows from 120 to 160 worker-seconds.'],
  'feedback-path': [300, () => <>
    {repeat(2,i=><g transform={'translate(0 '+i*111+')'}>
      {label(200,20,i?'Two-way · recompute the flow':'One-way · keep the load fixed')}
      {arrow(19,63,68)}{label(53,92,'Flow')}
      {line('M129 70H211',axis,5)}{arrow(170,36,0,29,amber)}{label(170,92,'Load')}
      {arrow(220,63,39,0,axis)}
      {line('M277 42Q331 42 377 71',blue,5)}{label(330,92,'Bend')}
    </g>)}
    {line('M342 213V233H58V212',green,2)}{arrow(58,233,0,-25,green)}
    {label(201,258,'Narrower gap changes the flow',green)}
    {label(201,282,'and gives a new load',green)}
  </>, 'Which calculation uses the bent shape?', 'A one-way calculation ends with the bend. A two-way calculation sends that new shape back into the flow calculation, which may change the load.'],
  'added-mass': [275, () => <>
    {line('M35 32H320',axis,2,'5 4')}{line('M35 17V154',axis,6)}
    {line('M35 32C130 32 225 58 320 84V152H35Z',blue,1,null,blue)}
    {line('M35 32C130 32 225 58 320 84',axis,5)}
    {arrow(312,37,0,41,amber)}{label(192,22,'Flap moves down',amber)}
    {repeat(4,i=>arrow(185+38*i,89,0,12+i*10,blue))}
    {label(106,112,'Added mass',blue)}
    {label(200,182,'Repeat within one time step')}
    {label(67,231,'Fluid')}{label(338,231,'Structure')}
    {arrow(110,216,173)}{label(196,208,'Force',blue)}
    {arrow(283,239,-173,0,green)}{label(196,262,'Motion',green)}
  </>, 'The flap also accelerates nearby water', 'The water that moves with the flap adds inertia. Exchange force and motion again within the same time step until the two predictions agree closely enough.'],
  'flap-gap': [238,Flap,'Compare the movement with the opening', 'A steady 2 N force divided by stiffness 400 N/m gives 0.005 m of motion. That takes 5 / 20 = 25% of the original gap, enough to investigate feedback on the load.'],
  'interface-work': [208, () => <>
    {line('M23 92H379',axis,5)}{line('M23 153H379',axis,2,'6 5')}
    {arrow(98,89,0,-63,blue)}{arrow(168,95,0,63,amber)}{arrow(345,93,0,59,green,true)}
    {label(179,27,'2 N on fluid',blue)}{label(196,188,'2 N on flap',amber)}{label(295,128,'5 mm',green)}
    {label(273,80,'Interface')}
  </>, 'Match the motion on both sides of the interface', 'If a constant 2 N force acts through 0.005 m in its direction, the flap gains 0.010 J of work. The reaction does −0.010 J on the fluid. A load that grows from zero needs a different work calculation.'],
};
