import React from 'react';
import { exactVelocity } from '../labs/discrete-models.js';
import { probeTrace } from '../labs/comparison-models.js';
import { transportPulse } from '../labs/transport-model.js';
import { Outlet, Plume } from './comparisons.jsx';
import { label, line, arrow, dot, box, repeat, curve, axis, ink, green, blue, amber, violet } from './parts.jsx';

function Gap({ nodes = false }) {
  return <>
    {line('M40 40V155H360V40',axis,4)}
    {line(curve(80,t=>[40+t*320,155-105*exactVelocity(t)]),blue,3,nodes?'6 5':null)}
    {repeat(5,i=><>
      {(nodes || i%2===0) && dot(40+80*i,155-105*exactVelocity(i/4),i%4?green:axis,6)}
      {nodes && i%4!==0 && line('M'+(40+80*i)+' 155v'+(-105*exactVelocity(i/4)),green,1.5,'3 5')}
      {label(40+80*i,179,i/4)}
    </>)}
    {label(200,27,nodes?'Three unknown speeds':'Peak · 1 m/s',green)}
    {label(200,207,'Distance across gap (m)')}
    {label(45,27,'0 m/s')}{label(354,27,'0 m/s')}
  </>;
}

function Pulse({ computed = false }) {
  const result = transportPulse('upwind',40,.5,20);
  return <>
    {line('M46 36V158H366')}{label(15,21,'Concentration (kg/m³)',ink,'start')}
    {label(24,65,'1')}{label(25,161,'0')}
    {line('M46 158H190V58H254V158H366',blue,3,'7 4',blue)}
    {computed ? <>
      {line('M46 158'+result.computed.map(c=>'V'+(158-100*c)+'h8').join(''),green,3)}
      {label(115,98,'Upwind',green)}{line('M150 102L186 130',green)}
      {label(316,52,'Exact',blue)}
    </> : <>
      {line('M110 158V58H174V158',green,3,null,green)}
      {label(140,46,'Start',green)}{label(241,46,'1 s',blue)}
      {arrow(136,111,80,0,axis)}
    </>}
    {repeat(5,i=>label(46+i*80,181,i))}{label(200,209,'Downstream (m)')}
  </>;
}

function Eddy() {
  return <>
    {repeat(2,i=><g transform={'translate('+(i?304:99)+' 96)'}>
      {line('M-48 5A48 48 0 1 1 -4 48',blue,3)}{arrow(-4,47,-18,-6)}
      {line('M-18 -5a6 6 0 1 0 6 -6',violet,3)}{dot(-12,-11,violet,2)}
      {i === 1 ? repeat(6,j=>line('M-60 '+(-60+24*j)+'h120M'+(-60+24*j)+' -60v120',axis,1,'3 3')) :
        <>{arrow(-78,-65,156,0,green)}{arrow(-78,65,156,0,green)}</>}
      {!i && <>
        {line('M-12 -10L-48 -31',violet)}{label(-37,-36,'0.05 m',violet)}
        {line('M44 19L64 38',blue)}{label(58,53,'0.4 m',blue)}
      </>}
      {label(0,103,i?'Filter in space':'Average over time')}
    </g>)}
  </>;
}

function ProbeHistory() {
  const { concentration, peak, first, mean } = probeTrace();
  const x = t => 55 + 12.5*(t-10);
  const y = t => 239 - 165*concentration(t)/concentration(peak);
  return <>
    {label(16,22,'Probe B · fraction of peak concentration',ink,'start')}
    {line('M55 57V239H368')}{label(31,79,'1')}{label(31,245,'0')}
    {line(curve(220,t=>[x(10+25*t),y(10+25*t)]),blue,3)}
    {line('M55 222.5H'+x(first),green,2,'5 4')}{dot(x(first),y(first),green)}
    {line('M'+x(first)+' 222.5L83 177',green)}{label(84,148,'10% at',green)}{label(84,174,first.toFixed(1)+' s',green)}
    {dot(x(peak),y(peak),blue)}{line('M'+x(peak)+' 74L128 53',blue)}{label(114,48,'Peak 19.8 s',blue)}
    {line('M'+x(mean)+' 58V239',amber,2,'6 4')}{line('M'+x(mean)+' 59H230',amber)}
    {label(294,64,'Mean 20.3 s',amber)}
    {repeat(6,i=>label(x(10+i*5),262,10+i*5))}{label(200,295,'Time since release (s)')}
  </>;
}

