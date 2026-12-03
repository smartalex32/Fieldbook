import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

function Mark({ x, y, label, tone = color.lime, dx = 8, dy = -8 }) {
  return <g>
    <circle cx={x} cy={y} r="4" fill={tone} />
    <text x={x + dx} y={y + dy} fill="var(--text)" fontSize="13">{label}</text>
  </g>;
}

const figures = {
  'coordinates-and-frames': {
    title: 'Two origins, one valve',
    caption: 'The station survey and mast axes are aligned. A change in origin changes the coordinates of the physical valve.',
    drawing: <>
      <path d="M42 145H320 M42 145V38 M165 145V75" fill="none" stroke={color.muted} strokeWidth="1.5" />
      <path d="M42 145L281 61 M165 145L281 61" fill="none" stroke={color.lime} strokeWidth="2" />
      <path d="M165 145L281 61" fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="7 4" />
      <Mark x={42} y={145} label="Site origin" dx={-11} dy={24} />
      <Mark x={165} y={145} label="Mast origin" dx={-27} dy={24} tone={color.teal} />
      <Mark x={281} y={61} label="Valve" />
    </>,
  },
  'basis-and-rotation': {
    title: 'One arrow read in two bases',
    caption: 'The solid A axes and dashed B axes share an origin. With B turned 90° from A, the same arrow has a negative component along the positive B y direction.',
    drawing: <>
      <path d="M162 144H296 M162 144V33" fill="none" stroke={color.lime} strokeWidth="2" />
      <path d="M162 144H53 M162 144V58" fill="none" stroke={color.teal} strokeWidth="3" strokeDasharray="6 4" />
      <line x1="162" y1="144" x2="250" y2="82" stroke={color.amber} strokeWidth="2.5" />
      <Mark x={296} y={144} label="+x A" />
      <Mark x={162} y={33} label="+y A" />
      <Mark x={53} y={144} label="+y B" dx={-16} tone={color.teal} />
      <Mark x={162} y={58} label="+x B" tone={color.teal} />
      <Mark x={250} y={82} label="Arrow tip" tone={color.amber} />
    </>,
  },
  'homogeneous-transforms': {
    title: 'Follow the transform path',
    caption: 'A sensor point goes to the body frame first. The body-to-world edge then acts on that result. The dashed path represents the single composed transform.',
    drawing: <>
      <path d="M62 108H166M173 108H284 M156 102L166 108L156 114 M274 102L284 108L274 114" fill="none" stroke={color.lime} strokeWidth="2" />
      <path d="M62 88Q172 -2 284 88 M274 83L284 88L281 77" fill="none" stroke={color.teal} strokeWidth="2" strokeDasharray="5 3" />
      <Mark x={62} y={108} label="Sensor C" dx={-25} dy={26} />
      <Mark x={173} y={108} label="Body B" dx={-20} dy={26} />
      <Mark x={284} y={108} label="World A" dx={-25} dy={26} />
    </>,
  },
  'axis-angle': {
    title: 'Turn the perpendicular component',
    caption: 'The axis-aligned part remains fixed. The perpendicular component rotates in the plane through its tip, producing the new vector.',
    drawing: <>
      <ellipse cx="163" cy="84" rx="92" ry="36" fill="none" stroke={color.muted} strokeDasharray="4 4" />
      <path d="M163 165V24" stroke={color.muted} strokeWidth="2" />
      <path d="M163 158L255 84 M163 84H255" stroke={color.lime} strokeWidth="2" fill="none" />
      <path d="M163 158L111 54 M163 84L111 54" stroke={color.teal} strokeWidth="2" strokeDasharray="6 3" fill="none" />
      <Mark x={163} y={24} label="Axis" />
      <Mark x={255} y={84} label="Before" />
      <Mark x={111} y={54} label="After" tone={color.teal} dx={-38} />
    </>,
  },
  'geodetic-and-ecef': {
    title: 'Two ways to measure latitude',
    caption: 'The solid normal defines geodetic latitude. The dashed radius line defines geocentric latitude. Flattening is exaggerated to show the difference.',
    drawing: <>
      <ellipse cx="124" cy="109" rx="94" ry="60" stroke={color.muted} fill="none" strokeWidth="2" />
      <path d="M30 109H275 M124 169V39" stroke={color.muted} fill="none" strokeWidth="1.5" />
      <path d="M124 109L178 60" stroke={color.teal} strokeWidth="2.5" strokeDasharray="6 3" />
      <path d="M165 109L191 31" stroke={color.lime} strokeWidth="2.5" />
      <Mark x={178} y={60} label="Surface point" />
      <text x="196" y="32" fill="var(--text)" fontSize="13">Ellipsoid normal</text>
      <text x="111" y="137" fill="var(--text)" fontSize="13">Centre</text>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox="0 0 345 190">{figure.drawing}</StaticFigure>;
}
