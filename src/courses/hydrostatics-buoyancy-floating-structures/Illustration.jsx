import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { heeledPontoon, loadingDefaults, pontoonLoading } from './labs/models.js';
import { AngleArc, Arrow as Vector, Dimension, HaloLabel } from '../../components/lab/FigureKit.jsx';
import { ink } from './labs/views.jsx';

function Arrow({ from, to, tone, width }) {
  return <Vector x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={tone} width={width} />;
}

function Mark({ x, y, children, anchor = 'start' }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={17.5} weight={650} mono>{children}</HaloLabel>;
}

function Water({ y = 105, left = 20, right = 540 }) {
  return <>
    <rect x={left} y={y} width={right - left} height={193 - y} fill={ink.water} fillOpacity=".12" />
    <line x1={left} x2={right} y1={y} y2={y} stroke={ink.water} strokeWidth="2.2" />
  </>;
}

function DeepWindows() {
  return <>
    <Water y={47} />
    <path d="M338 24V192" stroke={ink.hull} strokeWidth="5" />
    {[84, 146].map((y, i) => <g key={y}>
      <rect x="332" y={y - 12} width="12" height="24" rx="2" fill="var(--surface)" stroke={ink.text} strokeWidth="2" />
      <Arrow from={[284 - 65 * i, y]} to={[332, y]} tone={ink.pressure} />
      <Mark x={358} y={y + 6}>{i === 0 ? 'Upper window' : 'Lower window'}</Mark>
    </g>)}
    <Mark x={24} y={37}>Free surface</Mark>
    <Dimension x1={60} y1={47} x2={60} y2={146} offset={0} color={ink.water} />
    <Mark x={80} y={102}>Depth</Mark>
    <Mark x={27} y={178}>Pressure rises ↓</Mark>
  </>;
}

function PressurePrism() {
  return <>
    <Water y={42} />
    <polygon points="346,42 346,178 163,178" fill={ink.pressure} fillOpacity=".23" stroke={ink.pressure} strokeDasharray="5 3" />
    {[76, 110, 144, 178].map((y, i) => <Arrow key={y} from={[346 - 45.75 * (i + 1), y]} to={[346, y]} tone={ink.pressure} />)}
    <line x1="346" x2="346" y1="42" y2="178" stroke={ink.text} strokeWidth="3" />
    <circle cx="346" cy="42" r="5" fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    <rect x="341" y="105" width="10" height="10" fill="var(--plot)" stroke={ink.text} strokeWidth="2" />
    <rect x="341" y="128" width="10" height="10" transform="rotate(45 346 133)" fill={ink.model} />
    <Arrow from={[346, 133]} to={[414, 133]} tone={ink.model} width={3} />
    <Mark x={357} y={32}>Hinge</Mark>
    <Mark x={363} y={107}>Area centre</Mark>
    <Mark x={357} y={160}>Force line</Mark>
    <Mark x={25} y={84}>Pressure prism</Mark>
    <path d="M130 94L220 119L252 110" fill="none" stroke={ink.hull} strokeWidth="1.6" />
    <Mark x={25} y={159}>p = ρgh</Mark>
  </>;
}

