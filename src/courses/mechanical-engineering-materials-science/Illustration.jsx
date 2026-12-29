import beams from './figures/beams.jsx';
import stress from './figures/stress.jsx';
import loads from './figures/loads.jsx';
import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, Dimension, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

// Drawings are 400 units wide so 15-unit labels stay legible on a phone. Every path pairs colour with a
// dash, marker shape or a direct label, and the structure keeps the muted axis tone in both themes.
const structure = c.muted;
const primary = c.accent;
const secondary = c.secondary;
const accent = c.primary;
const warning = c.warning;
const rose = c.danger;

function T({ x, y, children, anchor = 'start', size = 15, weight = 600, fill = c.ink, mono = false }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono}>{children}</HaloLabel>;
}

function Muted(props) {
  return <T size={14} weight={500} fill={c.muted} {...props} />;
}

function Line({ d, tone = structure, width = 2.5, dash, fill = 'none', opacity }) {
  return <path d={d} fill={fill} stroke={tone} strokeWidth={width} strokeDasharray={dash} strokeLinejoin="round" strokeLinecap="round" opacity={opacity} />;
}

function Pin({ x, y, faint = false }) {
  return <g opacity={faint ? 0.45 : 1}>
    <path d={`M${x} ${y}l-12 21h24z`} fill={c.plot} stroke={structure} strokeWidth="2.2" strokeDasharray={faint ? '4 3' : undefined} />
    <path d={`M${x - 17} ${y + 21}h34`} stroke={structure} strokeWidth="2.2" />
  </g>;
}

function Roller({ x, y, faint = false }) {
  return <g opacity={faint ? 0.45 : 1}>
    <path d={`M${x} ${y}l-12 18h24z`} fill={c.plot} stroke={structure} strokeWidth="2.2" strokeDasharray={faint ? '4 3' : undefined} />
    <circle cx={x - 6} cy={y + 23} r="4.5" fill="none" stroke={structure} strokeWidth="1.8" />
    <circle cx={x + 6} cy={y + 23} r="4.5" fill="none" stroke={structure} strokeWidth="1.8" />
  </g>;
}

/** Hatched fixed support drawn along a horizontal edge; `up` hatches above the line. */
function FixedEdge({ x, y, half = 20, up = false }) {
  const step = up ? -8 : 8;
  return <path d={`M${x - half} ${y}H${x + half}${[-15, -5, 5, 15].map(dx => `M${x + dx} ${y}l-6 ${step}`).join('')}`}
    fill="none" stroke={structure} strokeWidth="2.2" />;
}

