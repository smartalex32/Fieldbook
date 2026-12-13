import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';
import './illustrations.css';

const axis = c.axis;
const blue = c.primary;
const teal = c.secondary;
const violet = c.violet;
const orange = c.warning;
const rose = c.danger;
const LABEL_SIZE = 22;

function DiagramMarker({ x, y, number }) {
  return <g aria-hidden="true">
    <circle cx={x} cy={y} r="23" fill="var(--surface)" stroke={axis} strokeWidth="2" />
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--text)" fontSize="40">{number}</text>
  </g>;
}

function Sketch({ d, color = axis, dash, width = 2.4, fill = 'none', opacity }) {
  return <path d={d} fill={fill} fillOpacity={opacity} stroke={color} strokeWidth={width} strokeDasharray={dash}
    strokeLinecap="round" strokeLinejoin="round" />;
}

function Box({ x, y, width, height, color = axis, dash, tint }) {
  return <g>
    <rect x={x} y={y} width={width} height={height} rx="6" stroke={color} strokeWidth="2" strokeDasharray={dash} fill="var(--surface)" />
    {tint && <rect x={x} y={y} width={width} height={height} rx="6" fill={color} fillOpacity="0.1" />}
  </g>;
}

/** Arrow set across a duct: lengths follow shape(f) for f from −1 (lower wall) to 1 (upper wall). */
function Profile({ x, top, bottom, reach, shape, color = teal, count = 9, width = 1.6 }) {
  const mid = (top + bottom) / 2;
  const half = (bottom - top) / 2;
  const rows = Array.from({ length: count }, (_, i) => -0.9 + 1.8 * i / (count - 1));
  const envelope = Array.from({ length: 31 }, (_, i) => -1 + 2 * i / 30)
    .map(f => `${(x + reach * shape(f)).toFixed(1)},${(mid + f * half).toFixed(1)}`).join(' ');
  return <g>
    <path d={`M${x} ${top}V${bottom}`} stroke={axis} strokeWidth="1.2" strokeDasharray="2 3" />
    {rows.map(f => reach * shape(f) > 6 && <Arrow key={f} x1={x} y1={mid + f * half} x2={x + reach * shape(f)} y2={mid + f * half}
      color={color} width={width} head={6} />)}
    <polyline points={envelope} fill="none" stroke={color} strokeWidth="1.8" />
  </g>;
}

const parabola = f => 1 - f * f;
const blunt = f => Math.max(0, 1 - Math.abs(f)) ** 0.3;