function ForceBalance({ submerged = false }) {
  const [top, bottom, b, g] = submerged ? [71, 170, 104, 139] : [74, 160, 137, 95];
  return <>
    <Water y={submerged ? 42 : 115} />
    <rect x="187" y={top} width="186" height={bottom - top} rx={submerged ? 24 : 3}
      fill="var(--surface)" fillOpacity=".9" stroke={ink.hull} strokeWidth="2.2" />
    {!submerged && <rect x="187" y="115" width="186" height="45" fill={ink.water} fillOpacity=".18" />}
    <line x1="20" x2="540" y1={submerged ? 42 : 115} y2={submerged ? 42 : 115} stroke={ink.water} />
    <line x1="280" x2="280" y1="25" y2="185" stroke={ink.hull} strokeDasharray="3 4" />
    <Arrow from={[280, b]} to={[280, b - 39]} tone={ink.water} />
    <Arrow from={[280, g]} to={[280, g + 39]} tone={ink.model} />
    <circle cx="280" cy={b} r="5" fill={ink.water} />
    <rect x="275" y={g - 5} width="10" height="10" transform={'rotate(45 280 ' + g + ')'} fill={ink.model} />
    <Mark x={submerged ? 302 : 168} y={b - 6} anchor={submerged ? 'start' : 'end'}>B · buoyancy ↑</Mark>
    <Mark x={submerged ? 168 : 302} y={g + 16} anchor={submerged ? 'end' : 'start'}>G · weight ↓</Mark>
    {!submerged && <>
      <Dimension x1={373} y1={115} x2={373} y2={160} offset={-36} color={ink.water} />
      <Mark x={423} y={145}>Draft</Mark>
    </>}
    <Mark x={24} y={submerged ? 34 : 105}>Waterline</Mark>
  </>;
}

function TwoSections() {
  const loading = pontoonLoading(loadingDefaults);
  const waterY = 113;
  const scale = 59;
  return <>
    <Water y={waterY} />
    {[[146, 0, 'Upright'], [414, 14, 'Small heel']].map(([centre, angle, name]) => {
      const { hull, wetHull, waterline, centreOfGravity, buoyancy } = heeledPontoon(loadingDefaults, angle, loading);
      const draw = ([x, z]) => [centre + x * scale, waterY - (z - waterline) * scale];
      const outline = points => points.map(point => draw(point).join(',')).join(' ');
      const [kX, kY] = draw([0, 0]);
      const [bX, bY] = draw(buoyancy);
      const [gX, gY] = draw(centreOfGravity);
      // At finite heel use the intersection of the buoyant vertical and the rotated centreline.
      const mZ = angle ? buoyancy[0] / Math.tan(angle * Math.PI / 180) : loading.kb + loading.bm;
      const [, mY] = draw([buoyancy[0], mZ]);
      return <g key={name} data-section={name}>
        <polygon points={outline(hull)} fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
        <polygon points={outline(wetHull)} fill={ink.water} fillOpacity=".20" stroke={ink.water} />
        <line x1={kX} y1={kY} x2={bX} y2={mY} stroke={ink.hull} strokeDasharray="4 4" />
        <Arrow from={[bX, bY]} to={[bX, mY - 12]} tone={ink.water} />
        {angle > 0 && <line x1={gX} x2={bX} y1={gY} y2={gY} stroke={ink.model} strokeWidth="2" />}
        <rect x={gX - 4} y={gY - 4} width="8" height="8" fill={ink.model}
          transform={'rotate(45 ' + gX + ' ' + gY + ')'} />
        <circle cx={bX} cy={bY} r="4" fill={ink.water} />
        <path d={'M' + (bX - 5) + ' ' + mY + 'h10m-5 -5v10'} stroke={ink.exact} strokeWidth="2" />
        <Mark x={gX - 10} y={gY + 5} anchor="end">G</Mark>
        {angle > 0 && <Mark x={bX + 9} y={gY + 5}>Z</Mark>}
        <Mark x={bX + 10} y={bY + 6}>{angle ? 'B′' : 'B'}</Mark>
        <Mark x={bX + 10} y={mY + 5}>M</Mark>
        <Mark x={kX - 9} y={kY + 19} anchor="end">K</Mark>
        {angle > 0 && <>
          <path d={`M${kX} ${kY}V${kY - 86}`} stroke={ink.hull} strokeDasharray="2 4" />
          <AngleArc cx={kX} cy={kY} r={69} startDeg={-90} endDeg={-90 + angle} color={ink.guide} width={3} />
        </>}
        <Mark x={centre} y={202} anchor="middle">{angle ? name + ' · ' + angle + '°' : name}</Mark>
      </g>;
    })}
  </>;
}