const figures = {
  'column-buckling': {
    title: 'Buckled shapes and effective-length factors',
    caption: 'The solid lines show enlarged sideways movement from the dashed axes. For the pinned example, length divided by radius of gyration gives 3 ÷ 0.03884 ≈ 77. A sideways shape becomes possible at the critical load. A pin (triangle) holds the end in place while allowing rotation. A fixed end (hatched) holds position and rotation. The free tip of the cantilever moves sideways. End restraint sets the effective length KL: the stiffer the ends, the shorter KL and the higher the buckling load.',
    viewBox: '0 0 400 324',
    body: () => <>
      {[
        { x: 40, name: 'pin–pin', factor: 'K = 1', top: 'pin', bottom: 'pin', d: 'M0 0C17 27 32 53 32 80S17 133 0 160' },
        { x: 138, name: 'fixed–pin', factor: 'K ≈ 0.7', top: 'pin', bottom: 'fixed', d: 'M0 0C23 24 42 48 42 72C42 107 0 128 0 160' },
        { x: 236, name: 'fixed–fixed', factor: 'K = 0.5', top: 'fixed', bottom: 'fixed', d: 'M0 0C0 39 42 41 42 80S0 121 0 160' },
        { x: 330, name: 'cantilever', factor: 'K = 2', top: 'free', bottom: 'fixed', tip: 42, d: 'M42 0C20 53 0 105 0 160' },
      ].map(({ x, name, factor, top, bottom, tip = 0, d }) => <g key={name} transform={`translate(${x} 58)`}>
        <Line d="M0 0V160" tone={structure} width={1.6} dash="5 4" />
        <path d={d} fill="none" stroke={primary} strokeWidth="5" strokeLinecap="round" />
        {top === 'pin' && <g transform="scale(1 -1)"><Pin x={0} y={0} /></g>}
        {top === 'fixed' && <FixedEdge x={0} y={0} up />}
        {bottom === 'pin' ? <Pin x={0} y={160} /> : <FixedEdge x={0} y={160} />}
        <Arrow x1={tip} y1={-50} x2={tip} y2={top === 'pin' ? -25 : top === 'fixed' ? -11 : -4} color={warning} width={2.8} head={9} />
        <T x={10} y={204} anchor="middle" size={15}>{factor}</T>
        <Muted x={10} y={224} anchor="middle">{name}</Muted>
      </g>)}
      <Muted x={20} y={22}>P</Muted>
      <Muted x={200} y={311} anchor="middle">Shapes exaggerated · arrows: axial load P</Muted>
    </>,
  },
  'bonding-and-crystal-structures': {
    title: 'Body-centred and face-centred cubic unit cells',
    caption: 'BCC has an atom at each corner and one at the centre: 2 atoms per cell, packing factor 0.68. FCC adds an atom on each face: 4 atoms per cell, packing factor 0.74. Atoms are drawn smaller than they touch, so the positions are visible.',
    viewBox: '0 0 400 260',
    body: () => {
      const cube = (x, y) => <g transform={`translate(${x} ${y})`}>
        <path d="M0 40H90V130H0ZM0 40L40 8H130L90 40M130 8V98L90 130" fill="none" stroke={structure} strokeWidth="2.2" />
        <path d="M40 8V98L0 130M40 98H130" fill="none" stroke={structure} strokeWidth="1.5" strokeDasharray="4 3" />
      </g>;
      const atom = (x, y, tone, shape) => shape === 'square'
        ? <rect key={x + ',' + y} x={x - 6.5} y={y - 6.5} width="13" height="13" fill={tone} stroke={c.plot} strokeWidth="1.5" />
        : <circle key={x + ',' + y} cx={x} cy={y} r="7.5" fill={tone} stroke={c.plot} strokeWidth="1.5" />;
      const corners = (x, y) => [[0, 40], [90, 40], [0, 130], [90, 130], [40, 8], [130, 8], [40, 98], [130, 98]].map(([u, v]) => atom(x + u, y + v, primary));
      return <>
        <circle cx="20" cy="22" r="7" fill={primary} /><Muted x={32} y={27}>corner atom</Muted>
        <rect x="186" y="15" width="13" height="13" fill={secondary} /><Muted x={206} y={27}>centre or face atom</Muted>
        {cube(26, 50)}{corners(26, 50)}{atom(26 + 65, 50 + 69, secondary, 'square')}
        {cube(234, 50)}{corners(234, 50)}
        {[[45, 85], [85, 53], [65, 24], [65, 114], [110, 69], [20, 69]].map(([u, v]) => atom(234 + u, 50 + v, secondary, 'square'))}
        <T x={26} y={214} size={14}>BCC: 2 atoms per cell</T><Muted x={26} y={236}>packing factor 0.68</Muted>
        <T x={226} y={214} size={14}>FCC: 4 atoms per cell</T><Muted x={226} y={236}>packing factor 0.74</Muted>
      </>;
    },
  },
  'defects-slip-and-strengthening': {
    title: 'An edge dislocation and slip',
    caption: 'An extra half-plane of atoms ends inside the crystal. A shear stress moves the dislocation along the slip plane one atomic row at a time, so the crystal deforms at far lower stress than moving a whole plane. The Burgers vector b gives the size and direction of the slip step.',
    viewBox: '0 0 400 260',
    body: () => <>
      {Array.from({ length: 7 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
        const halfPlane = col === 4 && row < 3;
        const x = 72 + col * 32 + (col === 4 ? 0 : col < 4 ? (row < 3 ? -5 : 0) : row < 3 ? 5 : 0);
        const y = 48 + row * 24;
        if (col === 4 && row >= 3) return null;
        return <circle key={`${row}-${col}`} cx={x} cy={y} r="7" fill={halfPlane ? primary : 'none'} stroke={halfPlane ? primary : structure} strokeWidth="2" />;
      }))}
      <Line d="M50 108H350" tone={warning} width={2.4} dash="9 4" />
      <path d="M200 108v-10M192 108h16" stroke={rose} strokeWidth="3" fill="none" />
      <Arrow x1={72} y1={222} x2={104} y2={222} color={accent} width={3.2} head={10} />
      <T x={112} y={228} fill={accent}>Burgers vector b</T>
      <Arrow x1={34} y1={48} x2={78} y2={48} color={secondary} width={3.2} head={10} />
      <Arrow x1={366} y1={214} x2={322} y2={214} color={secondary} width={3.2} head={10} />
      <T x={30} y={54} anchor="end" fill={secondary}>τ</T><T x={372} y={220} fill={secondary}>τ</T>
      <T x={392} y={104} anchor="end" fill={warning} size={14}>slip plane</T>
      <T x={214} y={30}>extra half-plane</T>

      <Muted x={392} y={252} anchor="end" fill={rose}>⊥ marks the dislocation</Muted>
    </>,
  },
  'phase-diagrams-and-microstructure': {
    title: 'Lead–tin eutectic diagram with a tie line',
    caption: 'The eutectic is at 183 °C and 61.9 wt% Sn. At 183 °C the solid solutions contain 18.3 wt% Sn (alpha) and 97.8 wt% Sn (beta). The inset isolates the limiting tie line as the temperature approaches 183 °C from above. A 40 wt% Sn alloy lies between the alpha and liquid endpoints, with mass fractions of about 0.50 each.',
    viewBox: '0 0 400 380',
    body: () => {
      const px = composition => 52 + composition * 3.2;
      const py = temperature => 212 - temperature * 0.54;
      const tie = 318;
      return <>
        <Line d={`M52 26V212H372`} tone={structure} width={2} />
        {[0, 20, 40, 60, 80, 100].map(composition => <Muted key={composition} x={px(composition)} y={230} anchor="middle" mono>{composition}</Muted>)}
        {[100, 200, 300].map(temperature => <Muted key={temperature} x={46} y={py(temperature) + 5} anchor="end" mono>{temperature}</Muted>)}
        <Line d={`M${px(0)} ${py(327)}L${px(61.9)} ${py(183)}L${px(100)} ${py(232)}`} tone={primary} width={4} />
        <Line d={`M${px(0)} ${py(327)}L${px(18.3)} ${py(183)}M${px(97.8)} ${py(183)}L${px(100)} ${py(232)}`} tone={primary} width={4} />
        <Line d={`M${px(18.3)} ${py(183)}H${px(97.8)}`} tone={accent} width={3.5} />
        <Line d={`M${px(18.3)} ${py(183)}V${py(10)}M${px(97.8)} ${py(183)}V${py(10)}`} tone={structure} width={2} dash="5 4" />
        <rect x={px(61.9) - 6} y={py(183) - 6} width="12" height="12" fill={secondary} transform={`rotate(45 ${px(61.9)} ${py(183)})`} />
        <T x={px(62)} y={py(183) + 26} anchor="middle" size={14}>eutectic 183 °C, 61.9</T>
        <T x={px(44)} y={py(275)} anchor="middle">Liquid</T>
        <T x={px(4)} y={py(140)} anchor="start">α</T>
        <Line d={`M${px(99)} ${py(150)}h14`} tone={structure} width={1.5} />
        <T x={px(100) + 16} y={py(150) + 5}>β</T>
        <Muted x={px(52)} y={py(90)} anchor="middle">α + β</Muted>
        <T x={px(26)} y={py(215)} anchor="middle" size={14}>α + liquid</T>
        <Muted x={212} y={252} anchor="middle">composition, wt% Sn</Muted>
        <Muted x={56} y={18}>temperature (°C)</Muted>
        <rect x="20" y="266" width="360" height="104" rx="6" fill="none" stroke={structure} strokeWidth="1.5" />
        <T x={34} y={290} size={14}>Limiting tie line at 183 °C, approached from above</T>
        <Line d={`M${px(18.3) - 9} ${tie - 22}L${px(18.3)} ${tie}M${px(61.9) - 22} ${tie - 22}L${px(61.9)} ${tie}`} tone={primary} width={3} />
        <path d={`M${px(18.3)} ${tie}H${px(61.9)}`} fill="none" stroke={warning} strokeWidth="3.5" strokeDasharray="8 4" />
        <circle cx={px(18.3)} cy={tie} r="5" fill={primary} />
        <circle cx={px(61.9)} cy={tie} r="5" fill={primary} />
        <circle cx={px(40)} cy={tie} r="6" fill={warning} />
        <T x={px(18.3)} y={tie + 24} anchor="middle" size={14}>18.3 α</T>
        <T x={px(40)} y={tie + 44} anchor="middle" size={14}>40 alloy</T>
        <T x={px(61.9)} y={tie + 24} anchor="middle" size={14}>61.9 liquid</T>
        <Muted x={370} y={tie + 5} anchor="end">≈ 0.50 each</Muted>
      </>;
    },
  },
  'finite-element-fundamentals': {
    title: 'A tapered bar divided into four elements',
    caption: 'The bar is cut into four elements joined at five nodes. Node 0 is fixed and a force F acts at the tip. Each element acts as a spring of stiffness EA/ℓ. The assembled equations Ku = f give the displacement of every node.',
    viewBox: '0 0 400 258',
    body: () => {
      const node = index => 48 + index * 72;
      const half = index => 52 - index * 6;
      return <>
        <path d={`M48 ${110 - half(0)}L${node(4)} ${110 - half(4)}V${110 + half(4)}L48 ${110 + half(0)}Z`} fill={primary} fillOpacity="0.1" stroke={primary} strokeWidth="3.5" />
        {[0, 1, 2, 3, 4].map(index => <g key={index}>
          <Line d={`M${node(index)} ${110 - half(index)}V${110 + half(index)}`} tone={structure} width={1.8} dash={index && index < 4 ? '5 3' : undefined} />
          <circle cx={node(index)} cy={110} r="6.5" fill={secondary} stroke={c.plot} strokeWidth="1.5" />
          <Muted x={node(index)} y={190} anchor="middle" mono>{index}</Muted>
        </g>)}
        <Muted x={39} y={190} anchor="end">node</Muted>
        {[1, 2, 3, 4].map(index => <T key={index} x={(node(index - 1) + node(index)) / 2} y={70 + index * 4} anchor="middle" size={14}>{`e${index}`}</T>)}
        <path d="M34 48V172M26 58l8 -8M26 82l8 -8M26 106l8 -8M26 130l8 -8M26 154l8 -8" fill="none" stroke={structure} strokeWidth="2.2" />
        <Arrow x1={node(4) + 6} y1={110} x2={392} y2={110} color={warning} width={4} head={12} />
        <T x={372} y={98} anchor="middle" fill={warning}>F</T>
        <Line d="M120 214h20l5 -7l8 14l8 -14l8 14l8 -14l5 7h20" tone={accent} width={2} />
        <T x={208} y={218} anchor="start" mono size={14} fill={accent}>k = EA/ℓ per element</T>
        <Muted x={48} y={245}>4 elements · 5 nodes · solve Ku = f</Muted>
      </>;
    },
  },
};

export default function Illustration({ lesson, figure = lesson.figureId ?? lesson.id }) {
  const drawing = beams[figure] ?? stress[figure] ?? loads[figure] ?? figures[figure];
  return <StaticFigure fitPhone title={drawing.title} caption={drawing.caption} viewBox={drawing.viewBox}>
    {drawing.body()}
  </StaticFigure>;
}
