import React from 'react';
import { traceHeights } from '../labs/flow-models.js';
import { Slot } from './comparisons.jsx';
import { label, line, arrow, dot, box, curve, repeat, blue, green, violet, amber, axis, ink, Pipe } from './parts.jsx';

function Plates({ forces = false }) {
  return <>
    {box(45, 54, 254, 128, blue)}{line('M32 54H312M32 182H312',axis,6)}
    {label(170, 24, 'Moving plate · 0.05 m/s')}
    {line('M70 179L236 58',green,2,'4 4')}
    {repeat(6, i => arrow(70, 179-i*24, i*33))}
    {arrow(330, 54, 0, 128, axis, true)}{label(365, 123, '1 mm')}
    {label(170, 212, 'Fixed plate · 0 m/s')}
    {forces && <>{arrow(122, 45, 98, 0, amber)}{arrow(220, 191, -98, 0, amber)}{label(262, 107, '0.05 Pa',amber)}</>}
  </>;
}

function Bend({ force = false }) {
  return <>
    {line('M42 123H180Q215 123 215 88V42H287V88Q287 195 180 195H42Z',blue,2,null,blue)}
    {force && line('M70 110V208M202 65H300',axis,2,'6 4')}
    {arrow(70,159,86)}{arrow(251,135,0,-86)}
    {label(force ? 81 : 94,force ? 100 : 95,force?'2 m/s along x':'Inlet · 0.2 kg/s')}
    {label(251,25,force?'2 m/s along y':'Outlet · 0.2 kg/s')}
    {force ? <>{label(200,223,'Seen from above')}{arrow(196,151,-80,-80,amber)}{label(115,51,'Force on water',amber)}</> :
      <>{line('M70 117H178Q209 117 209 87V65H293V88Q293 201 180 201H70Z',green,2,'5 5')}
        {label(195,228,'Boundary around the water',green)}</>}
  </>;
}