function TankCompare() {
  return <>
    <path d="M46 83V162H240V83Z M320 83V162H514V83Z" fill="var(--surface)" stroke={ink.hull} strokeWidth="2" />
    <path d="M46 105 240 138V162H46Z M320 116l97 16v30h-97Z M417 116l97 16v30h-97Z"
      fill={ink.pressure} fillOpacity=".21" stroke={ink.water} strokeWidth="2" />
    <path d="M417 83V162" stroke={ink.text} strokeWidth="3" />
    <path d="M46 121H240 M320 124H514" stroke={ink.hull} strokeDasharray="5 4" />
    <Mark x={143} y={60} anchor="middle">One tank</Mark>
    <Mark x={417} y={60} anchor="middle">Two isolated tanks</Mark>
    <Dimension x1={46} x2={240} y1={162} y2={162} offset={40} label="Width b" size={18} color={ink.text} />
    {[320, 417].map(x => <Dimension key={x} x1={x} x2={x + 97} y1={162} y2={162} offset={40} label="b/2" size={18} color={ink.text} />)}
  </>;
}

function CornerContact() {
  return <>
    <Water y={105} />
    <path d="M68 50l157 47-21 72-157-47Z M351 73l157 47-14 47-157-47Z"
      fill="var(--surface)" fillOpacity=".9" stroke={ink.hull} strokeWidth="2" />
    <path d="M52 105H392 M405 105H535" stroke={ink.water} strokeWidth="2.2" />
    <rect x="220" y="92" width="10" height="10" fill={ink.limit} transform="rotate(45 225 97)" />
    <rect x="503" y="115" width="10" height="10" fill={ink.limit} transform="rotate(45 508 120)" />
    <Mark x={135} y={28} anchor="middle">Deeper hull</Mark>
    <Mark x={425} y={28} anchor="middle">Shallower hull</Mark>
    <Mark x={133} y={188} anchor="middle">Deck edge dry</Mark>
    <Mark x={419} y={188} anchor="middle">Deck edge wet</Mark>
  </>;
}

function Stations() {
  return <>
    <path d="M35 84Q280 18 525 84V126Q280 192 35 126Z" fill={ink.water} fillOpacity=".11" stroke={ink.hull} strokeWidth="2" />
    <path d="M35 105H525" stroke={ink.hull} strokeDasharray="4 3" />
    {[[35, 84], [157.5, 59.25], [280, 51], [402.5, 59.25], [525, 84]].map(([x, y], i) => <g key={x}>
      <line x1={x} x2={x} y1={y} y2={210 - y} stroke={ink.exact} strokeWidth="2" />
      <Mark x={x} y={187} anchor="middle">{(i - 2) * 1.5}</Mark>
    </g>)}
    <Mark x={280} y={36} anchor="middle">Waterplane plan</Mark>
    <Mark x={280} y={214} anchor="middle">Station from midlength (m)</Mark>
  </>;
}

function Flooding() {
  return <>
    <path d="M53 55V177H505V55Z M204 55V177 M356 55V177" fill="none" stroke={ink.hull} strokeWidth="2.2" />
    <rect x="204" y="85" width="152" height="92" fill={ink.flood} fillOpacity=".18" stroke={ink.flood} strokeDasharray="4 3" />
    <line x1="25" x2="535" y1="116" y2="116" stroke={ink.water} strokeWidth="2.2" />
    <line x1="25" x2="535" y1="85" y2="85" stroke={ink.model} strokeDasharray="6 4" strokeWidth="2" />
    <Arrow from={[280, 191]} to={[280, 139]} tone={ink.flood} />
    <Mark x={27} y={108}>Intact line</Mark>
    <Mark x={530} y={76} anchor="end">Flooded line</Mark>
    <Mark x={280} y={133} anchor="middle">Sea-connected</Mark>
    <Mark x={280} y={211} anchor="middle">Flooded compartment</Mark>
  </>;
}

