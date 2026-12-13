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
  'equilibrium-and-free-bodies': {
    title: 'Free-body diagram of a simply supported beam',
    caption: 'The beam is the system, drawn inside the dashed boundary. The supports (faint) are replaced by the forces they exert: reaction R_A at the pin and R_B at the roller. The 6 kN load is a known action. Arrow lengths follow force: 6, 3.75 and 2.25 kN.',
    viewBox: '0 0 400 240',
    body: () => <>
      <rect x="32" y="96" width="336" height="44" rx="8" fill="none" stroke={c.axis} strokeWidth="1.6" strokeDasharray="6 4" />
      <Muted x={364} y={90} anchor="end">system: the beam</Muted>
      <Line d="M50 118H350" tone={primary} width={8} />
      <Pin x={50} y={123} faint /><Roller x={350} y={123} faint />
      <Arrow x1={162.5} y1={40} x2={162.5} y2={112} color={warning} width={3.2} head={11} />
      <T x={172} y={52} fill={warning}>6 kN load</T>
      <Arrow x1={50} y1={195} x2={50} y2={150} color={secondary} width={3.2} head={11} />
      <Arrow x1={350} y1={177} x2={350} y2={150} color={secondary} width={3.2} head={11} />
      <T x={60} y={190} fill={secondary}>R_A = 3.75 kN</T>
      <T x={340} y={176} anchor="end" fill={secondary}>R_B = 2.25 kN</T>
      <Muted x={364} y={206} anchor="end">arrow length ∝ force</Muted>
      <Dimension x1={50} y1={70} x2={162.5} y2={70} offset={0} label="" />
      <Muted x={106} y={64} anchor="middle" mono>1.5 m</Muted>
      <Dimension x1={50} y1={228} x2={350} y2={228} offset={0} label="" />
      <Muted x={156} y={222} anchor="middle" mono>4 m span</Muted>
    </>,
  },
  'trusses-and-internal-forces': {
    title: 'A three-member truss with an apex load',
    caption: 'Span 4 m, rise 1.5 m, load 12 kN at the apex, drawn to scale. Each support pushes up with 6 kN. The sloping members are in compression (solid, labelled C, arrows pressing into the joints) and the base is in tension (dashed, labelled T, arrows pulling the joints together).',
    viewBox: '0 0 400 260',
    body: () => {
      const pair = (x1, y1, x2, y2, tension, tone) => {
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const len = Math.hypot(x2 - x1, y2 - y1);
        const ux = (x2 - x1) / len;
        const uy = (y2 - y1) / len;
        const near = 10;
        const far = 34;
        return [-1, 1].map(side => {
          const a = [mx + ux * side * near, my + uy * side * near];
          const b = [mx + ux * side * far, my + uy * side * far];
          const [from, to] = tension ? [b, a] : [a, b];
          return <Arrow key={side} x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} color={tone} width={2.2} head={8} />;
        });
      };
      return <>
        <Line d="M60 190L200 85L340 190" tone={primary} width={6} />
        <Line d="M60 190H340" tone={secondary} width={5} dash="10 5" />
        {pair(60, 190, 200, 85, false, primary)}{pair(200, 85, 340, 190, false, primary)}
        {[[60, 190], [340, 190], [200, 85]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="6.5" fill={c.plot} stroke={structure} strokeWidth="2.5" />)}
        <Arrow x1={200} y1={22} x2={200} y2={76} color={warning} width={3.2} head={11} />
        <T x={210} y={38} fill={warning}>12 kN</T>
        <Arrow x1={60} y1={246} x2={60} y2={200} color={accent} width={3} head={10} />
        <Arrow x1={340} y1={246} x2={340} y2={200} color={accent} width={3} head={10} />
        <T x={70} y={240} fill={accent}>6 kN</T>
        <T x={330} y={240} anchor="end" fill={accent}>6 kN</T>
        <T x={104} y={116} anchor="end">AC: 10 kN C</T>
        <T x={296} y={116} anchor="start">BC: 10 kN C</T>
        <T x={200} y={214} anchor="middle" fill={secondary}>AB: 8 kN T</T>
        <T x={46} y={184} anchor="end">A</T><T x={354} y={184}>B</T><T x={214} y={84}>C</T>
        <Dimension x1={372} y1={190} x2={372} y2={85} offset={0} label="" />
        <Muted x={368} y={140} anchor="end" mono>1.5 m</Muted>
        <Muted x={200} y={236} anchor="middle" mono>span 4 m</Muted>
      </>;
    },
  },
  'tensile-test-and-stress-strain-curve': {
    title: 'Anatomy of a tensile stress–strain curve',
    caption: 'A ductile metal (solid) starts with elastic slope E. The 0.2% offset line meets the curve at the proof point. Necking begins at the ultimate tensile strength (UTS), the peak engineering stress. A brittle ceramic (dashed) is steeper and ends early. The shaded triangle represents elastic energy.',
    viewBox: '0 0 400 270',
    body: () => <>
      <Arrow x1={44} y1={226} x2={44} y2={20} color={structure} width={2} head={8} />
      <Arrow x1={44} y1={226} x2={390} y2={226} color={structure} width={2} head={8} />
      <path d="M44 226L74 156L74 226Z" fill={secondary} fillOpacity="0.24" stroke="none" />
      <Line d="M44 226L74 156C80 142 88 136 96 134C140 104 200 68 250 66C290 66 312 80 330 108" tone={primary} width={4} />
      <Line d="M44 226L82 62" tone={rose} width={3} dash="8 4" />
      <Line d="M56 226L108 105" tone={accent} width={2.4} dash="3 3" />
      <circle cx="96" cy="134" r="6" fill={c.plot} stroke={primary} strokeWidth="3" />
      <rect x="245" y="61" width="10" height="10" fill={primary} />
      <path d="M330 100l8 8l-8 8l-8 -8z" fill={primary} />
      <circle cx="82" cy="62" r="5.5" fill={rose} />
      <T x={104} y={150}>0.2% proof point</T>
      <T x={250} y={48} anchor="middle">UTS · necking starts</T>
      <T x={316} y={82} anchor="start" size={14} weight={500}>necking</T>
      <T x={334} y={130} anchor="start" size={14}>fracture</T>
      <T x={90} y={72} fill={rose}>brittle ceramic</T>
      <Muted x={80} y={206}>slope E</Muted>
      <Muted x={56} y={244} anchor="start">0.2%</Muted>
      <Muted x={50} y={16}>Stress</Muted>
      <Muted x={390} y={250} anchor="end">Engineering strain</Muted>
      <Muted x={40} y={244} anchor="end">0</Muted>
    </>,
  },
  'bending-stress-and-section-shape': {
    title: 'Linear bending stress across a beam section',
    caption: 'In elastic bending the stress is zero at the neutral axis and grows in proportion to distance from it. For a sagging moment the top is in compression and the bottom in tension. The peak stress M·c/I is at the outer fibres, a distance c from the neutral axis.',
    viewBox: '0 0 400 240',
    body: () => <>
      <Muted x={85} y={226} anchor="middle">section</Muted>
      <rect x="60" y="40" width="50" height="160" fill={primary} fillOpacity="0.18" stroke={primary} strokeWidth="2.5" />
      <Line d="M36 120H390" tone={structure} width={1.6} dash="6 4" />
      <T x={128} y={112}>neutral axis, σ = 0</T>
      <Dimension x1={46} y1={120} x2={46} y2={40} offset={0} label="" />
      <T x={40} y={84} anchor="end" mono size={14}>c</T>
      <line x1="280" x2="280" y1="32" y2="208" stroke={c.ink} strokeWidth="1.8" />
      <path d="M280 40H200L280 120Z" fill={accent} fillOpacity="0.24" stroke={accent} strokeWidth="2.4" />
      <path d="M280 200H360L280 120Z" fill={warning} fillOpacity="0.24" stroke={warning} strokeWidth="2.4" />
      {[0.25, 0.6].map(share => <g key={share}>
        <Arrow x1={280} y1={40 + share * 80} x2={280 - 80 * (1 - share)} y2={40 + share * 80} color={accent} width={2} head={7} />
        <Arrow x1={280} y1={200 - share * 80} x2={280 + 80 * (1 - share)} y2={200 - share * 80} color={warning} width={2} head={7} />
      </g>)}
      <T x={196} y={30} anchor="end" fill={accent}>compression</T>
      <T x={392} y={220} anchor="end" fill={warning}>tension</T>
      <T x={290} y={30} anchor="start" mono size={14}>−M·c/I</T>
      <T x={270} y={226} anchor="end" mono size={14}>+M·c/I</T>
      <Muted x={128} y={160} mono>σ = −M·y/I</Muted>
    </>,
  },
  'shear-and-moment-diagrams': {
    title: 'Sign convention for internal shear and bending moment',
    caption: 'Cut a beam and keep the left piece. Positive shear V acts downward on the cut face of the left piece. Positive moment M sags the beam, with the top fibres in compression and the bottom in tension. The strain profile is linear and crosses zero at the neutral axis.',
    viewBox: '0 0 400 240',
    body: () => <>
      <rect x="40" y="92" width="170" height="46" fill={primary} fillOpacity="0.12" stroke={primary} strokeWidth="3" />
      <Line d="M210 80V150" tone={structure} width={1.6} dash="5 4" />
      <Muted x={210} y={72} anchor="middle">cut</Muted>
      <Arrow x1={220} y1={104} x2={220} y2={166} color={warning} width={3.2} head={11} />
      <T x={228} y={170} fill={warning}>V</T>
      <Arrow x1={80} y1={196} x2={80} y2={144} color={secondary} width={3.2} head={11} />
      <T x={90} y={196} fill={secondary}>left reaction</T>
      <path d="M232 132C258 128 262 98 244 92" fill="none" stroke={accent} strokeWidth="3" />
      <Arrow x1={248} y1={92} x2={236} y2={92} color={accent} width={3} head={10} />
      <T x={266} y={104} fill={accent}>M</T>
      <Muted x={266} y={124}>sagging</Muted>
      <Muted x={48} y={84}>top: compression</Muted>
      <Muted x={48} y={158}>bottom: tension</Muted>
      <Line d="M364 72V158M334 115H396" tone={structure} width={1.4} dash="4 4" />
      <Line d="M342 80L386 150" tone={secondary} width={3} />
      <Muted x={396} y={60} anchor="end">strain profile</Muted>
      <Muted x={396} y={182} anchor="end" mono>ε = −y/ρ</Muted>
      <Muted x={338} y={98} anchor="end">−</Muted>
      <Muted x={390} y={140} anchor="start">+</Muted>
    </>,
  },
  'beam-deflection': {
    title: 'Deflected shape of a simply supported beam',
    caption: 'The beam bends with curvature magnitude |M|/(EI). The deflection is drawn exaggerated against the dashed straight beam. Midspan deflection for a central point load is PL³/(48EI), so span, load and EI each have a direct effect.',
    viewBox: '0 0 400 230',
    body: () => <>
      <Line d="M50 84H350" tone={structure} width={1.6} dash="6 4" />
      <Line d="M50 84C110 136 290 136 350 84" tone={primary} width={6} />
      <Pin x={50} y={89} /><Roller x={350} y={89} />
      <Arrow x1={200} y1={20} x2={200} y2={118} color={warning} width={3.2} head={11} />
      <T x={210} y={36} fill={warning}>P</T>
      <Dimension x1={226} y1={84} x2={226} y2={123} offset={0} color={accent} label="" />
      <T x={236} y={110} fill={accent} mono size={14}>δ = PL³/(48EI)</T>
      <Dimension x1={50} y1={176} x2={350} y2={176} offset={0} label="" />
      <Muted x={200} y={170} anchor="middle" mono>span L</Muted>
      <Muted x={200} y={204} anchor="middle" mono>EI·w″ = −M  (w positive down)</Muted>
      <Muted x={200} y={224} anchor="middle">deflection exaggerated</Muted>
    </>,
  },
  'column-buckling': {
    title: 'Buckled shapes and effective-length factors',
    caption: 'The solid lines show exaggerated buckled shapes and the dashed lines show the original axes. A pin (triangle) holds the end in place while allowing rotation. A fixed end (hatched) holds position and rotation. The free tip of the cantilever moves sideways. End restraint sets the effective length KL: the stiffer the ends, the shorter KL and the higher the buckling load.',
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
  'stress-concentration-and-fracture': {
    title: 'A through-crack in a plate under tension',
    caption: 'Remote stress σ acts on a plate with a central crack of length 2a. Near each tip the stress is concentrated, and the stress intensity factor K_I = Yσ√(πa) measures it. The dashed rings mark the small plastic zones assumed by linear fracture mechanics.',
    viewBox: '0 0 400 260',
    body: () => <>
      <rect x="90" y="54" width="220" height="150" fill={c.surfaceMuted} fillOpacity="0.6" stroke={structure} strokeWidth="2.4" />
      <path d="M160 129Q200 119 240 129Q200 139 160 129Z" fill={c.plot} stroke={primary} strokeWidth="3" />
      <circle cx="243" cy="129" r="11" fill={warning} fillOpacity="0.15" stroke={warning} strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="157" cy="129" r="11" fill={warning} fillOpacity="0.15" stroke={warning} strokeWidth="2" strokeDasharray="4 3" />
      {[120, 165, 210, 255, 290].map(x => <g key={x}>
        <Arrow x1={x} y1={48} x2={x} y2={18} color={secondary} width={3} head={10} />
        <Arrow x1={x} y1={210} x2={x} y2={240} color={secondary} width={3} head={10} />
      </g>)}
      <Arrow x1={200} y1={122} x2={200} y2={104} color={accent} width={2.4} head={8} />
      <Arrow x1={200} y1={136} x2={200} y2={154} color={accent} width={2.4} head={8} />
      <T x={320} y={30} fill={secondary}>σ</T><T x={320} y={244} fill={secondary}>σ</T>
      <Dimension x1={160} y1={168} x2={240} y2={168} offset={0} label="" />
      <T x={200} y={188} anchor="middle" mono size={14}>2a</T>
      <Line d="M254 122L292 92" tone={warning} width={1.4} />
      <T x={296} y={92} anchor="start" size={14} fill={warning}>plastic zone</T>
      <Muted x={200} y={100} anchor="middle">mode I opening</Muted>
      <T x={200} y={74} anchor="middle" mono size={14}>K_I = Yσ√(πa)</T>
      <Muted x={8} y={136}>plate</Muted>
    </>,
  },
  'combined-stress-and-yield-criteria': {
    title: 'The same stress state on two orientations of an element',
    caption: 'At left, an element shows σx, σy and τxy. At right, the element is turned to the principal planes, where the shear is zero and the normal stresses are σ1 and σ2. Mohr’s circle in the lab links the two.',
    viewBox: '0 0 400 250',
    body: () => {
      const element = (dashed, rotate, shear) => <>
        <rect x="-34" y="-34" width="68" height="68" fill={primary} fillOpacity="0.12" stroke={primary} strokeWidth="3" strokeDasharray={dashed ? '8 4' : undefined} transform={`rotate(${rotate})`} />
        {[[1, 0, secondary], [-1, 0, secondary], [0, -1, accent], [0, 1, accent]].map(([ux, uy, tone]) => {
          const a = rotate * Math.PI / 180;
          const rx = ux * Math.cos(a) - uy * Math.sin(a);
          const ry = ux * Math.sin(a) + uy * Math.cos(a);
          const reach = uy ? (shear ? 66 : 58) : 72;
          return <Arrow key={`${ux}${uy}`} x1={rx * 38} y1={ry * 38} x2={rx * reach} y2={ry * reach} color={tone} width={3} head={10} />;
        })}
        {shear && <>
          <Arrow x1={44} y1={22} x2={44} y2={-22} color={warning} width={2.4} head={8} dashed="5 3" />
          <Arrow x1={-22} y1={-44} x2={22} y2={-44} color={warning} width={2.4} head={8} dashed="5 3" />
        </>}
      </>;
      return <>
        <g transform="translate(100 120)">{element(false, 0, true)}</g>
        <T x={176} y={114}>σx</T><T x={108} y={46}>σy</T><T x={150} y={96} size={14} fill={warning}>τxy</T>
        <g transform="translate(298 120)">{element(true, -19, false)}</g>
        <T x={364} y={88} anchor="start">σ1</T><T x={262} y={50} anchor="end">σ2</T>
        <Muted x={100} y={222} anchor="middle">x–y orientation</Muted>
        <Muted x={298} y={222} anchor="middle">principal orientation θp</Muted>
        <Muted x={298} y={242} anchor="middle">no shear on these faces</Muted>
      </>;
    },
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
  'fatigue-life-and-sn-curves': {
    title: 'A stress cycle and the S–N curve',
    caption: 'At left, a constant-amplitude cycle with mean σm and amplitude σa, half the range. At right, schematic S–N curves on logarithmic cycles: steel (solid) flattens at its endurance limit, and aluminium (dashed) keeps falling.',
    viewBox: '0 0 400 270',
    body: () => <>
      <Line d="M24 36V214M24 126H150" tone={structure} width={2} />
      <Line d="M24 126C38 46 52 46 66 126S94 206 108 126S136 46 150 126" tone={primary} width={3.5} />
      <Line d="M24 62H150M24 190H150" tone={structure} width={1.3} dash="4 4" />
      <Dimension x1={80} y1={126} x2={80} y2={62} offset={0} color={warning} label="" />
      <T x={86} y={100} size={14} fill={warning}>σa</T>
      <T x={154} y={67} size={14}>σmax</T>
      <T x={154} y={195} size={14}>σmin</T>
      <T x={154} y={131} size={14}>σm</T>
      <Muted x={24} y={236}>time</Muted>
      <Muted x={24} y={26}>stress</Muted>
      <Line d="M216 36V214H392" tone={structure} width={2} />
      <Line d="M216 64C246 74 282 110 316 150C344 150 370 150 392 150" tone={primary} width={4} />
      <Line d="M216 84C252 104 296 140 324 168C346 184 370 194 392 198" tone={secondary} width={3.5} dash="9 5" />
      <T x={392} y={140} anchor="end" size={14}>steel: limit</T>
      <T x={250} y={200} anchor="start" size={14} fill={secondary}>aluminium: no knee</T>
      <Muted x={220} y={236}>cycles N (log)</Muted>
      <Muted x={220} y={26}>stress amplitude</Muted>
      <Muted x={200} y={262} anchor="middle">Schematic, not to scale</Muted>
    </>,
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

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure fitPhone title={figure.title} caption={figure.caption} viewBox={figure.viewBox}>
    {figure.body()}
  </StaticFigure>;
}
