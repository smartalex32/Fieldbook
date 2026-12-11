import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import './illustrations.css';

const axis = 'var(--chart-axis)';
const blue = 'var(--chart-blue)';
const teal = 'var(--chart-secondary)';
const violet = 'var(--chart-violet)';
const orange = 'var(--chart-warning)';
const rose = 'var(--chart-rose)';

function DiagramMarker({ x, y, number }) {
  return <g aria-hidden="true">
    <circle cx={x} cy={y} r="23" fill="var(--surface)" stroke={axis} strokeWidth="2" />
    <text x={x} y={y} textAnchor="middle" dominantBaseline="central" fill="var(--text)" fontSize="40">{number}</text>
  </g>;
}

function Sketch({ d, color = axis, dash }) {
  return <path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeDasharray={dash} strokeLinecap="round" strokeLinejoin="round" />;
}

function Box({ x, y, width, height, color = axis, dash }) {
  return <rect x={x} y={y} width={width} height={height} rx="6" stroke={color}
    strokeWidth="2" strokeDasharray={dash} fill="var(--surface)" />;
}

const figures = {
  'flow-case-briefing': {
    title: 'Three flow questions at one station',
    caption: 'Schematic. Fixed taps measure the pressure difference in the tube. The housing turns surrounding water. Downstream probes watch the tracer pulse reach successive positions.',
    labels: [
      [98, 163, 'Pipe taps'],
      [280, 163, 'Housing'],
      [465, 163, 'Tracer probes'],
    ],
    drawing: <>
      <Sketch d="M24 66H172 M24 121H172 M62 66V46 M135 66V46" />
      <circle cx="62" cy="46" r="4" fill={teal} /><circle cx="135" cy="46" r="4" fill={teal} />
      <Sketch d="M36 94H153l-9-6 m9 6l-9 6" color={blue} />
      <circle cx="280" cy="94" r="25" stroke={axis} fill="var(--surface)" strokeWidth="2" />
      <Sketch d="M202 71Q280 17 358 71 M202 116Q280 170 358 116" color={blue} />
      <Sketch d="M334 56l13 5-6-11 M333 131l14-6-4 12" color={blue} />
      <Sketch d="M386 68H538 M386 121H538 M445 70v49 M510 70v49" dash="5 4" />
      <Sketch d="M395 104q13 0 20-19t22 19h79" color={violet} />
    </>,
  },
  'balance-case-briefing': {
    title: 'Control surfaces around a horizontal bend',
    caption: 'Schematic viewed from above. Fluid enters from the left and exits at the top. The dashed region marks the control volume. Pressure and wall forces change the fluid momentum even when its mass stays steady.',
    labels: [
      [64, 96, 'Inlet'],
      [375, 40, 'Outlet'],
      [419, 155, 'Control surface'],
    ],
    drawing: <>
      <Sketch d="M22 106H267Q298 106 298 75V24 M22 155H269Q348 155 348 76V24" />
      <Sketch d="M105 57H414V181H105Z" color={teal} dash="6 4" />
      <Sketch d="M53 129H226l-11-8 m11 8l-11 8 M323 107V26l-8 11 m8-11l8 11" color={blue} />
    </>,
  },
  'pipe-case-briefing': {
    title: 'Measure along the developed span',
    caption: 'Schematic. The outlet may set the pressure reference. Place taps away from the developing entrance region and fittings. The bore crosses the tube, and the tap span runs along it.',
    labels: [
      [101, 106, 'Bore'],
      [232, 33, 'Tap A'],
      [458, 33, 'Tap B'],
      [345, 194, 'Tap span'],
    ],
    drawing: <>
      <Sketch d="M22 68H538 M22 142H538 M232 68V43 M458 68V43" />
      <Sketch d="M232 167H458 M232 161v12 M458 161v12" color={teal} />
      <Sketch d="M102 75v60 M96 75h12 M96 135h12 M290 106h85l-10-6 m10 6l-10 6" color={blue} />
    </>,
  },
  'external-case-briefing': {
    title: 'A wall layer and a possible wake',
    caption: 'Schematic of wall flow. The dotted edge marks a layer of slowed fluid. On a body, downstream pressure recovery can slow near-wall flow until it separates. The sketched wake is qualitative.',
    labels: [
      [103, 31, 'Freestream'],
      [157, 161, 'Plate'],
      [473, 155, 'Possible wake'],
    ],
    drawing: <>
      <Sketch d="M35 125H260 M302 135Q355 63 430 126H531" />
      <Sketch d="M43 124Q117 85 254 78 M300 115Q377 37 436 93Q488 104 531 103" color={violet} dash="5 5" />
      <Sketch d="M50 54H143l-10-7 m10 7l-10 7 M454 124h66" color={blue} />
    </>,
  },
  'wall-layers-and-separation': {
    title: 'Near-wall flow slows before it separates',
    caption: 'Qualitative wall profiles. In attached forward flow, the near-wall velocity increases with distance from the wall. A downstream pressure rise can reduce the wall shear to zero and then reverse near-wall flow. The diamond denotes the separation point in this steady two-dimensional schematic.',
    labels: [
      [279, 34, 'Pressure rises'],
      [115, 193, 'Attached'],
      [263, 193, 'Zero shear'],
      [428, 193, 'Reversal'],
    ],
    drawing: <>
      <Sketch d="M25 155Q270 150 531 173" />
      <Sketch d="M112 154Q123 105 161 90 M249 156Q249 109 295 96 M421 163Q382 150 405 121Q411 108 458 98" color={blue} />
      <Sketch d="M183 55H383l-12-8 m12 8l-12 8" color={orange} dash="8 3 2 3" />
      <path d="M249 148l8 8-8 8-8-8Z" fill={rose} />
    </>,
  },
  'discrete-case-briefing': {
    title: 'Place computational boundaries on purpose',
    caption: 'Schematic of external flow around a circular body. The body has a wall condition. Move the far boundary or outlet and check whether the quantity of interest changes. Refine the wall and wake separately.',
    labels: [
      [49, 198, 'Inlet'],
      [280, 24, 'Far boundary'],
      [244, 108, 'Wall'],
      [509, 198, 'Outlet'],
    ],
    drawing: <>
      <Box x={49} y={39} width={462} height={139} dash="7 4" />
      <circle cx="243" cy="108" r="27" stroke={axis} fill="var(--plot)" strokeWidth="2" />
      <Sketch d="M94 107h79l-11-7 m11 7l-11 7 M323 97h132l-11-7 m11 7l-11 7 M323 119h132" color={blue} />
    </>,
  },
  'turbulence-closures': {
    title: 'Resolved and modelled scales, and a cell balance',
    caption: 'Conceptual schematic. Direct numerical simulation resolves all relevant scales. Large-eddy simulation resolves large motions and models smaller ones. Reynolds averaging represents turbulent motion with a closure. On the right, a finite-volume balance accounts for the flux at each face of the central cell.',
    labels: [
      [40, 32, 'Large'],
      [240, 32, 'Small'],
      [140, 53, 'Direct'],
      [140, 99, 'Large eddy'],
      [140, 145, 'Averaged'],
      [417, 198, 'Shared face fluxes'],
    ],
    drawing: <>
      <Sketch d="M35 53H244 M35 99H156 M35 145H244" color={teal} />
      <Sketch d="M156 99H244 M35 145H244" color={violet} dash="4 4" />
      <Sketch d="M320 35H515V176H320Z M385 35v141 M450 35v141 M320 82h195 M320 129h195" />
      <Sketch d="M401 105h-32 m0 0l7-5 m-7 5l7 5 M435 105h32 m0 0l-7-5 m7 5l-7 5 M418 92V67l-5 7 m5-7l5 7 M418 121v24l-5-7 m5 7l5-7" color={blue} />
    </>,
  },
  'transport-case-briefing': {
    title: 'A real downstream probe and a periodic model',
    caption: 'Schematic. A flume can record a dye pulse at two downstream probes. In the browser model only, the dashed return represents periodic boundaries. The numerical transport exercise has no field measurements.',
    labels: [
      [89, 45, 'Release'],
      [278, 45, 'Probe A'],
      [432, 45, 'Probe B'],
      [281, 193, 'Periodic model only'],
    ],
    drawing: <>
      <Sketch d="M28 65H530 M28 127H530" />
      <Sketch d="M85 65V127 M278 64v63 M433 64v63" color={teal} dash="6 4" />
      <Sketch d="M111 111q27 0 39-34 12 34 36 34h66" color={violet} />
      <Sketch d="M525 134Q525 177 486 177H70Q34 177 34 135" color={orange} dash="8 3 2 3" />
    </>,
  },
  'verification-case-briefing': {
    title: 'Evidence for a flow decision',
    caption: 'A known solution checks the implementation. Residual and refinement studies estimate numerical error in a particular run. Independent observations test the model for a given condition. The intended use sets the tolerance for a decision.',
    labels: [
      [138, 49, 'Implementation', 104],
      [138, 70, 'Known reference', 172],
      [421, 49, 'Calculated result', 387],
      [421, 70, 'Residual and grid', 455],
      [138, 145, 'Physical model', 104],
      [138, 166, 'Independent reading', 172],
      [421, 145, 'Decision', 387],
      [421, 166, 'Use and tolerance', 455],
    ],
    drawing: <>
      <Box x={26} y={28} width={224} height={56} color={teal} />
      <Box x={309} y={28} width={224} height={56} color={violet} dash="6 4" />
      <Box x={26} y={123} width={224} height={56} color={blue} />
      <Box x={309} y={123} width={224} height={56} color={orange} dash="8 3 2 3" />
      <Sketch d="M257 56h44l-9-6 m9 6l-9 6 M422 90v26l-6-8 m6 8l6-8 M257 151h44l-9-6 m9 6l-9 6" />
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
        <text key={label} x={x} y={y} textAnchor="middle" fill="var(--text)" fontSize="20"
          paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{label}</text>)}
    </StaticFigure>
  </div>;
}
