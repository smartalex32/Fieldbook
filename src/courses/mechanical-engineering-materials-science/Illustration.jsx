import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { color } from '../../components/lab/PlotKit.jsx';

const primary = color.lime;
const secondary = color.teal;
const structure = color.muted;
const accent = color.blue;
const warning = color.amber;
const rose = 'var(--chart-rose)';
const tones = [primary, secondary, structure, accent, warning, rose];

// Drawing helpers. Labels use the text token with a halo, and every path pairs colour with a dash or shape.
function Label({ x, y, children, anchor = 'start', size = 14, muted = false }) {
  return <text x={x} y={y} textAnchor={anchor} fontSize={size} fill={muted ? 'var(--muted)' : 'var(--text)'}
    paintOrder="stroke" stroke="var(--chart-halo)" strokeWidth="3" strokeLinejoin="round">{children}</text>;
}

function Line({ d, tone = structure, width = 2.5, dash, arrow, fill = 'none' }) {
  return <path d={d} fill={fill} stroke={tone} strokeWidth={width} strokeDasharray={dash}
    markerEnd={arrow ? `url(#${arrow}${tones.indexOf(tone)})` : undefined} />;
}

function Support({ x, y, kind }) {
  if (kind === 'roller') return <g><path d={`M${x} ${y}l-13 22h26z`} fill="none" stroke={structure} strokeWidth="2.5" /><circle cx={x - 6} cy={y + 29} r="5" fill="none" stroke={structure} strokeWidth="2" /><circle cx={x + 6} cy={y + 29} r="5" fill="none" stroke={structure} strokeWidth="2" /></g>;
  return <path d={`M${x} ${y}l-13 22h26zM${x - 18} ${y + 22}h36`} fill="none" stroke={structure} strokeWidth="2.5" />;
}

