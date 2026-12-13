import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { AngleArc, Arrow, Dimension, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

function Label(props) {
  return <HaloLabel size={15.5} {...props} />;
}

function Origins() {
  // Top view of the lesson's example. The shared vertical coordinate is 1 m.
  return <>
    <path d="M36 54V125H336 M236 54V125" stroke={c.muted} strokeWidth="1.5" fill="none" />
    <path d="M316 85V125H36Z" stroke={c.grid} fill={c.primary} fillOpacity=".07" strokeDasharray="3 4" />
    <Arrow x1={36} y1={125} x2={316} y2={85} width={2.8} head={10} />
    <Arrow x1={236} y1={125} x2={316} y2={85} color={c.secondary} dashed="6 4" width={2.8} head={10} />
    <circle cx="36" cy="125" r="4" fill={c.primary} />
    <rect x="232" y="121" width="8" height="8" fill={c.secondary} />
    <circle cx="316" cy="85" r="5" fill={c.accent} />
    <Dimension x1={36} y1={125} x2={236} y2={125} label="10 m" offset={36} size={15} />
    <Dimension x1={236} y1={125} x2={316} y2={125} label="4 m" offset={36} size={15} />
    <Label x={36} y={41} fill={c.primary}>Site</Label>
    <Label x={236} y={41} fill={c.secondary}>Mast</Label>
    <Label x={310} y={69}>Valve</Label>
    <Label x={123} y={73}>2 m north</Label>
    <path d="M164 68H199L214 85H304" stroke={c.muted} strokeDasharray="3 3" fill="none" />
    <Label x={180} y={196}>East offset from each origin</Label>
  </>;
}

function Bases() {
  return <>
    <Arrow x1={134} y1={150} x2={324} y2={150} head={10} />
    <Arrow x1={134} y1={150} x2={134} y2={20} head={10} />
    <Arrow x1={134} y1={150} x2={24} y2={150} color={c.secondary} dashed="6 3" width={3} head={10} />
    <Arrow x1={134} y1={150} x2={134} y2={54} color={c.secondary} dashed="6 3" width={3} head={10} />
    <AngleArc cx={134} cy={150} r={53} startDeg={-180} endDeg={-90} color={c.secondary} />
    <Label x={79} y={101} fill={c.secondary}>90°</Label>
    <path d="M134 150V90H254V150Z" fill={c.accent} fillOpacity=".09" stroke={c.muted} strokeDasharray="3 4" />
    <Arrow x1={134} y1={150} x2={254} y2={90} color={c.accent} width={3} head={12} />
    <Label x={164} y={24} fill={c.primary}>+y A</Label>
    <Label x={101} y={53} fill={c.secondary}>+x B</Label>
    <Label x={309} y={173} fill={c.primary}>+x A</Label>
    <Label x={40} y={173} fill={c.secondary}>+y B</Label>
    <Label x={273} y={72}>Fixed arrow</Label>
    <Label x={180} y={200}>A (2, 1) m → B (1, −2) m</Label>
  </>;
}

function Chain() {
  return <>
    <Label x={180} y={30} fill={c.secondary}>Composed transform</Label>
    <path d="M50 86V57H310V68" stroke={c.secondary} strokeWidth="2.5" strokeDasharray="6 4" fill="none" />
    <Arrow x1={310} y1={68} x2={310} y2={88} color={c.secondary} head={10} />
    {[['Sensor C', '(0, 0)'], ['Body B', '(1, 0)'], ['World A', '(5, 1)']].map(([name, point], i) => {
      const x = 50 + 130 * i;
      return <g key={name}>
        <rect x={x - 44} y="89" rx="8" width="88" height="61" fill={c.primary} fillOpacity=".07" stroke={c.primary} strokeWidth="1.5" />
        <Label x={x} y={112}>{name}</Label>
        <Label x={x} y={136} mono>{point}</Label>
        {i !== 2 && <Arrow x1={x + 44} y1={119} x2={x + 86} y2={119} head={10} />}
      </g>;
    })}
    <Label x={180} y={179}>Read the sensor origin in each frame</Label>
    <Label x={180} y={200} fill={c.muted}>Horizontal coordinates in metres</Label>
  </>;
}

function AxisAngle() {
  return <>
    <ellipse cx="166" cy="88" rx="104" ry="39" fill={c.primary} fillOpacity=".07"
      stroke={c.muted} strokeWidth="1.5" strokeDasharray="4 4" />
    <Arrow x1={166} y1={185} x2={166} y2={13} color={c.muted} />
    <Arrow x1={166} y1={185} x2={166} y2={88} color={c.accent} width={3} head={11} />
    <path d="M270 88A104 39 0 0 0 114 54.2" stroke={c.secondary} fill="none" strokeWidth="3" />
    <path d="M166 88H270 M166 88L114 54.2" stroke={c.muted} strokeWidth="1.5" fill="none" />
    <Arrow x1={166} y1={185} x2={270} y2={88} width={3} head={11} />
    <Arrow x1={166} y1={185} x2={114} y2={54.2} color={c.secondary} dashed="7 4" width={3} head={11} />
    <Label x={197} y={23}>Axis</Label>
    <Label x={306} y={93} fill={c.primary}>Before</Label>
    <Label x={93} y={39} fill={c.secondary}>After</Label>
    <Label x={77} y={160}>Fixed part</Label>
    <path d="M119 155H160" stroke={c.accent} strokeWidth="2" />
  </>;
}

function Latitudes() {
  // At parameter angle 60°, the normal is proportional to (cos t / a, sin t / b).
  const a = 102;
  const b = 67;
  const px = 122 + a / 2;
  const py = 123 - b * Math.sqrt(3) / 2;
  const foot = px - b * b / (2 * a);
  const end = px + (px - foot) * 0.7;
  return <>
    <ellipse cx="122" cy="123" rx={a} ry={b} stroke={c.muted} fill={c.primary} fillOpacity=".07" strokeWidth="1.6" />
    <path d="M12 123H335 M122 199V31" stroke={c.muted} fill="none" strokeWidth="1.5" />
    <path d={`M122 123L${px} ${py}`} stroke={c.secondary} strokeWidth="3" strokeDasharray="6 3" />
    <path d={`M${foot} 123L${end} ${py - (123 - py) * 0.7}`} stroke={c.primary} strokeWidth="2.5" />
    <AngleArc cx={122} cy={123} r={20} startDeg={-Math.atan2(123 - py, px - 122) * 180 / Math.PI} endDeg={0} color={c.secondary} />
    <AngleArc cx={foot} cy={123} r={27} startDeg={-Math.atan2(123 - py, px - foot) * 180 / Math.PI} endDeg={0} color={c.primary} />
    <circle cx={px} cy={py} r="4" fill={c.accent} />
    <circle cx="122" cy="123" r="3" fill={c.ink} />
    <Label x={211} y={32} anchor="start" fill={c.primary}>Surface normal</Label>
    <Label x={239} y={72} anchor="start">Station</Label>
    <path d="M180 65H232" stroke={c.muted} strokeDasharray="3 3" />
    <Label x={80} y={95} fill={c.secondary}>Radius</Label>
    <path d="M109 90H145" stroke={c.secondary} strokeDasharray="4 3" />
    <Label x={122} y={148}>Centre</Label>
    <Label x={284} y={113}>Equator</Label>
  </>;
}

const figures = {
  'coordinates-and-frames': {
    title: 'Two origins, one valve',
    caption: 'In this plan view the valve is 14 m east of the site origin and 4 m east of the mast. Its 2 m north offset and 1 m height stay the same because the axes are parallel and only the east origin changes.',
    Drawing: Origins,
  },
  'basis-and-rotation': {
    title: 'One arrow read in two bases',
    caption: 'B turns 90° anticlockwise from A. Its +x axis points along A’s +y axis, and its +y points left. The same rightward 2 m component therefore reads −2 m on B’s y axis.',
    Drawing: Bases,
  },
  'homogeneous-transforms': {
    title: 'Follow the transform path',
    caption: 'C’s origin is 1 m along B’s x axis. Turning that offset +90° and adding (5, 0) m gives (5, 1) m in A. The dashed path combines both steps.',
    Drawing: Chain,
  },
  'axis-angle': {
    title: 'Turn the perpendicular component',
    caption: 'The part parallel to the axis stays fixed. The perpendicular part sweeps out the circular arc from the solid arrow to the dashed one. The circle appears elliptical in this view.',
    Drawing: AxisAngle,
  },
  'geodetic-and-ecef': {
    title: 'Two ways to measure latitude',
    caption: 'Measure both angles from the equator. The solid surface normal gives geodetic latitude, while the dashed radius gives geocentric latitude. Flattening is exaggerated to show the difference.',
    Drawing: Latitudes,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const { title, caption, Drawing } = figure;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox="0 0 360 216"><Drawing /></StaticFigure>;
}