function Platforms() {
  return <>
    <Water y={87} />
    <path d="M34 72H155V119H34Z M188 66H350V82H188Z M199 82H222V145H199Z M315 82H338V145H315Z M188 145H350V166H188Z M432 53H457V93H466V186H423V93H432Z"
      fill="var(--surface)" fillOpacity=".93" stroke={ink.hull} strokeWidth="2.2" />
    <path d="M34 87H155V119H34Z M199 87H222V145H199Z M315 87H338V145H315Z M188 145H350V166H188Z M432 87H457V93H466V186H423V93H432Z"
      fill={ink.water} fillOpacity=".18" />
    <path d="M427 166H462V181H427Z" fill={ink.model} fillOpacity=".40" stroke={ink.model} strokeDasharray="3 3" />
    <Mark x={94} y={43} anchor="middle">Research barge</Mark>
    <Mark x={269} y={43} anchor="middle">Semisubmersible</Mark>
    <Mark x={445} y={43} anchor="middle">Wind spar</Mark>
    <Mark x={445} y={207} anchor="middle">Low ballast</Mark>
  </>;
}

const figures = {
  'how-water-pushes': [DeepWindows, 'Two windows at different depths', 'Water pushes horizontally on each vertical window. The longer arrow shows the greater pressure at the deeper window.'],
  'loads-on-plane-surfaces': [PressurePrism, 'Pressure prism on a vertical panel', 'The arrows get longer with depth. An open square marks the area centroid, and the diamond shows where the resultant water force acts.'],
  'balance-and-displacement': [ForceBalance, 'A floating pontoon in balance', 'The light blue region shows water excluded by the hull. The weight and buoyancy forces act along the same vertical line.'],
  'submerged-equilibrium': [() => <ForceBalance submerged />, 'Weight and buoyancy on the submerged instrument', 'The watertight housing remains below the surface. With G below B the separated points can give a restoring moment when the instrument tilts.'],
  'why-a-float-returns': [TwoSections, 'Upright and slightly heeled sections', 'K is the keel reference. G moves with the body. The wet section shifts B towards the low side. The vertical buoyancy line crosses the tilted centreline at M. For a small tilt this point approximates the initial metacentre. The horizontal gap GZ gives buoyancy a lever to turn the hull back towards level.'],
  'ballast-and-free-surface': [TankCompare, 'A slack tank before and after division', 'Dashed lines show the original liquid levels. On tilt, the liquid moves downhill in each tank. The sealed centre partition reduces the width over which each liquid surface can shift.'],
  'beyond-the-first-degree': [CornerContact, 'The same heel can wet different deck edges', 'The lower deck crosses the waterline earlier. The sketch illustrates edge contact only. The lab solves the waterline for equal displacement.'],
  'from-sections-to-a-hull': [Stations, 'Stations along a tapered survey hull', 'Take wet transverse areas at named positions. The width changes with position. Adding weighted section areas over each station interval estimates displaced volume.'],
  'flooding-and-compartments': [Flooding, 'Parallel sinkage with an open midship compartment', 'The solid line is the intact waterline. The dashed line illustrates a higher relative waterline after a centred compartment freely floods. Effective buoyant volume falls at the original waterline.'],
  'offshore-platform-tradeoffs': [Platforms, 'Three ways of arranging buoyancy and ballast', 'A research barge spreads its waterplane. A semisubmersible puts much of that area in separate columns. A deep spar uses low ballast. The silhouettes are schematic.'],
};

import pressure from './figures/pressure.jsx';
import floating from './figures/floating.jsx';

const drawings = { ...pressure, ...floating };

export default function Illustration({ lesson, figure = lesson.figureId }) {
  if (figure) {
    const [height, Drawing, title, caption] = drawings[figure];
    return <StaticFigure fitPhone title={title} caption={caption} viewBox={'0 0 400 ' + height}><Drawing /></StaticFigure>;
  }
  const [Diagram, title, caption] = figures[lesson.id] ?? [];
  if (!Diagram) return null;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox="0 0 560 222"><Diagram /></StaticFigure>;
}