const figures = {
  'equilibrium-and-free-bodies': {
    title: 'Free-body diagram of a simply supported beam',
    caption: 'The beam is the system. The 6 kN load is a known action. The pin supplies reaction R_A and the roller supplies R_B. Arrow lengths follow force: 6, 3.75 and 2.25 kN.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <Line d="M80 120H480" tone={primary} width={7} />
      <Support x={80} y={124} kind="pin" /><Support x={480} y={124} kind="roller" />
      <Line d="M230 30V114" tone={warning} width={3.5} arrow={arrow} />
      <Line d="M80 184.5V132" tone={secondary} width={3.5} arrow={arrow} />
      <Line d="M480 163.5V132" tone={secondary} width={3.5} arrow={arrow} />
      <Line d="M80 196H230M80 192V200M230 192V200M80 216H480M80 212V219M480 212V219" tone={structure} width={1.5} />
      <Label x={242} y={44}>6 kN load</Label><Label x={88} y={174}>R_A = 3.75 kN</Label><Label x={471} y={182} anchor="end">R_B = 2.25 kN</Label>
      <Label x={155} y={192} anchor="middle" muted>1.5 m</Label><Label x={280} y={212} anchor="middle" muted>4 m span</Label>
    </>,
  },
  'trusses-and-internal-forces': {
    title: 'A three-member truss with an apex load',
    caption: 'Span 4 m, rise 1.5 m, load 12 kN at the apex. The sloping members are in compression (solid, labelled C) and the base is in tension (dashed, labelled T).',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <Line d="M100 170L280 60L460 170" tone={primary} width={6} />
      <Line d="M100 170H460" tone={secondary} width={5} dash="9 5" />
      <circle cx="100" cy="170" r="6" fill={structure} /><circle cx="460" cy="170" r="6" fill={structure} /><circle cx="280" cy="60" r="6" fill={structure} />
      <Line d="M280 8V50" tone={warning} width={3.5} arrow={arrow} />
      <Line d="M100 214V182" tone={accent} width={3} arrow={arrow} /><Line d="M460 214V182" tone={accent} width={3} arrow={arrow} />
      <Label x={292} y={26}>12 kN</Label>
      <Label x={120} y={104}>AC: 10 kN C</Label><Label x={350} y={104}>BC: 10 kN C</Label><Label x={238} y={196}>AB: 8 kN T</Label>
      <Label x={72} y={162} anchor="end">A</Label><Label x={488} y={162}>B</Label><Label x={296} y={74}>C</Label>
    </>,
  },
  'tensile-test-and-stress-strain-curve': {
    title: 'Anatomy of a tensile stress–strain curve',
    caption: 'A ductile metal (solid) starts with elastic slope E. The 0.2% offset line meets the curve at the proof point. Necking begins at the ultimate tensile strength (UTS), the peak engineering stress. A brittle ceramic (dashed) is steeper and ends early. The shaded triangle represents elastic energy.',
    viewBox: '0 0 560 240',
    body: () => <>
      <Line d="M60 200V20M60 200H530" tone={structure} width={2} />
      <path d="M60 200L110 90L110 200Z" fill={secondary} opacity="0.22" />
      <Line d="M60 200L100 112C108 94 122 91 132 90C183 64 263 38 330 38C385 38 415 55 440 95" tone={primary} width={4} />
      <Line d="M60 200L105 46" tone={rose} width={3} dash="8 4" />
      <Line d="M82 200L152 46" tone={accent} width={2.5} dash="3 3" />
      <circle cx="132" cy="90" r="5.5" fill={primary} /><rect x="325" y="33" width="10" height="10" fill={primary} />
      <path d="M440 88l8 8l-8 8l-8 -8z" fill={primary} /><circle cx="105" cy="46" r="5" fill={rose} />
      <Label x={74} y={214} muted>0</Label><Label x={462} y={222} anchor="end">Engineering strain</Label><Label x={22} y={30}>Stress</Label>
      <Label x={138} y={116}>0.2% proof point</Label><Label x={298} y={25}>UTS / necking onset</Label><Label x={349} y={76}>Necking</Label>
      <Label x={452} y={112}>Fracture</Label><Label x={10} y={136} muted>E slope</Label><Label x={66} y={232} muted>0.2% offset</Label>
      <Label x={112} y={36}>Brittle ceramic</Label>
    </>,
  },
  'bending-stress-and-section-shape': {
    title: 'Linear bending stress across a beam section',
    caption: 'In elastic bending the stress is zero at the neutral axis and grows in proportion to distance from it. For a sagging moment the top is in compression and the bottom in tension. The peak stress M·c/I is at the outer fibres.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <rect x="120" y="30" width="70" height="160" fill="none" stroke={structure} strokeWidth="2.5" />
      <Line d="M105 110H205" tone={structure} width={1.8} dash="6 4" />
      <path d="M330 30V190M330 110H460" fill="none" stroke={structure} strokeWidth="2" />
      <path d="M330 30L260 30L330 110L400 190L330 190Z" fill={secondary} opacity="0.22" stroke={secondary} strokeWidth="2.5" />
      <Line d="M360 42H334" tone={secondary} width={3} arrow={arrow} /><Line d="M300 178H326" tone={accent} width={3} arrow={arrow} />
      <Label x={215} y={114}>Neutral axis</Label><Label x={348} y={52}>Compression</Label><Label x={348} y={190}>Tension</Label>
      <Label x={120} y={22} muted>Section</Label><Label x={346} y={24} muted>σ = −My/I</Label><Label x={198} y={46} muted>c</Label>
    </>,
  },
  'shear-and-moment-diagrams': {
    title: 'Sign convention for internal shear and bending moment',
    caption: 'Cut a beam and keep the left piece. Positive shear V acts downward on the cut face of the left piece. Positive moment M sags the beam, with the top fibres in compression and the bottom in tension. The strain profile is linear and crosses zero at the neutral axis.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <rect x="130" y="80" width="150" height="46" fill="none" stroke={primary} strokeWidth="3.5" />
      <Line d="M280 74V140" tone={structure} width={1.6} dash="5 4" />
      <Line d="M280 113V167" tone={warning} width={3.5} arrow={arrow} />
      <Line d="M176 170V132" tone={secondary} width={3.5} arrow={arrow} />
      <Line d="M319 127C347 125 349 85 325 84C314 83 308 89 307 97" tone={accent} width={3} arrow={arrow} />
      <Line d="M448 72V142M405 107H508" tone={structure} width={1.5} dash="4 4" />
      <Line d="M419 77L477 137" tone={secondary} width={3} />
      <Label x={260} y={191}>V at cut</Label><Label x={100} y={190}>Left reaction</Label><Label x={296} y={66}>M (sagging)</Label>
      <Label x={146} y={72} muted>Top: compression</Label><Label x={146} y={148} muted>Bottom: tension</Label>
      <Label x={423} y={51} muted>Strain profile</Label><Label x={399} y={163} muted>ε = −y/ρ</Label>
    </>,
  },
  'beam-deflection': {
    title: 'Deflected shape of a simply supported beam',
    caption: 'The beam bends with curvature magnitude |M|/(EI). The deflection is drawn exaggerated. Midspan deflection for a central point load is PL³/(48EI), so span, load and EI each have a direct effect.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <Line d="M80 80H480" tone={structure} width={1.8} dash="6 4" />
      <Line d="M80 80C160 130 400 130 480 80" tone={primary} width={6} />
      <Support x={80} y={84} kind="pin" /><Support x={480} y={84} kind="roller" />
      <Line d="M280 12V96" tone={warning} width={3.5} arrow={arrow} />
      <Line d="M300 82V112" tone={accent} width={2.5} arrow={arrow} /><Line d="M300 112V84" tone={accent} width={2.5} arrow={arrow} />
      <Label x={292} y={28}>P</Label><Label x={314} y={102}>δ = PL³/(48EI)</Label><Label x={80} y={200} muted>Span L</Label>
      <Label x={330} y={200} muted>w″ = −M / EI (down positive)</Label>
    </>,
  },
  'column-buckling': {
    title: 'Buckled shapes and effective-length factors',
    caption: 'The solid lines show exaggerated buckled shapes and the dashed lines show the original axes. A pin (triangle) holds the end in place while allowing rotation. A fixed end (hatched) holds position and rotation. The free tip of the cantilever moves sideways. End restraint sets the effective length KL.',
    viewBox: '0 0 560 264',
    body: arrow => <>
      {[
        { x: 76, name: 'Pinned–pinned', factor: 'K = 1', top: 'pin', bottom: 'pin', d: 'M0 0C17 27 32 53 32 80S17 133 0 160' },
        { x: 211, name: 'Fixed–pinned', factor: 'K ≈ 0.7', top: 'pin', bottom: 'fixed', d: 'M0 0C23 24 42 48 42 72C42 107 0 128 0 160' },
        { x: 346, name: 'Fixed–fixed', factor: 'K = 0.5', top: 'fixed', bottom: 'fixed', d: 'M0 0C0 39 42 41 42 80S0 121 0 160' },
        { x: 475, name: 'Cantilever', factor: 'K = 2', top: 'free', bottom: 'fixed', tip: 42, d: 'M42 0C20 53 0 105 0 160' },
      ].map(({ x, name, factor, top, bottom, tip = 0, d }) => <g key={name} transform={`translate(${x} 43)`}>
        <Line d="M0 0V160" tone={structure} width={1.8} dash="5 4" />
        <Line d={d} tone={primary} width={5} />
        {top === 'pin' && <g transform="scale(1 -1)"><Support x={0} y={0} kind="pin" /></g>}
        {top === 'fixed' && <Line d="M-20 0H20M-15 0l6 -8M-5 0l6 -8M5 0l6 -8M15 0l6 -8" />}
        {bottom === 'pin' ? <Support x={0} y={160} kind="pin" />
          : <Line d="M-20 160H20M-15 160l-6 8M-5 160l-6 8M5 160l-6 8M15 160l-6 8" />}
        <Line d={`M${tip} -34V${top === 'pin' ? -25 : top === 'fixed' ? -11 : -4}`} tone={warning} width={3} arrow={arrow} />
        <Label x={0} y={201} anchor="middle" size={13}>{name}</Label><Label x={0} y={216} anchor="middle" size={13} muted>{factor}</Label>
      </g>)}
    </>,
  },
  'stress-concentration-and-fracture': {
    title: 'A through-crack in a plate under tension',
    caption: 'Remote stress σ acts on a plate with a central crack of length 2a. Near the tip the stress is concentrated, and the stress intensity factor K_I = Yσ√(πa) measures it. The dashed ellipse marks the small plastic zone assumed by linear fracture mechanics.',
    viewBox: '0 0 560 240',
    body: arrow => <>
      <rect x="150" y="50" width="260" height="140" fill="none" stroke={structure} strokeWidth="2.5" />
      <path d="M230 120L280 112L330 120L280 128Z" fill="var(--plot)" stroke={primary} strokeWidth="3.5" />
      <ellipse cx="338" cy="120" rx="16" ry="11" fill="none" stroke={warning} strokeWidth="2.5" strokeDasharray="5 3" />
      <ellipse cx="222" cy="120" rx="16" ry="11" fill="none" stroke={warning} strokeWidth="2.5" strokeDasharray="5 3" />
      {[190, 280, 370].map(x => <g key={x}><Line d={`M${x} 40V14`} tone={secondary} width={3.5} arrow={arrow} /><Line d={`M${x} 200V226`} tone={secondary} width={3.5} arrow={arrow} /></g>)}
      <Line d="M268 100V80M292 140V160" tone={accent} width={3} arrow={arrow} />
      <Label x={420} y={34}>σ</Label><Label x={420} y={226}>σ</Label><Label x={232} y={152} muted>2a</Label>
      <Label x={352} y={90}>Plastic zone rₚ</Label><Label x={420} y={130}>K_I = Yσ√(πa)</Label><Label x={420} y={150} muted>Mode I opening</Label>
      <Line d="M150 204H410M150 200V208M410 200V208" tone={structure} width={1.3} />
      <Label x={280} y={208} anchor="middle" muted>Plate width 2W</Label>
    </>,
  },
  'combined-stress-and-yield-criteria': {
    title: 'The same stress state on two orientations of an element',
    caption: 'At left, an element shows σx, σy and τxy. At right, the element is turned to the principal planes, where the shear is zero and the normal stresses are σ1 and σ2. Mohr’s circle in the lab links the two.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <g transform="translate(150 110)">
        <rect x="-45" y="-45" width="90" height="90" fill="none" stroke={primary} strokeWidth="3.5" />
        <Line d="M50 0H92" tone={secondary} width={3.5} arrow={arrow} /><Line d="M-50 0H-92" tone={secondary} width={3.5} arrow={arrow} />
        <Line d="M0 -50V-84" tone={accent} width={3.5} arrow={arrow} /><Line d="M0 50V84" tone={accent} width={3.5} arrow={arrow} />
        <Line d="M-28 -52H28" tone={warning} width={3} arrow={arrow} dash="6 3" />
        <Label x={96} y={-8}>σx</Label><Label x={8} y={-88}>σy</Label><Label x={34} y={-60} size={13}>τxy</Label>
      </g>
      <g transform="translate(410 110) rotate(-19)">
        <rect x="-45" y="-45" width="90" height="90" fill="none" stroke={primary} strokeWidth="3.5" strokeDasharray="9 4" />
        <Line d="M50 0H92" tone={secondary} width={3.5} arrow={arrow} /><Line d="M-50 0H-92" tone={secondary} width={3.5} arrow={arrow} />
        <Line d="M0 -50V-70" tone={accent} width={3.5} arrow={arrow} /><Line d="M0 50V70" tone={accent} width={3.5} arrow={arrow} />
      </g>
      <Label x={396} y={32}>σ1 and σ2 act</Label><Label x={396} y={50} muted>no shear on these faces</Label><Label x={106} y={206} muted>x–y orientation</Label><Label x={330} y={206} muted>Principal orientation, θp</Label>
    </>,
  },
  'bonding-and-crystal-structures': {
    title: 'Body-centred and face-centred cubic unit cells',
    caption: 'BCC has an atom at each corner and one at the centre: 2 atoms per cell, packing factor 0.68. FCC adds an atom on each face: 4 atoms per cell, packing factor 0.74. Atoms are drawn smaller than they touch, so the positions are visible.',
    viewBox: '0 0 560 240',
    body: () => {
      const cube = (x, y) => <g transform={`translate(${x} ${y})`}>
        <path d="M0 40H80V120H0ZM0 40L35 10H115L80 40M115 10V90L80 120" fill="none" stroke={structure} strokeWidth="2.2" />
        <path d="M35 10V90L0 120M35 90H115" fill="none" stroke={structure} strokeWidth="1.5" strokeDasharray="4 3" />
      </g>;
      const atom = (x, y, tone, shape) => shape === 'square' ? <rect key={x + ',' + y} x={x - 6} y={y - 6} width="12" height="12" fill={tone} /> : <circle key={x + ',' + y} cx={x} cy={y} r="7" fill={tone} />;
      const corners = (x, y) => [[0, 40], [80, 40], [0, 120], [80, 120], [35, 10], [115, 10], [35, 90], [115, 90]].map(([u, v]) => atom(x + u, y + v, primary));
      return <>
        {cube(70, 50)}{corners(70, 50)}{atom(70 + 57, 50 + 65, secondary, 'square')}
        {cube(330, 50)}{corners(330, 50)}
        {[[40, 80], [75, 50], [57.5, 25], [57.5, 105], [97.5, 65], [17.5, 65]].map(([u, v]) => atom(330 + u, 50 + v, secondary, 'square'))}
        <Label x={70} y={200}>BCC: 2 atoms per cell</Label><Label x={70} y={220} muted>Packing factor 0.68</Label>
        <Label x={330} y={200}>FCC: 4 atoms per cell</Label><Label x={330} y={220} muted>Packing factor 0.74</Label>
        <Label x={220} y={36} muted>Circles: corner atoms</Label><Label x={330} y={36} muted>Squares: centre or face atoms</Label>
      </>;
    },
  },
  'defects-slip-and-strengthening': {
    title: 'An edge dislocation and slip',
    caption: 'An extra half-plane of atoms ends inside the crystal. A shear stress moves the dislocation along the slip plane one atomic row at a time, so the crystal deforms at far lower stress than moving a whole plane. The Burgers vector b gives the size and direction of the slip step.',
    viewBox: '0 0 560 240',
    body: arrow => <>
      {Array.from({ length: 7 }, (_, row) => Array.from({ length: 9 }, (_, col) => {
        const halfPlane = col === 4 && row < 3;
        const x = 140 + col * 36 + (col === 4 ? 0 : col < 4 ? (row < 3 ? -6 : 0) : row < 3 ? 6 : 0);
        const y = 40 + row * 24;
        if (col === 4 && row >= 3) return null;
        return <circle key={`${row}-${col}`} cx={x} cy={y} r="7" fill={halfPlane ? primary : 'none'} stroke={halfPlane ? primary : structure} strokeWidth="2" />;
      }))}
      <Line d="M120 112H460" tone={warning} width={2.5} dash="9 4" />
      <Line d="M140 190H176" tone={accent} width={3.5} arrow={arrow} />
      <Line d="M110 40H152M500 190H458" tone={secondary} width={3.5} arrow={arrow} />
      <Label x={186} y={196}>Burgers vector b</Label><Label x={468} y={116}>Slip plane</Label><Label x={312} y={30}>Extra half-plane</Label>
      <Label x={90} y={34} anchor="end" size={13}>τ</Label><Label x={506} y={194} size={13}>τ</Label>
    </>,
  },
  'phase-diagrams-and-microstructure': {
    title: 'Lead–tin eutectic diagram with a tie line',
    caption: 'The eutectic is at 183 °C and 61.9 wt% Sn. At 183 °C the solid solutions contain 18.3 wt% Sn (alpha) and 97.8 wt% Sn (beta). The inset isolates the limiting tie line as the temperature approaches 183 °C from above. A 40 wt% Sn alloy lies between the alpha and liquid endpoints, with mass fractions of about 0.50 each.',
    viewBox: '0 0 560 355',
    body: () => {
      const px = c => 70 + c * 4.2;
      const py = t => 220 - t * 0.55;
      return <>
        <Line d={`M70 20V220H490`} tone={structure} width={2} />
        {[0, 20, 40, 60, 80, 100].map(c => <Label key={c} x={px(c)} y={238} anchor="middle" size={12} muted>{c}</Label>)}
        {[100, 200, 300].map(t => <Label key={t} x={62} y={py(t) + 4} anchor="end" size={12} muted>{t}</Label>)}
        <Line d={`M${px(0)} ${py(327)}L${px(61.9)} ${py(183)}L${px(100)} ${py(232)}`} tone={primary} width={4} />
        <Line d={`M${px(0)} ${py(327)}L${px(18.3)} ${py(183)}M${px(97.8)} ${py(183)}L${px(100)} ${py(232)}`} tone={primary} width={4} />
        <Line d={`M${px(18.3)} ${py(183)}H${px(97.8)}`} tone={accent} width={3.5} />
        <Line d={`M${px(18.3)} ${py(183)}V${py(60)}M${px(97.8)} ${py(183)}V${py(60)}`} tone={structure} width={2} dash="5 4" />
        <circle cx={px(61.9)} cy={py(183)} r="6" fill={secondary} />
        <Label x={px(63)} y={py(183) + 28}>Eutectic 183 °C, 61.9</Label><Label x={px(41)} y={py(262)} size={13}>Liquid</Label><Label x={px(7)} y={py(150)} size={13}>α</Label>
        <Line d={`M${px(99)} ${py(150)}h14`} tone={structure} width={1.5} />
        <Label x={px(100) + 14} y={py(150) + 4} size={13}>β</Label>
        <Label x={px(34)} y={py(115)} size={13} muted>α + β</Label><Label x={px(24)} y={py(200)} size={13}>α + liquid</Label>
        <Label x={280} y={256} anchor="middle" size={12} muted>Weight percent Sn</Label><Label x={22} y={14} size={12} muted>Temperature (°C)</Label>
        <rect x="70" y="266" width="420" height="84" rx="5" fill="none" stroke={structure} strokeWidth="1.5" />
        <Label x={84} y={284} size={13}>Limiting tie line at 183 °C, approached from above</Label>
        <Line d={`M${px(18.3) - 9} 293L${px(18.3)} 316M${px(61.9) - 22} 293L${px(61.9)} 316`} tone={primary} width={3} />
        <Line d={`M${px(18.3)} 316H${px(61.9)}`} tone={warning} width={3.5} dash="8 4" />
        <circle cx={px(18.3)} cy="316" r="4.5" fill={primary} /><circle cx={px(61.9)} cy="316" r="4.5" fill={primary} />
        <circle cx={px(40)} cy="316" r="5.5" fill={warning} />
        <Label x={px(18.3)} y={338} anchor="middle" size={12}>18.3 (α)</Label>
        <Label x={px(40)} y={338} anchor="middle" size={12}>40 (alloy)</Label>
        <Label x={px(61.9)} y={338} anchor="middle" size={12}>61.9 (liquid)</Label>
        <Label x={472} y={338} anchor="end" size={12} muted>wt% Sn</Label>
      </>;
    },
  },
  'fatigue-life-and-sn-curves': {
    title: 'A stress cycle and the S–N curve',
    caption: 'At left, a constant-amplitude cycle with mean σm and amplitude σa. At right, schematic S–N curves on logarithmic cycles: steel (solid) flattens at its endurance limit, and aluminium (dashed) keeps falling.',
    viewBox: '0 0 560 240',
    body: () => <>
      <Line d="M50 30V200M50 120H230" tone={structure} width={2} />
      <Line d="M50 120C70 40 90 40 110 120S150 200 170 120S210 40 230 120" tone={primary} width={3.5} />
      <Line d="M50 56H230M50 184H230" tone={structure} width={1.4} dash="4 4" />
      <Line d="M290 30V200H520" tone={structure} width={2} />
      <Line d="M290 60C330 70 380 110 430 150C470 150 500 150 520 150" tone={primary} width={4} />
      <Line d="M290 80C340 100 400 140 440 168C470 184 500 194 520 198" tone={secondary} width={3.5} dash="9 5" />
      <Label x={236} y={60} size={13}>σmax</Label><Label x={236} y={190} size={13}>σmin</Label><Label x={236} y={116} size={13}>σm</Label><Label x={62} y={44} muted>σa is half the range</Label>
      <Label x={60} y={222} muted>Time</Label><Label x={300} y={222} muted>Cycles N (log)</Label><Label x={296} y={22} muted>Stress amplitude</Label>
      <Label x={518} y={140} anchor="end" size={13}>Steel: endurance limit</Label><Label x={518} y={190} anchor="end" size={13}>Aluminium: no knee</Label>
    </>,
  },
  'finite-element-fundamentals': {
    title: 'A tapered bar divided into four elements',
    caption: 'The bar is cut into four elements joined at five nodes. Node 0 is fixed and a force F acts at the tip. Each element is a spring of stiffness EA/ℓ. The assembled equations Ku = f give the displacement of every node.',
    viewBox: '0 0 560 220',
    body: arrow => <>
      <path d="M70 70L480 100V140L70 170Z" fill="none" stroke={primary} strokeWidth="4" />
      {[0, 1, 2, 3, 4].map(i => <g key={i}>
        <Line d={`M${70 + i * 102.5} ${70 + i * 7.5}V${170 - i * 7.5}`} tone={structure} width={2} dash={i && i < 4 ? '5 3' : undefined} />
        <circle cx={70 + i * 102.5} cy={120} r="6" fill={secondary} />
        <Label x={70 + i * 102.5} y={198} anchor="middle" size={13} muted>Node {i}</Label>
      </g>)}
      <Line d="M52 60V180M42 70l10 -8M42 94l10 -8M42 118l10 -8M42 142l10 -8M42 166l10 -8" tone={structure} width={2.2} />
      <Line d="M486 120H540" tone={warning} width={4} arrow={arrow} />
      <Label x={520} y={110}>F</Label><Label x={122} y={54}>Element 1</Label><Label x={324} y={74}>Element 3</Label><Label x={150} y={214} size={12} muted>Mesh: 4 elements, 5 nodes</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const marker = useId();
  const figure = figures[lesson.id];
  if (!figure) return null;
  return <StaticFigure title={figure.title} caption={figure.caption} viewBox={figure.viewBox}>
    <defs>
      {tones.map((tone, index) => <marker key={index} id={marker + index} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
        <path d="M0 0L6 3L0 6Z" fill={tone} />
      </marker>)}
    </defs>
    {figure.body(marker)}
  </StaticFigure>;
}