export default {
  'station-questions': [332, () => <>
    {label(200,23,'How much pressure is lost?')}
    {box(45,62,310,27,blue)}{line('M100 62V41M300 62V41')}{dot(100,41,green)}{dot(300,41,green)}
    {arrow(140,76,113)}{label(68,47,'A')}{label(332,47,'B')}
    {label(200,123,'How does the water turn?')}
    <circle cx="200" cy="183" r="29" stroke={axis} fill="none" strokeWidth="3"/>
    {repeat(2,i=><g transform={i?'translate(0 366) scale(1 -1)':undefined}>
      {line('M40 173H111C158 173 155 142 200 142S245 173 289 173',blue)}
      {arrow(289,173,67)}
    </g>)}
    {label(200,252,'When does the dye arrive?')}
    {box(45,275,310,44,blue)}
    <ellipse cx="85" cy="297" rx="27" ry="16" fill={violet} opacity=".16"/>
    {repeat(30,i=>{
      const radius = Math.sqrt((i+.5)/30);
      const angle = i*Math.PI*(3-Math.sqrt(5));
      return dot(85+25*radius*Math.cos(angle),297+14*radius*Math.sin(angle),violet,2.4);
    })}
    {arrow(144,297,74)}{line('M322 261V296',axis,4)}{dot(322,296,green)}{label(278,301,'Probe')}
  </>, 'Three questions at the water station', 'The taps compare pressures. The lines round the housing show flow direction. The downstream probe records the passage of a dye patch.'],
  'pressure-zeros': [291, () => <>
    {label(100,23,'Gauge (Pa)')}{label(302,23,'Absolute (Pa)')}
    {line('M146 41V124l-6 4 12 5 -6 4V185M254 41V124l-6 4 12 5 -6 4V204l-6 4 12 5 -6 4V260')}
    {repeat(3,i=>{
      const y=[56,107,182][i];
      return <>{line('M137 '+y+'H263',i===2?axis:blue,2,'4 4')}
        {label(113,y+5,[180,160,0][i],ink,'end')}{label(288,y+5,['101,180','101,160','101,000'][i],ink,'start')}</>;
    })}
    {arrow(169,56,0,51,green,true)}{label(215,87,'20 Pa',green)}
    {label(200,163,'Room air')}{label(137,226,'Scale breaks here')}{line('M214 221L244 212')}
    {label(194,264,'Vacuum')}{line('M245 259H263')}{label(291,264,'0')}
  </>, 'Two zeros give the same pressure drop', 'Take room air as 101,000 Pa absolute. Add that value to both gauge readings. The difference stays 20 Pa. The zigzags skip long intervals down to room air and then vacuum.'],
  'slip-wall': [245, () => <>
    {repeat(2,i=><g transform={'translate('+i*200+' 0)'}>
      {label(100,24,i?'Navier–Stokes':'Euler')}
      {line('M16 179H184',axis,5)}
      {repeat(6,j=>arrow(46,175-25*j,i?111*Math.sin(j*Math.PI/10):111))}
      {label(100,212,i?'Stops at the wall':'Slides along the wall')}
    </g>)}
  </>, 'Equal outer speeds, different wall speeds', 'In this example the ideal Euler flow slips past the wall. With viscosity and a no-slip condition, the water touching the fixed wall stops. The viscous profile is schematic.'],
  'flow-case-briefing': [198, () => <Pipe a="A · 30 Pa" b="B · 10.8 Pa" />, 'Two gauge readings at the same instant',
    'Suppose both gauges use room air as zero. Across the marked 3 m, subtract B from A. The pressure falls by 30 − 10.8 = 19.2 pascals (Pa). One tap alone cannot give the drop.'],
  'reading-origin': [168, () => <>
    {line('M44 84H364')}{repeat(5,i=><>{line('M'+(44+i*80)+' 79v12')}{label(44+i*80,113,18+i)}</>)}
    {line('M140 46V84',blue)}{dot(140,84)}{label(140,30,'Calculated 19.2 Pa',blue)}
    {box(199,79,10,10,green)}{line('M204 79V58H267',green)}{label(298,50,'Measured 20 Pa',green)}
    {label(201,150,'Pressure drop (Pa)')}
  </>, 'Two kinds of evidence on one scale', 'Imagine a gauge test gives 20 Pa across the same span. The calculation is 0.8 Pa lower. Keep the origin of each number when deciding whether the gap matters.'],
  'patch-zoom': [210, () => <>
    {box(21,39,140,140,blue)}{box(105,95,14,14,green)}
    {line('M119 95L237 39M119 109L237 179',green,2,'5 5')}{box(237,39,140,140,green)}
    {repeat(56,i=>dot(247+i%7*20+4*Math.sin(2*i),49+Math.floor(i/7)*17+3*Math.cos(i),green,3))}
    {label(91,26,'10 mm square')}{label(307,26,'0.01 mm cube')}{label(307,202,'Not to scale')}
  </>, 'One local reading averages many particles', 'A 0.01 mm cube of water holds about 33 million million molecules. Its side is only a thousandth of the tube width. Each dot stands for many molecules. A useful patch still fits inside the region where conditions barely change.'],
  'shear-layer': [226, Plates, 'A speed difference across a thin film', 'Assume a straight speed ramp. Dividing 0.05 m/s by 0.001 m gives 50 per second. With viscosity 0.001 Pa·s, the sliding stress is 0.001 × 50 = 0.05 Pa.'],
  'probe-parcel': [182, () => <>
    {box(16,57,368,78,blue)}{line('M65 30V84',axis,5)}{dot(65,84,green)}{label(76,21,'Fixed probe')}
    {dot(65,110)}{arrow(78,110,235)}{dot(330,110)}{label(330,88,'Parcel')}
    {label(65,162,'0 s')}{label(200,94,'1 m/s')}{label(330,162,'2 s')}
  </>, 'A probe stays while the parcel travels', 'In uniform flow the parcel travels 1 m/s × 2 s = 2 m. The fixed probe can record successive parcels passing the same place.'],
  'three-paths': [257, () => <>
    {line('M42 35V211H263M147 35V211',axis,1.6,'5 4')}
    {line('M42 35V211H263')}{label(16,20,'Height (m)',ink,'start')}
    {repeat(3,i=>{
      const color=[green,'var(--chart-primary)',violet][i], y=211-85*traceHeights(2,.5,1)[i];
      return <>
        {line(curve(50,t=>[42+210*t,211-85*traceHeights(2,.5,2*t)[i]]),color,3,[null,'7 4','2 5'][i])}
        {dot(147,y,color)}{line('M147 '+y+'H259',color,1.3,'3 5')}
        {label(267,y+5,['Streamline 1','Pathline 0.25','Streakline 0.75'][i],color,'start')}
      </>;
    })}
    {label(42,232,'0')}{label(147,232,'1')}{label(252,232,'2')}{label(320,251,'Distance (m)')}
  </>, 'Three answers at one metre downstream', 'At 2 s with vertical acceleration 0.5 m/s², the snapshot slope is 1. The first parcel had risen 0.25 m at this cut. The parcel here now rose 0.75 m because it left later.'],
  'steady-taps': [198, () => <>
    {line('M15 32H50L278 56H385V128H278L50 152H15Z',blue,2,null,blue)}
    {repeat(2,i=><>{dot(67+i*211,92,green)}{arrow(67+i*211,92,60+40*i)}{label(92+i*212,21,i?'1.0 m/s':'0.6 m/s')}</>)}
    {arrow(67,169,211,0,axis,true)}{label(172,189,'1 m')}
  </>, 'Two fixed speed probes in steady flow', 'Suppose speed increases linearly between these points. The slope is (1.0 − 0.6) / 1 = 0.4 per second. Neither reading changes over time. The channel shape is schematic.'],
  'parcel-rate': [208, () => <>
    {label(15,22,'Speed (m/s)',ink,'start')}{line('M80 37V138l-5 3 10 3 -5 3V148H374')}
    {line('M80 134L335 49',blue,3)}{line('M80 49H335V148',green,2,'5 5')}
    {dot(80,134)}{dot(335,49)}{label(44,139,'0.600')}{label(44,54,'0.624')}
    {label(80,171,'0')}{label(335,171,'0.06')}{label(224,199,'Distance (m)')}
  </>, 'Turn a spatial slope into an acceleration', 'At 0.60 m/s the parcel covers about 0.06 m in 0.1 s. Its estimated gain is 0.4 × 0.06 = 0.024 m/s. The instantaneous acceleration at entry is 0.60 × 0.4 = 0.24 m/s². The estimate is about 2% low because the parcel speeds up during the 0.1 s. The speed axis starts near 0.60 m/s.'],
  'balance-case-briefing': [241,Bend,'Cut the stream where it enters and leaves', 'The dashed boundary encloses the bend. The water stored inside changes at 0.2 − 0.2 = 0 kg/s, even though its direction changes.'],
  'face-sign': [190, () => <>
    {box(99,42,202,97,blue)}{arrow(99,64,-70,0,amber)}{arrow(301,64,70,0,amber)}
    {arrow(29,112,108)}{arrow(263,112,108)}{label(200,68,'Outward normals',amber)}
    {label(200,117,'Flow',blue)}{label(91,168,'−0.2 kg/s')}{label(309,168,'+0.2 kg/s')}
  </>, 'Use an outward arrow at each face', 'A normal points straight out of a face. Inflow opposes the left normal and counts as negative. Outflow follows the right normal and counts as positive.'],
  'nozzle-sections': [237,Slot,'The same volume crosses both sections', 'At the inlet, 0.002 m² × 0.30 m/s gives 0.0006 m³/s. Divide by the exit area of 0.001 m² to get 0.60 m/s. In a slot of constant depth, half the height gives half the area.'],
  'tiny-cell': [159, () => <>
    {box(157,16,84,116,green)}{arrow(20,73,150)}{arrow(230,73,145)}
    {label(83,48,'0.60 kg/s')}{label(312,48,'0.58 kg/s')}{label(200,99,'+0.02',green)}{label(200,121,'kg/s',green)}
  </>, 'A small mismatch changes storage', 'This example allows storage. Each second 0.60 − 0.58 = 0.02 kg accumulates. A fixed cell full of constant-density water would need balanced flows.'],
  'bend-turn': [237, () => <Bend force />, 'The speed stays the same as the arrow turns', 'At 0.2 kg/s the change from (2, 0) to (0, 2) m/s requires a net force on the water of (−0.4, +0.4) N. The water pushes back. Account for pressure at the cuts before finding the wall load.'],
  'speed-pressure': [164, () => <>
    {line('M18 29H122L237 57H382V113H237L122 141H18Z',blue,2,null,blue)}
    {arrow(39,87,55)}{arrow(248,87,110)}{label(78,66,'0.30 m/s')}{label(305,34,'0.60 m/s')}
    {label(271,147,'135 Pa lower',green)}
  </>, 'In an ideal level nozzle, faster flow has lower pressure', 'Take steady water at 1000 kg/m³ along one streamline. With no shaft work or losses, the pressure drop is 500 × (0.60² − 0.30²) = 135 Pa. Losses would increase the required drop.'],
  'shear-stress': [226, () => <Plates forces />, 'The plates pull the water in opposite directions', 'The constant slope is 0.05 / 0.001 = 50 per second. With viscosity 0.001 Pa·s, each plate exerts a shear stress of 0.05 Pa. The two actions balance.'],
  'volume-force': [180, () => <>
    {box(25,53,350,74,blue)}{arrow(102,74,196)}{arrow(298,106,-196,0,amber)}
    {label(200,31,'Pressure push · 6.4 N/m³',blue)}{label(200,161,'Viscous resistance · 6.4 N/m³',amber)}
  </>, 'A falling pressure can sustain steady motion', 'A 19.2 Pa drop over 3 m pushes downstream at 6.4 N per cubic metre. Equal resistance leaves zero net force and zero acceleration.'],
};