const figures = {
  'flow-case-briefing': {
    title: 'Three flow questions at one station',
    caption: 'Schematic. Fixed taps measure the pressure difference in the tube: the upstream water column stands higher. The housing turns the surrounding water, which speeds up around its sides. Downstream probes watch the tracer pulse reach successive positions, later and more spread out.',
    labels: [
      [98, 210, 'Pipe taps'],
      [280, 210, 'Housing'],
      [462, 210, 'Tracer probes'],
    ],
    drawing: <>
      <rect x="22" y="104" width="152" height="52" fill={blue} fillOpacity="0.08" />
      <Sketch d="M22 104H174 M22 156H174" />
      {[[58, 44], [138, 66]].map(([x, head]) => <g key={x}>
        <rect x={x - 6} y="30" width="12" height="74" fill="var(--surface)" stroke={axis} strokeWidth="1.6" />
        <rect x={x - 4.5} y={head} width="9" height={104 - head} fill={blue} fillOpacity="0.35" />
        <Sketch d={`M${x - 9} ${head}h18`} color={blue} width={2.2} />
      </g>)}
      <Arrow x1={110} y1={66} x2={110} y2={44} color={orange} width={1.8} head={6} doubleEnded />
      <Profile x={76} top={108} bottom={152} reach={56} shape={parabola} />
      <circle cx="280" cy="128" r="26" fill="var(--surface)" stroke={axis} strokeWidth="2.4" />
      {[[34, 16], [58, 9], [84, 5]].flatMap(([d, bump]) => [-1, 1].map(sign => <path key={d + ':' + sign}
        d={`M196 ${128 + sign * d}C240 ${128 + sign * d} 250 ${128 + sign * (d + bump)} 280 ${128 + sign * (d + bump)}S320 ${128 + sign * d} 364 ${128 + sign * d}`}
        fill="none" stroke={blue} strokeWidth="1.8" strokeOpacity={d === 34 ? 1 : 0.6} />))}
      <Sketch d="M196 128H252 M308 128H364" color={blue} width={1.8} />
      <Arrow x1={256} y1={77} x2={308} y2={77} color={rose} width={2.6} head={8} />
      <Sketch d="M386 104H540 M386 156H540" />
      <rect x="386" y="104" width="154" height="52" fill={blue} fillOpacity="0.06" />
      <Sketch d="M392 152q12 0 18 -26t18 26" color={violet} width={2.2} fill={violet} opacity="0.18" />
      {[[452, 0], [512, 1]].map(([x, i]) => <g key={x}>
        <Sketch d={`M${x} 100V160`} color={teal} dash="6 4" />
        <circle cx={x} cy="130" r="5" fill={teal} />
        <Sketch d={`M${x - 28} 82H${x + 22} M${x - 28} 82V40`} width={1.4} />
        <Sketch d={i === 0 ? `M${x - 28} 80q14 0 20 -32t18 32h12` : `M${x - 28} 81q20 0 28 -22t24 22`} color={violet} width={2} />
      </g>)}
    </>,
  },
  'balance-case-briefing': {
    title: 'Control surfaces around a horizontal bend',
    caption: 'Schematic viewed from above. Fluid enters from the left and exits at the top. The dashed region marks the control volume. Inlet and outlet pressure push inwards on its cut faces. The wall force on the fluid is whatever is needed to turn the momentum, even though the mass flow stays steady.',
    labels: [
      [64, 98, 'Inlet'],
      [436, 34, 'Outlet'],
      [436, 210, 'Control surface'],
      [196, 34, 'Wall force on fluid'],
    ],
    drawing: <>
      <path d="M22 112H262Q300 112 300 74V20 M22 164H264Q356 164 356 74V20" fill="none" stroke={axis} strokeWidth="3" />
      <path d="M22 112H262Q300 112 300 74V20H356V74Q356 164 264 164H22Z" fill={blue} fillOpacity="0.08" />
      <Sketch d="M104 66H404V186H104Z" color={teal} dash="7 4" />
      {[122, 138, 154].map(y => <Arrow key={y} x1={36} y1={y} x2={90} y2={y} color={blue} width={2} head={7} />)}
      {[310, 328, 346].map(x => <Arrow key={x} x1={x} y1={56} x2={x} y2={4} color={blue} width={2} head={7} />)}
      <Arrow x1={78} y1={138} x2={112} y2={138} color={orange} width={3} head={9} />
      <Arrow x1={328} y1={36} x2={328} y2={74} color={orange} width={3} head={9} />
      <Arrow x1={300} y1={170} x2={230} y2={64} color={rose} width={3.2} head={10} />
    </>,
  },
  'pipe-case-briefing': {
    title: 'Measure along the developed span',
    caption: 'Schematic. Near the entrance the velocity profile is still changing shape. Place taps where the profile has stopped changing, away from fittings. The outlet may set the pressure reference. The bore crosses the tube, and the tap span runs along it.',
    labels: [
      [86, 210, 'Entrance region'],
      [520, 112, 'Bore'],
      [250, 30, 'Tap A'],
      [440, 30, 'Tap B'],
      [345, 210, 'Tap span'],
    ],
    drawing: <>
      <rect x="20" y="70" width="482" height="80" fill={blue} fillOpacity="0.07" />
      <Sketch d="M20 70H502 M20 150H502" width={3} />
      <Sketch d="M20 76Q90 100 170 108 M20 144Q90 120 170 112" color={violet} dash="5 4" width={1.6} />
      <Profile x={34} top={74} bottom={146} reach={40} shape={blunt} />
      <Profile x={110} top={74} bottom={146} reach={48} shape={f => (1 - f * f) ** 0.55} />
      <Profile x={300} top={74} bottom={146} reach={56} shape={parabola} />
      {[250, 440].map(x => <g key={x}>
        <Sketch d={`M${x} 70V44`} width={3} />
        <circle cx={x} cy="42" r="5" fill={teal} />
      </g>)}
      <Sketch d="M250 172H440 M250 164v16 M440 164v16" color={teal} width={2.2} />
      <Sketch d="M180 60V160" color={axis} dash="3 4" width={1.4} />
      <Arrow x1={516} y1={146} x2={516} y2={74} color={blue} width={1.6} head={7} doubleEnded />
    </>,
  },
  'external-case-briefing': {
    title: 'A wall layer and a possible wake',
    caption: 'Schematic of wall flow. The dashed edge marks a layer of slowed fluid that thickens downstream. On a body, downstream pressure recovery can slow near-wall flow until it separates. The sketched wake with recirculating eddies is qualitative.',
    labels: [
      [104, 34, 'Freestream'],
      [130, 208, 'Plate'],
      [452, 208, 'Possible wake'],
    ],
    drawing: <>
      <rect x="28" y="150" width="226" height="8" fill={axis} />
      <Sketch d="M30 150Q120 128 254 112" color={violet} dash="6 5" width={2.2} />
      <path d="M30 150Q120 128 254 112V150Z" fill={violet} fillOpacity="0.1" />
      <Profile x={190} top={118} bottom={150} reach={44} shape={f => Math.sin(Math.PI / 4 * (f + 1)) ** 0.8} count={6} />
      {[60, 84].map(y => <Arrow key={y} x1={40} y1={y} x2={110} y2={y} color={blue} width={2} head={7} />)}
      <path d="M296 150Q340 70 398 76Q432 80 444 150Z" fill="var(--surface)" stroke={axis} strokeWidth="2.4" />
      <Sketch d="M300 130Q336 56 404 64Q450 74 470 100T540 104" color={violet} dash="6 5" width={2} />
      <path d="M444 150Q470 112 540 116V150Z" fill={rose} fillOpacity="0.08" />
      <circle cx="404" cy="72" r="6" fill={rose} />
      {[[470, 136, 12], [508, 126, 10]].map(([x, y, r]) => <g key={x}>
        <Sketch d={`M${x + r} ${y}A${r} ${r} 0 1 1 ${x} ${y - r}`} color={rose} width={1.8} />
        <Arrow x1={x} y1={y - r} x2={x + 6} y2={y - r + 1} color={rose} width={1.8} head={6} />
      </g>)}
      <Sketch d="M286 150H540" width={2.4} />
    </>,
  },
  'wall-layers-and-separation': {
    title: 'Near-wall flow slows before it separates',
    caption: 'Qualitative wall profiles. In attached forward flow, the near-wall velocity increases with distance from the wall. A downstream pressure rise can reduce the wall shear to zero and then reverse near-wall flow. The diamond denotes the separation point in this steady two-dimensional schematic, and the dashed line divides forward from reversed flow.',
    labels: [
      [280, 36, 'Pressure rises'],
      [112, 206, 'Attached'],
      [276, 206, 'Zero shear'],
      [452, 206, 'Reversal'],
    ],
    drawing: <>
      <rect x="24" y="166" width="512" height="8" fill={axis} />
      <Arrow x1={180} y1={56} x2={384} y2={56} color={orange} width={2.4} head={9} dashed="8 3 2 3" />
      {[[100, f => Math.min(1, 1.25 * Math.sin(Math.PI / 2 * f) ** 0.6)], [262, f => f ** 1.8], [432, f => f < 0.45 ? -0.35 * Math.sin(Math.PI * f / 0.45) : ((f - 0.45) / 0.55) ** 1.4]]
        .map(([x, shape]) => <g key={x}>
          <Sketch d={`M${x} 164V82`} width={1.2} dash="2 3" />
          {Array.from({ length: 7 }, (_, i) => (i + 0.6) / 7).map(f => {
            const length = 70 * shape(f);
            return Math.abs(length) > 5 && <Arrow key={f} x1={x} y1={164 - 80 * f} x2={x + length} y2={164 - 80 * f}
              color={length < 0 ? rose : blue} width={1.6} head={6} />;
          })}
          <polyline points={Array.from({ length: 25 }, (_, i) => i / 24).map(f => `${(x + 70 * shape(f)).toFixed(1)},${(164 - 80 * f).toFixed(1)}`).join(' ')}
            fill="none" stroke={blue} strokeWidth="1.8" />
        </g>)}
      <Sketch d="M262 166Q360 156 540 116" color={rose} dash="6 4" width={1.8} />
      <path d="M262 156l9 9-9 9-9-9Z" fill={rose} />
    </>,
  },
  'discrete-case-briefing': {
    title: 'Place computational boundaries on purpose',
    caption: 'Schematic of external flow around a circular body. The body has a wall condition, and cells are packed close to it. Move the far boundary or outlet and check whether the quantity of interest changes. Refine the wall and wake separately.',
    labels: [
      [52, 210, 'Inlet'],
      [280, 26, 'Far boundary'],
      [168, 128, 'Wall'],
      [404, 128, 'Wake'],
      [508, 210, 'Outlet'],
    ],
    drawing: <>
      <Box x={52} y={40} width={456} height={144} dash="8 4" />
      <path d={Array.from({ length: 9 }, (_, i) => `M${52 + 57 * i} 40V184`).join('') + Array.from({ length: 5 }, (_, i) => `M52 ${40 + 36 * i}H508`).join('')}
        stroke={axis} strokeWidth="0.8" strokeOpacity="0.55" />
      <rect x="250" y="88" width="250" height="48" fill={teal} fillOpacity="0.1" />
      <path d={Array.from({ length: 21 }, (_, i) => `M${250 + 12.5 * i} 88V136`).join('') + Array.from({ length: 5 }, (_, i) => `M250 ${88 + 12 * i}H500`).join('')}
        stroke={teal} strokeWidth="0.8" strokeOpacity="0.7" />
      {[34, 40, 47].map(r => <circle key={r} cx="232" cy="112" r={r} fill="none" stroke={teal} strokeWidth="0.9" strokeOpacity="0.8" />)}
      <circle cx="232" cy="112" r="28" stroke={axis} fill="var(--plot)" strokeWidth="2.6" />
      {[70, 112, 154].map(y => <Arrow key={y} x1={14} y1={y} x2={60} y2={y} color={blue} width={2} head={7} />)}
      {[86, 138].map(y => <Arrow key={y} x1={500} y1={y} x2={546} y2={y} color={blue} width={2} head={7} />)}
    </>,
  },
  'turbulence-closures': {
    title: 'Resolved and modelled scales, and a cell balance',
    caption: 'Conceptual schematic. Eddies shrink from large to small along the top. Direct numerical simulation resolves all relevant scales. Large-eddy simulation resolves large motions and models smaller ones. Reynolds averaging represents all turbulent motion with a closure. Solid bars are resolved and dashed bars are modelled. On the right, a finite-volume balance accounts for the flux at each face of the central cell.',
    labels: [
      [40, 30, 'Large'],
      [244, 30, 'Small'],
      [140, 76, 'Direct'],
      [140, 136, 'Large eddy'],
      [140, 196, 'Averaged'],
      [420, 212, 'Shared face fluxes'],
    ],
    drawing: <>
      {[[96, 11], [134, 8.5], [166, 6.5], [190, 4.5], [208, 3]].map(([x, r]) => <g key={x}>
        <path d={`M${x + r} 42A${r} ${r} 0 1 1 ${x} ${42 - r}`} fill="none" stroke={violet} strokeWidth="1.8" />
      </g>)}
      {[[86, 244, 0], [146, 156, 1], [206, 0, 2]].map(([y, split, i]) => <g key={y}>
        {split > 35 && <rect x="35" y={y - 4} width={split - 35} height="12" rx="3" fill={teal} fillOpacity="0.75" />}
        {split < 244 && <rect x={Math.max(35, split)} y={y - 4} width={244 - Math.max(35, split)} height="12" rx="3"
          fill={violet} fillOpacity="0.12" stroke={violet} strokeWidth="1.8" strokeDasharray="5 4" />}
        {i === 1 && <Sketch d="M156 80V156" color={orange} dash="4 3" width={1.6} />}
      </g>)}
      <rect x="320" y="36" width="196" height="150" fill="var(--surface)" />
      <rect x="386" y="86" width="64" height="50" fill={teal} fillOpacity="0.16" />
      <Sketch d="M320 36H516V186H320Z M386 36v150 M450 36v150 M320 86h196 M320 136h196" />
      <circle cx="418" cy="111" r="4.5" fill={teal} />
      <Arrow x1={398} y1={111} x2={362} y2={111} color={blue} width={2.2} head={7} />
      <Arrow x1={438} y1={111} x2={476} y2={111} color={blue} width={2.2} head={7} />
      <Arrow x1={418} y1={98} x2={418} y2={66} color={blue} width={2.2} head={7} />
      <Arrow x1={418} y1={124} x2={418} y2={158} color={blue} width={2.2} head={7} />
    </>,
  },
  'transport-case-briefing': {
    title: 'A real downstream probe and a periodic model',
    caption: 'Schematic. A flume can record a dye pulse at two downstream probes. Further downstream the pulse is later, lower and wider. In the browser model only, the dashed return represents periodic boundaries. The numerical transport exercise has no field measurements.',
    labels: [
      [88, 36, 'Release'],
      [278, 36, 'Probe A'],
      [440, 36, 'Probe B'],
      [281, 212, 'Periodic model only'],
    ],
    drawing: <>
      <rect x="28" y="62" width="502" height="68" fill={blue} fillOpacity="0.07" />
      <Sketch d="M28 62H530 M28 130H530" width={2.8} />
      <Sketch d="M88 50V140" color={teal} dash="6 4" />
      <path d="M80 50l8 10 8-10Z" fill={violet} />
      <Sketch d="M96 126q18 0 26 -50t26 50h96" color={violet} width={2.2} fill={violet} opacity="0.16" />
      <Sketch d="M220 126q30 0 46 -30t46 30" color={violet} width={2.2} fill={violet} opacity="0.16" />
      <Sketch d="M372 126q42 0 64 -18t64 18" color={violet} width={2.2} fill={violet} opacity="0.16" />
      {[278, 440].map(x => <g key={x}>
        <Sketch d={`M${x} 52V140`} color={teal} dash="6 4" />
        <circle cx={x} cy="96" r="5.5" fill={teal} />
      </g>)}
      <Arrow x1={34} y1={96} x2={70} y2={96} color={blue} width={2.2} head={7} />
      <Sketch d="M526 138Q526 182 486 182H72Q34 182 34 140" color={orange} dash="8 3 2 3" />
      <Arrow x1={36} y1={150} x2={34} y2={138} color={orange} width={1.8} head={8} />
    </>,
  },
  'verification-case-briefing': {
    title: 'Evidence for a flow decision',
    caption: 'A known solution checks the implementation. Residual and refinement studies estimate numerical error in a particular run. Independent observations test the model for a given condition. The intended use sets the tolerance for a decision.',
    labels: [
      [138, 50, 'Implementation', 104],
      [138, 76, 'Known reference', 172],
      [421, 50, 'Calculated result', 387],
      [421, 76, 'Residual and grid', 455],
      [138, 148, 'Physical model', 104],
      [138, 174, 'Independent reading', 172],
      [421, 148, 'Decision', 387],
      [421, 174, 'Use and tolerance', 455],
    ],
    drawing: <>
      <Box x={18} y={22} width={240} height={68} color={teal} tint />
      <Box x={301} y={22} width={240} height={68} color={violet} dash="6 4" tint />
      <Box x={18} y={120} width={240} height={68} color={blue} tint />
      <Box x={301} y={120} width={240} height={68} color={orange} dash="8 3 2 3" tint />
      <Arrow x1={262} y1={56} x2={298} y2={56} color={axis} width={2.4} head={9} />
      <Arrow x1={421} y1={94} x2={421} y2={117} color={axis} width={2.4} head={9} />
      <Arrow x1={262} y1={154} x2={298} y2={154} color={axis} width={2.4} head={9} />
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const viewBox = '0 0 560 224';
  return <div className="cfd-figure">
    <div className="cfd-figure-compact">
      <svg viewBox="0 -8 560 232" role="img" aria-label={figure.title}>
        {figure.drawing}
        {figure.labels.map(([x, y, label, markerX = x], i) =>
          <DiagramMarker key={label} x={markerX} y={Math.min(184, Math.max(26, y - 5))} number={i + 1} />)}
      </svg>
      <ol aria-label="Diagram labels">
        {figure.labels.map(([, , label]) => <li key={label}>{label}</li>)}
      </ol>
    </div>
    <StaticFigure title={figure.title} caption={figure.caption} viewBox={viewBox}>
      {figure.drawing}
      {figure.labels.map(([x, y, label]) =>
        <HaloLabel key={label} x={x} y={y} size={lesson.id === 'verification-case-briefing' ? 18 : LABEL_SIZE} weight={600} halo="var(--chart-halo)" strokeWidth={4}>{label}</HaloLabel>)}
    </StaticFigure>
  </div>;
}