export default {
  'discrete-case-briefing': [201, () => <>
    {box(15,81,370,60,blue)}{line('M112 81V53M285 81V53')}
    {label(113,44,'Tap A')}{label(285,44,'Tap B')}
    {line('M63 68H339V154H63Z',green,2.5,'6 4')}{arrow(136,111,117)}
    {label(91,182,'Where model starts',green)}{label(311,182,'Where it ends',green)}
  </>, 'Choose a region that contains both taps', 'The dashed boundary extends beyond both measuring points. Its end faces need conditions that let the model reproduce the flow between the taps.'],
  'mesh-points': [221,()=><Gap nodes />,'Keep the boundary values separate', 'Four equal intervals give five nodes. Both walls fix the speed at zero, leaving 5 − 2 = 3 values to solve for. The dashed sine curve peaks at 1 m/s. We choose this simple curve so the exact answer is known.'],
  'domain-cut': [189, () => <>
    {box(64,49,272,80,blue)}{line('M64 49H336M64 129H336',axis,5)}
    {label(195,28,'Fixed wall')}{arrow(14,91,77)}{arrow(304,91,77)}
    {label(37,66,'Inlet')}{label(364,34,'Outlet')}{arrow(203,53,0,72,axis,true)}
    {label(252,96,'10 mm')}{arrow(64,151,272,0,green,true)}{label(200,179,'3 m · fixed wall')}
  </>, 'Give each edge of the calculation a role', 'Water enters at the left and exits at the right. The passage is 3000 / 10 = 300 times as long as it is high. Its vertical scale is enlarged here.'],
  'layer-mesh': [187, () => <>
    {repeat(8,i=>box(40+i*40,61,40,66,blue))}{line('M40 29V144',axis,6)}
    {dot(60,94,green)}{line('M60 94V36H91',green)}
    {label(184,39,'First centre · 0.2 mm',green)}{arrow(280,48,40,0,axis,true)}{label(303,32,'0.4 mm')}
    {arrow(40,145,320,0,axis,true)}{label(200,175,'3.2 mm out from wall')}
  </>, 'The first centre is half a cell from the wall', 'Eight equal cells across 3.2 mm give widths of 0.4 mm. The first sample sits 0.2 mm from the wall at the left. Cell length along the wall is not drawn to scale.'],
  'mesh-quality': [392, () => <>
    {label(200,22,'Aspect ratio · 2 mm ÷ 0.4 mm = 5')}
    {box(60,37,140,28,blue)}{box(200,37,140,28,blue)}
    {arrow(60,81,140,0,axis,true)}{label(271,86,'2 mm')}
    {label(200,123,'Skew · misses the face midpoint')}
    {line('M64 132L200 154H336V218H200L64 196ZM200 154V218')}
    {line('M132 175L268 186',blue,2.5)}{dot(132,175)}{dot(268,186)}
    {dot(200,186,amber,4)}{line('M200 186L264 209',amber)}{label(302,213,'Middle',amber)}
    {label(200,251,'Non-orthogonality · angle to normal')}
    <g transform="translate(0 16)">
    {line('M64 300L200 270L336 240V306L200 336L64 366ZM200 270V336')}
    {line('M132 318L268 288',blue,3)}{dot(132,318)}{dot(268,288)}
    {line('M200 303H345',green,2,'5 4')}{label(302,331,'Normal',green)}
    {line('M253 291A54 54 0 0 1 254 303',amber,4)}</g>
  </>, 'Check the shape as well as the size', 'Each top cell is five times as long as it is thick. In the middle pair the line between centres misses the face midpoint. In the bottom pair it passes through the midpoint but meets the face at an angle to its normal.'],
  'three-points': [175, () => <>
    {label(200,23,'Weights for the centre row')}
    {line('M64 89H336')}{repeat(3,i=><>
      {dot(64+i*136,89,i===1?green:blue,8)}
      {label(64+i*136,66,i===1?'+2':'−1')}{label(64+i*136,122,(i+1)/4)}
    </>)}
    {label(200,160,'Position (m)')}
  </>, 'One equation uses three speeds', 'Twice the middle speed minus the two neighbours equals the scaled load. Here spacing squared is 1/16 m² and the centre load is π² / 16 ≈ 0.617 m/s.'],
  'face-flux': [177, () => <>
    {repeat(4,i=><>{box(20+90*i,55,90,65,blue)}{dot(65+90*i,87)}</>)}
    {line('M200 43V131',green,4)}{arrow(165,87,70,0,green)}
    {label(200,28,'Shared face · 0.5 m',green)}{label(149,149,'0.375 m')}{label(251,149,'0.625 m')}
  </>, 'One face serves two cells', 'The two middle centres lie halfway across their cells. What leaves the cell centred at 0.375 m enters the one at 0.625 m. The two signed contributions cancel.'],
  'hat-weight': [198, () => <>
    {line('M44 39V135H365')}{line('M44 135H124L204 44L284 135H364',blue,3,null,blue)}
    {label(119,24,'Weight (unitless)')}{label(24,50,'1')}{label(24,141,'0')}
    {repeat(3,i=>label(124+80*i,158,(i+1)/4))}{label(201,187,'Position (m)')}
  </>, 'Give nearby imbalances more weight', 'The weight peaks at one at the middle node and falls to zero at its neighbours. The triangular area is ½ × 0.50 × 1 = 0.25 m.'],
  'cell-leak': [227, ()=><Outlet trial />,'A negative outward balance means too little leaves', 'The arrows show mass rates in kg/s. The trial outflow minus inflow is 0.10 − 0.12 = −0.02 kg/s. The dashed guide shows the 0.12 kg/s that must leave.'],
  'pressure-fix': [251,Outlet,'Correct the shared face once', 'The dots show direction only. Raise the left cell pressure relative to its neighbour. The short arrow fills the missing 0.02 kg/s. Increasing 0.10 to 0.12 kg/s fixes this cell and changes the inflow of its neighbour. A full solve must balance all cells together.'],
  'eddy-mean': [199, () => <>
    {repeat(2,i=><g transform={'translate('+(20+i*192)+' 0)'}>
      {label(85,25,i?'Square (m²/s²)':'Speed (m/s)')}
      {line('M13 153H156')}{repeat(2,j=>{
        const val=(1+2*j)**(i+1), h=val*(i?11:33);
        return <>{box(26+87*j,153-h,30,h,blue)}{label(41+87*j,146-h,val)}</>;
      })}
      {line(i?'M13 98H156':'M13 87H156',green,2.5,'6 4')}{label(85,183,i?'Mean 5':'Mean 2',green)}
    </g>)}
  </>, 'Squaring before averaging changes the answer', 'The mean of 1 and 3 is 2 m/s. Its square is 4 m²/s². The mean of 1 and 9 is 5 m²/s². The extra 1 comes from the fluctuations.'],
  'turbulence-closures': [230, () => <>
    <Eddy />
    {label(99,19,'Mean flow',green)}{label(301,19,'Filter · 0.1 m')}
  </>, 'Compare two swirls with one filter width', 'Both windows show the same pair. The straight arrows show the time-averaged flow if the swirls cancel over time. The large swirl spans four widths, the small one only half a width. A spatial filter leaves small motions to a model. A time average instead combines successive views at each point.'],
  'turbulence-history': [319, () => <>
    {label(200,23,'Speed at one probe (m/s)')}
    {repeat(3,i=><g transform={'translate(0 '+i*83+')'}>
      {line('M103 40V110H370')}{line('M103 75H370',axis,1,'3 3')}
      {label(49,81,['DNS','LES','Steady'][i])}{i===2&&label(49,104,'RANS')}
      {label(90,49,'3')}{label(90,109,'1')}
      {line(curve(300,t=>[103+267*t,75-(i===2?0:19*Math.sin(4*Math.PI*t))-(i===0?8*Math.sin(36*Math.PI*t):0)]),[blue,violet,green][i],2.5)}
    </g>)}
    {label(103,299,'0')}{label(368,299,'1')}{label(236,299,'Time (s)')}
  </>, 'What motion does the calculation retain?', 'These illustrative traces use the same axes. DNS resolves both fast and slow variations. The spatial filter in LES removes the small swirls responsible for the fast variations here. Steady RANS gives the mean of 2 m/s.'],
  'wall-units': [309, () => <>
    {line('M36 128H364',axis,6)}{box(36,32,328,96,blue)}
    {dot(102,80)}{arrow(102,85,0,41,green,true)}
    {label(197,73,'First centre')}{label(158,111,'50 µm',green)}
    {label(204,158,'Wall · friction speed 0.02 m/s')}
    {label(200,197,'Typical first-cell y⁺ · logarithmic scale')}
    {line('M42 237H357')}{line('M230 237H357',blue,10)}
    {repeat(4,i=>{const v=[1,10,30,300][i],x=42+315*Math.log10(v)/Math.log10(300);
      return <>{line('M'+x+' 229v17')}{label(x,267,v)}</>;})}
    {dot(42,237,green,7)}{label(80,294,'Resolve wall',green)}{label(291,294,'Wall function',blue)}
  </>, 'Scale the first sample with wall shear', 'Friction speed is a scale derived from wall stress. Multiply 0.00005 m by 0.02 m/s and divide by kinematic viscosity 0.000001 m²/s. The dimensionless distance y⁺ is 1. The band from 30 to 300 is typical of standard wall functions. Check the specific model.'],
  'transport-case-briefing': [225,Pulse,'One second moves the pulse one metre', 'At 1 m/s with no spreading the two edges move from 0.8 and 1.6 m to 1.8 and 2.6 m. The exact pulse keeps its 0.8 m width and 1 kg/m³ height.'],
  'blur-bars': [187, () => <>
    {repeat(2,i=><g transform={'translate('+(31+i*207)+' 0)'}>
      {label(65,22,i?'After':'Before')}
      {repeat(2,j=>{const v=i?.5:1-j;return <>
        {box(65*j,46,65,96,axis,'none')}{v>0&&box(j*65,142-96*v,65,96*v,blue)}
        {label(32+j*65,168,v)}
      </>})}
    </g>)}{arrow(176,94,46)}
  </>, 'The total stays the same as the peak falls', 'For equal cells of one cubic metre, concentrations of 1 and 0 kg/m³ hold 1 kg. Redistributing to 0.5 and 0.5 kg/m³ keeps 1 kg but halves the peak.'],
  'cell-step': [159, () => <>
    {repeat(3,i=>box(20+i*120,53,120,57,blue))}{arrow(140,81,60,0,green)}{dot(200,81,green)}
    {label(170,34,'Travel · 0.05 m',green)}{arrow(140,124,120,0,axis,true)}{label(200,151,'Cell · 0.10 m')}
  </>, 'A half-cell journey', 'In 0.05 s at 1 m/s the dye travels 0.05 m. Divide by 0.10 m to get a Courant number of 0.5.'],
  'upwind-pair': [207, () => <>
    {box(48,14,144,46,axis)}{box(192,14,144,46,blue)}
    {label(120,43,'Upstream 0')}{label(264,43,'Old value 1')}
    {line('M39 154H361')}{repeat(2,i=><>
      {box(78+i*180,i?154:104,70,i?20:50,i?amber:green)}
      {label(113+i*180,i?139:95,i?'−0.2':'0.5')}{label(113+i*180,198,i?'C = 1.2':'C = 0.5')}
    </>)}
  </>, 'One step can give a negative concentration', 'Values are in kg/m³. Add C times (0 − 1) to the old value 1. At C = 0.5 the result lies between neighbours. At 1.2 it falls below zero.'],
  'shift-overlay': [225, ()=><Pulse computed />,'A rounded pulse despite zero physical spreading', 'After 20 upwind steps at Courant number 0.5 on 40 cells, the peak is about 0.922 kg/m³. The exact 0.8 m pulse still reaches 1 kg/m³ at the same time of 1 s.'],
  'diffusion-grid': [183, () => <>
    {repeat(2,i=><g transform={'translate(0 '+i*84+')'}>
      {repeat(4*(i+1),j=>box(21+j*40/(i+1),16,40/(i+1),34,blue))}
      {label(100,75,i?'0.05 m cells':'0.10 m cells')}{box(210,21,160/(i+1),22,green)}
      {label(287,74,(i?'0.0125':'0.025')+' m²/s',green)}
    </g>)}
  </>, 'Finer cells reduce artificial spreading', 'For upwind at 1 m/s and Courant number 0.5, multiply cell width by 1 × (1 − 0.5) / 2. Halving the width halves the numerical diffusivity.'],
  'pulse-extremes': [330, () => <>
    {label(18,22,'Concentration (kg/m³)',ink,'start')}
    {line('M46 41V246H368')}{repeat(3,i=><>
      {line('M46 '+(65+80*i)+'h322',axis,1,'4 5')}{label(28,71+i*80,2-2*i)}
    </>)}
    {['centred','laxWendroff','exact'].map((scheme,i)=>{
      const values = scheme === 'exact' ? transportPulse('upwind',40,.5,20).exact : transportPulse(scheme,40,.5,20).computed;
      const colour=[amber,violet,green][i], dash=[null,'6 4','2 4'][i];
      return <g key={scheme}>
        {line('M'+values.map((v,j)=>(46+8*j)+' '+(145-40*v)+'H'+(54+8*j)).join('L'),colour,2.5,dash)}
        {line('M'+[10,135,292][i]+' 307h23',colour,3,dash)}
        {label([39,165,323][i],313,['Centred','Lax–Wendroff','Exact'][i],colour,'start')}
      </g>;
    })}
    {repeat(5,i=>label(46+80*i,267,i))}{label(201,287,'Distance (m)')}
  </>, 'Equal mass can hide a growing oscillation', 'At C = 0.5 after 20 steps on 40 cells, the centred calculation ranges from −2.42 to 2.38 kg/m³. Lax–Wendroff ranges from −0.19 to 1.19 kg/m³. The exact pulse stays between zero and one. All three contain 0.8 kg.'],
  'probe-time': [311, ProbeHistory, 'Read one probe as time passes', 'The horizontal axis now measures seconds at Probe B, 5 m downstream. The previous graph showed distance at 20 s. For U = 0.25 m/s and dispersion 0.010 m²/s, the peak comes at 19.8 s and the concentration-weighted mean at 20.3 s. First arrival here means reaching 10% of the peak.'],
  'probe-distance': [181, () => <>
    {box(20,54,360,72,blue)}{line('M56 33V93M344 33V93',axis,5)}
    {dot(56,93,green)}{dot(344,93,green)}{label(56,23,'Probe A')}{label(344,23,'Probe B')}
    {arrow(128,99,144)}{label(200,81,'0.25 m/s')}{arrow(56,146,288,0,axis,true)}{label(200,174,'5 m')}
  </>, 'Use the mean speed for a first estimate', 'The travel scale is 5 / 0.25 = 20 seconds. Spreading means the peak at the second probe can arrive at a different time.'],
  'pulse-width': [237,Plume,'Separate the distance travelled from the spread', 'With dispersion 0.01 m²/s the centre travels 5 m in 20 s. One standard deviation is the square root of 2 × 0.01 × 20, about 0.632 m. The shaded interval extends that far to each side. Density is the fraction of dye per metre.'],
};
