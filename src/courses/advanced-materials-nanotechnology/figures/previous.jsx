import React, { useId } from 'react';
import StaticFigure from '../../../components/StaticFigure.jsx';
import { Arrow, Dimension, HaloLabel, LegendStrip, svgColors as c } from '../../../components/lab/FigureKit.jsx';

const W = 400;
const rose = 'var(--chart-rose)';

function T({ x, y, children, anchor = 'middle', size = 15.5, weight = 650, fill = c.ink, mono = false }) {
  return <HaloLabel x={x} y={y} anchor={anchor} size={size} weight={weight} fill={fill} mono={mono}>{children}</HaloLabel>;
}

function Note({ x, y, children, anchor = 'middle', fill = c.muted }) {
  return <T x={x} y={y} anchor={anchor} size={14} weight={500} fill={fill}>{children}</T>;
}

function Leader({ points, color = c.muted }) {
  return <polyline points={points.map(point => point.join(',')).join(' ')} fill="none" stroke={color} strokeWidth="1.3" />;
}

function Hatch({ id, color = c.axis }) {
  return <pattern id={id} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="7" stroke={color} strokeWidth="2" />
  </pattern>;
}

/* 1 · Grains, an interface and a crack path */
function GrainsFigure() {
  const grains = [
    { points: '20,100 140,100 168,196 20,196', angle: 35, cx: 78, label: 'grain 1' },
    { points: '140,100 272,100 246,196 168,196', angle: -20, cx: 206, label: 'grain 2' },
    { points: '272,100 380,100 380,196 246,196', angle: 70, cx: 320, label: 'grain 3' },
  ];
  return <>
    <rect x="20" y="50" width="360" height="50" fill={c.accent} fillOpacity="0.16" stroke={c.accent} strokeWidth="1.6" />
    {grains.map(grain => <g key={grain.label}>
      <polygon points={grain.points} fill={c.secondary} fillOpacity="0.1" stroke={c.axis} strokeWidth="2" />
      {[-1, 0, 1].flatMap(dx => [0, 1].map(dy => {
        const x = grain.cx + dx * 30;
        const y = 122 + dy * 26;
        const a = grain.angle * Math.PI / 180;
        return <line key={dx + ',' + dy} x1={x - 9 * Math.cos(a)} y1={y - 9 * Math.sin(a)} x2={x + 9 * Math.cos(a)} y2={y + 9 * Math.sin(a)}
          stroke={c.secondary} strokeWidth="2" strokeLinecap="round" />;
      }))}
      <T x={grain.cx} y={186} size={14.5} weight={600}>{grain.label}</T>
    </g>)}
    <path d="M380 100H300l-8 -14l-14 8l-10 -24" fill="none" stroke={rose} strokeWidth="3.4" strokeDasharray="7 3" strokeLinejoin="round" />
    <Arrow x1={270} y1={76} x2={266} y2={66} color={rose} width={3.4} head={9} />
    <T x={36} y={81} anchor="start">Coating</T>
    <T x={300} y={36} anchor="middle" fill={rose}>crack path (hypothesis)</T>
    <Leader points={[[290, 41], [276, 62]]} color={rose} />
    <line x1="20" x2="380" y1="100" y2="100" stroke={c.ink} strokeWidth="1.2" strokeDasharray="3 3" />
    <Note x={20} y={222} anchor="start">strokes: each grain’s orientation</Note>
    <Note x={20} y={242} anchor="start">grey edges: grain boundaries</Note>
    <Note x={20} y={262} anchor="start">dashed line: coating–substrate interface</Note>
  </>;
}

/* 2 · Standing waves between fixed ends */
function WavesFigure() {
  const hatch = useId().replace(/:/g, '');
  const wells = [[36, 1, c.accent, '2 3'], [222, 2, c.violet, undefined]];
  const span = 150;
  return <>
    <defs><Hatch id={hatch} /></defs>
    {wells.map(([left, n, color, dash]) => {
      const mid = 118;
      const wave = Array.from({ length: 41 }, (_, index) => {
        const s = index / 40;
        return [left + s * span, mid - 46 * Math.sin(n * Math.PI * s)];
      }).map(point => point.map(value => value.toFixed(1)).join(',')).join(' ');
      return <g key={n}>
        <rect x={left - 12} y="44" width="12" height="148" fill={`url(#${hatch})`} />
        <rect x={left + span} y="44" width="12" height="148" fill={`url(#${hatch})`} />
        <line x1={left} x2={left + span} y1={mid} y2={mid} stroke={c.axis} strokeWidth="1.4" />
        <polyline points={wave} fill="none" stroke={color} strokeWidth="3" strokeDasharray={dash} />
        <circle cx={left} cy={mid} r="4.5" fill={c.ink} />
        <circle cx={left + span} cy={mid} r="4.5" fill={c.ink} />
        {n === 2 && <circle cx={left + span / 2} cy={mid} r="3.5" fill="none" stroke={c.ink} strokeWidth="1.6" />}
        <T x={left + (n === 1 ? span / 2 : span / 4)} y={mid - 54} size={16} fill={color}>+</T>
        {n === 2 && <T x={left + 3 * span / 4} y={mid + 66} size={16} fill={color}>−</T>}
        <T x={left + span / 2} y={30} fill={color}>{n === 1 ? 'n = 1 · one arch' : 'n = 2 · two arches'}</T>
        <Note x={left + span / 2} y={216}>{n === 1 ? 'lowest energy E₁' : 'energy 4 × E₁'}</Note>
      </g>;
    })}
    <Note x={W / 2} y={244}>dots: fixed zeros at the walls · ring: middle zero</Note>
  </>;
}

/* 3 · Series path through contact, strip and contact */
function SeriesFigure() {
  const hatch = useId().replace(/:/g, '');
  const parts = [[48, 104, 'contact', c.warning], [104, 296, 'uniform strip', c.secondary], [296, 352, 'contact', c.warning]];
  const resistor = (x1, x2, y) => {
    const w = x2 - x1 - 24;
    const zig = Array.from({ length: 7 }, (_, index) => [x1 + 12 + w * index / 6, y + (index % 2 ? -7 : 7) * (index && index < 6 ? 1 : 0)]);
    return `M${x1} ${y}H${x1 + 12}` + zig.map(([x, yy]) => `L${x.toFixed(1)} ${yy}`).join('') + `H${x2}`;
  };
  return <>
    <defs><Hatch id={hatch} /></defs>
    <rect x="48" y="60" width="304" height="8" fill={`url(#${hatch})`} />
    <rect x="48" y="122" width="304" height="8" fill={`url(#${hatch})`} />
    {parts.map(([x1, x2, name, color]) => <g key={x1}>
      <rect x={x1} y="68" width={x2 - x1} height="54" fill={color} fillOpacity={name === 'contact' ? 0.4 : 0.16} stroke={color} strokeWidth="1.6" />
      <path d={resistor(x1, x2, 176)} fill="none" stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
      <T x={(x1 + x2) / 2} y={208} size={14.5} weight={600}>{name === 'uniform strip' ? 'R strip' : 'R contact'}</T>
    </g>)}
    <Arrow x1={14} y1={95} x2={386} y2={95} color={c.accent} width={2.6} head={10} />
    <T x={200} y={36}>one direction of flow</T>
    <Note x={200} y={54}>insulated sides: no heat leaks out</Note>
    <T x={76} y={114} size={13.5} weight={600}>contact</T>
    <T x={200} y={114} size={14.5} weight={600}>uniform strip</T>
    <T x={324} y={114} size={13.5} weight={600}>contact</T>
    <line x1="14" x2="48" y1="176" y2="176" stroke={c.axis} strokeWidth="2.4" />
    <line x1="352" x2="386" y1="176" y2="176" stroke={c.axis} strokeWidth="2.4" />
    <Note x={200} y={240}>total R = R contact + R strip + R contact</Note>
  </>;
}

/* 4 · Three kinds of graphene evidence */
function EvidenceLadder() {
  const panels = [
    [8, 'Ideal model', 'bonds at 0 K', c.accent, '6 4'],
    [140, 'Measured flake', 'suspended', c.secondary, undefined],
    [272, 'Part evidence', 'shape + process', c.primary, '8 3 2 3'],
  ];
  return <>
    {panels.map(([x, title, note, color, dash], index) => <g key={title}>
      <rect x={x} y="40" width="120" height="176" rx="8" fill={color} fillOpacity="0.06" stroke={color} strokeWidth="2" strokeDasharray={dash} />
      <T x={x + 60} y={28} size={15}>{title}</T>
      <Note x={x + 60} y={240}>{note}</Note>
      {index < 2 && <Arrow x1={x + 122} y1={128} x2={x + 138} y2={128} color={c.axis} width={2} head={7} />}
    </g>)}
    {[[30, 104], [52, 92], [74, 104], [96, 92], [30, 128], [52, 140], [74, 128], [96, 140]].map(([x, y]) => <circle key={x + ',' + y} cx={x} cy={y} r="4" fill={c.accent} />)}
    <path d="M30 104L52 92L74 104L96 92M30 128L52 140L74 128L96 140M30 104V128M74 104V128" fill="none" stroke={c.axis} strokeWidth="2" />
    <Arrow x1={26} y1={176} x2={10} y2={176} color={c.accent} width={2.4} head={8} />
    <Arrow x1={100} y1={176} x2={116} y2={176} color={c.accent} width={2.4} head={8} />
    <T x={68} y={182} size={14} weight={600} fill={c.accent}>pull</T>
    <path d="M152 150h26M222 150h26" stroke={c.axis} strokeWidth="5" strokeLinecap="round" />
    <path d="M178 150Q200 176 222 150" fill="none" stroke={c.secondary} strokeWidth="2.6" />
    <path d="M200 92l-11 26q11 7 22 0z" fill={c.secondary} fillOpacity="0.8" />
    <Arrow x1={200} y1={66} x2={200} y2={90} color={c.secondary} width={2.2} head={7} />
    <T x={200} y={196} size={14} weight={600} fill={c.secondary}>indent</T>
    <rect x="290" y="96" width="84" height="20" rx="2" fill={c.primary} fillOpacity="0.2" stroke={c.primary} strokeWidth="1.6" />
    <rect x="290" y="116" width="84" height="20" rx="2" fill={c.secondary} fillOpacity="0.2" stroke={c.axis} strokeWidth="1.6" />
    <path d="M310 88v56M354 88v56" stroke={c.ink} strokeWidth="2.6" />
    <Arrow x1={332} y1={168} x2={332} y2={146} color={c.primary} width={2.2} head={7} />
    <T x={332} y={196} size={14} weight={600} fill={c.primary}>test the joint</T>
  </>;
}

/* 5 · Continuous sheet against overlapping flakes */
function FlakesFigure() {
  const flakes = [[214, 84], [252, 108], [292, 86], [330, 106]];
  const junctions = [[250, 112], [290, 104], [328, 112]];
  return <>
    <path d="M24 92H176l-14 44H10z" fill={c.secondary} fillOpacity="0.2" stroke={c.secondary} strokeWidth="2" />
    <Arrow x1={26} y1={114} x2={166} y2={114} color={c.accent} width={2.6} head={9} />
    {flakes.map(([x, y]) => <path key={x} d={`M${x} ${y}h56l-11 40h-56z`} fill={c.primary} fillOpacity="0.16" stroke={c.primary} strokeWidth="2" />)}
    <path d="M206 114L250 112L290 104L328 112L370 112" fill="none" stroke={c.accent} strokeWidth="2.6" strokeDasharray="7 3" />
    <Arrow x1={360} y1={112} x2={384} y2={112} color={c.accent} width={2.6} head={9} />
    {junctions.map(([x, y]) => <circle key={x} cx={x} cy={y} r="5.5" fill={c.plot} stroke={c.warning} strokeWidth="2.4" />)}
    <T x={92} y={60}>Single sheet</T>
    <Note x={92} y={164}>no junctions to cross</Note>
    <T x={296} y={60}>Overlapping flakes</T>
    <Note x={296} y={170}>rings: overlap junctions</Note>
    <LegendStrip x={24} y={214} gap={186} size={14} items={[
      { label: 'conducting route', color: c.accent },
      { label: 'junction', color: c.warning, pattern: 'dot' },
    ]} />
  </>;
}

/* 6 · Equal strain against equal stress */
function LoadSharingFigure() {
  return <>
    <T x={100} y={28} fill={c.accent}>Equal strain</T>
    <Note x={100} y={48}>side by side, same stretch</Note>
    <rect x="44" y="76" width="112" height="22" fill={c.accent} fillOpacity="0.5" stroke={c.accent} strokeWidth="1.4" />
    <rect x="44" y="108" width="112" height="22" fill={c.primary} fillOpacity="0.25" stroke={c.primary} strokeWidth="1.4" />
    <path d="M42 66v74M158 66v74" stroke={c.ink} strokeWidth="5" />
    <Arrow x1={40} y1={103} x2={10} y2={103} color={c.ink} width={2.2} head={8} />
    <Arrow x1={160} y1={103} x2={190} y2={103} color={c.ink} width={2.2} head={8} />
    <Dimension x1={44} y1={140} x2={156} y2={140} offset={10} label="same ΔL" size={13} />
    <line x1="200" x2="200" y1="20" y2="228" stroke={c.line} strokeDasharray="4 4" />
    <T x={300} y={28} fill={c.primary}>Equal stress</T>
    <Note x={300} y={48}>in series, same force</Note>
    <rect x="232" y="92" width="56" height="22" fill={c.accent} fillOpacity="0.5" stroke={c.accent} strokeWidth="1.4" />
    <rect x="288" y="92" width="84" height="22" fill={c.primary} fillOpacity="0.25" stroke={c.primary} strokeWidth="1.4" />
    <Arrow x1={230} y1={103} x2={206} y2={103} color={c.ink} width={2.2} head={8} />
    <Arrow x1={374} y1={103} x2={396} y2={103} color={c.ink} width={2.2} head={8} />
    <Note x={330} y={140}>more stretch</Note>
    <T x={100} y={186} size={14} weight={600} mono>E = Vf·Ef + Vm·Em</T>
    <T x={300} y={186} size={14} weight={600} mono>1/E = Vf/Ef + Vm/Em</T>
    <LegendStrip x={60} y={224} gap={160} size={14} items={[
      { label: 'stiff fibre', color: c.accent, pattern: 'band' },
      { label: 'soft matrix', color: c.primary, pattern: 'band' },
    ]} />
  </>;
}

/* 7 · Layer stack and resonant cells */
function PhotonicFigure() {
  return <>
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={84 + i * 13} y="52" width="13" height="120"
      fill={i % 2 ? c.primary : c.violet} fillOpacity={i % 2 ? 0.14 : 0.45} stroke={c.axis} strokeWidth="1" />)}
    <Arrow x1={14} y1={84} x2={82} y2={84} color={c.primary} width={2.4} head={9} />
    {[0, 1, 2].map(k => <Arrow key={k} x1={84 + k * 26} y1={122 + k * 7} x2={14} y2={122 + k * 7} color={c.violet} width={2} head={8} dashed={k ? '5 3' : undefined} />)}
    <T x={48} y={74} size={14} weight={600} fill={c.primary}>in</T>
    <T x={66} y={173} size={14} weight={600} fill={c.violet}>reflections add</T>
    <T x={106} y={36}>Alternating layers</T>
    <Note x={106} y={204}>partial reflections</Note>
    <line x1="214" x2="214" y1="20" y2="228" stroke={c.line} strokeDasharray="4 4" />
    {[0, 1, 2].flatMap(col => [0, 1].map(row => {
      const x = 238 + col * 50;
      const y = 62 + row * 58;
      return <g key={col + ',' + row}>
        <path d={`M${x + 22} ${y}h-22v40h40V${y}h-12`} fill="none" stroke={c.secondary} strokeWidth="4" strokeLinejoin="round" />
      </g>;
    }))}
    <Leader points={[[286, 62], [312, 46]]} />
    <Note x={316} y={50} anchor="start">gap</Note>
    <T x={306} y={28}>Resonant cells</T>
    <Note x={306} y={204}>tuned to a frequency</Note>
    <Note x={W / 2} y={236}>both depend on frequency and geometry</Note>
  </>;
}

/* 8 · Grow, define and leave traces */
function PatterningFigure() {
  const steps = [[14, '1 · Grow film'], [146, '2 · Define gap'], [278, '3 · Leave traces']];
  return <>
    {steps.map(([x, title], index) => <g key={title}>
      <rect x={x} y="118" width="108" height="26" fill={c.primary} fillOpacity="0.16" stroke={c.axis} strokeWidth="1.6" />
      <T x={x + 54} y={48} size={15}>{title}</T>
      {index < 2 && <Arrow x1={x + 112} y1={112} x2={x + 128} y2={112} color={c.axis} width={2} head={7} />}
    </g>)}
    <rect x="14" y="104" width="108" height="14" fill={c.secondary} />
    <rect x="146" y="104" width="108" height="14" fill={c.secondary} />
    <path d="M146 86h40v18h-40zM214 86h40v18h-40z" fill={c.violet} fillOpacity="0.5" stroke={c.violet} strokeWidth="1.4" />
    <rect x="186" y="104" width="28" height="14" fill="none" stroke={rose} strokeWidth="2" strokeDasharray="3 2" />
    <path d="M278 104h40v14h-40zM346 104h40v14h-40z" fill={c.secondary} />
    <Dimension x1={318} y1={118} x2={346} y2={118} offset={22} label="gap" size={13} />
    <Note x={68} y={170}>film on support</Note>
    <Note x={200} y={170}>mask on top</Note>
    <Note x={332} y={176}>two traces</Note>
    <LegendStrip x={14} y={220} gap={126} size={14} items={[
      { label: 'film', color: c.secondary, pattern: 'band' },
      { label: 'mask', color: c.violet, pattern: 'band' },
      { label: 'support', color: c.primary, pattern: 'band' },
    ]} />
  </>;
}

/* 9 · Short diffusion paths in thin wires */
function StorageFigure() {
  return <>
    <rect x="14" y="176" width="372" height="18" fill={c.axis} fillOpacity="0.35" stroke={c.axis} strokeWidth="1.6" />
    <rect x="14" y="40" width="372" height="22" fill={c.primary} fillOpacity="0.1" stroke={c.primary} strokeDasharray="4 3" />
    <T x={200} y={56} size={14.5} weight={600} fill={c.primary}>electrolyte: ions arrive from here</T>
    <rect x="28" y="76" width="144" height="100" fill={c.secondary} fillOpacity="0.22" stroke={c.secondary} strokeWidth="2" />
    <Arrow x1={100} y1={70} x2={100} y2={168} color={c.violet} width={2.6} head={9} />
    <T x={106} y={126} anchor="start" size={14.5} fill={c.violet}>long path</T>
    {[226, 256, 286, 316, 346].map(x => <rect key={x} x={x} y="76" width="14" height="100" fill={c.secondary} fillOpacity="0.3" stroke={c.secondary} strokeWidth="2" />)}
    <Arrow x1={210} y1={120} x2={224} y2={120} color={c.violet} width={2.4} head={8} />
    <Arrow x1={376} y1={140} x2={362} y2={140} color={c.violet} width={2.4} head={8} />
    <T x={100} y={216}>Large particle</T>
    <T x={293} y={216}>Thin wires</T>
    <Note x={W / 2} y={244}>grey base: current collector · short side paths in wires</Note>
  </>;
}

/* 10 · Coupon, joint and assembly across lots */
function LotsFigure() {
  const lots = (x, y, w, h) => [2, 1].map(k => <rect key={k} x={x + k * 6} y={y - k * 6} width={w} height={h} rx="4"
    fill={c.plot} stroke={c.axis} strokeWidth="1.2" strokeDasharray="3 3" />);
  return <>
    {lots(14, 98, 108, 70)}
    <path d="M14 112H44Q51 112 55 124H82Q86 112 93 112H122V156H93Q86 156 82 144H55Q51 156 44 156H14Z"
      fill={c.primary} fillOpacity="0.14" stroke={c.axis} strokeWidth="1.8" />
    {lots(146, 98, 108, 70)}
    <path d="M150 110h66v28h-66zM184 132h66v22h-66z" fill={c.secondary} fillOpacity="0.2" stroke={c.axis} strokeWidth="1.8" />
    <circle cx="200" cy="135" r="6" fill={c.plot} stroke={c.ink} strokeWidth="2" />
    {lots(278, 98, 108, 70)}
    <path d="M278 98h108v70H278zM292 114h80v38h-80z" fill={c.primary} fillOpacity="0.16" fillRule="evenodd" stroke={c.axis} strokeWidth="1.8" />
    <Arrow x1={124} y1={70} x2={144} y2={70} color={c.axis} width={2} head={7} />
    <Arrow x1={256} y1={70} x2={276} y2={70} color={c.axis} width={2} head={7} />
    <T x={68} y={36}>Coupon</T><Note x={68} y={198}>property</Note>
    <T x={200} y={36}>Joint</T><Note x={200} y={198}>load transfer</Note>
    <T x={332} y={36}>Assembly</T><Note x={332} y={198}>service conditions</Note>
    <Note x={W / 2} y={238}>dashed outlines: repeat the test on more lots</Note>
  </>;
}

const diagrams = {
  'grains-defects-and-interfaces': {
    title: 'An interface can guide a crack',
    caption: 'Structure schematic. Three grains in a coated substrate have different orientations, marked by the short internal strokes. The local crack follows the coating–substrate interface from the right and then turns into the coating. The drawn path is a hypothesis rather than an observation.',
    height: 274, Figure: GrainsFigure,
  },
  'waves-and-energy-levels': {
    title: 'Fixed ends limit the patterns that fit',
    caption: 'Ideal wave sketches. In the same well the first pattern has one arch and the second has two. The hatched walls mark fixed zeros. The sign of an arch indicates the sign of the wave amplitude, and the two-arch pattern has four times the energy.',
    height: 254, Figure: WavesFigure,
  },
  'heat-and-charge-paths': {
    title: 'Follow each path through three elements',
    caption: 'Series model schematic. The left contact, uniform strip and right contact each add a resistance, drawn as the zigzag below each part. The same current passes through the three electrical elements. The steady thermal model assumes no heat leaks from the hatched sides.',
    height: 254, Figure: SeriesFigure,
  },
  'graphene-mechanics-evidence': {
    title: 'From a bond calculation to a part decision',
    caption: 'Three kinds of evidence. Ideal uniaxial pristine-graphene calculations at 0 K depend on the loaded direction. Lee and colleagues inferred 340 ± 50 N/m stiffness and 42 ± 4 N/m strength from tiny suspended, centre-indented specimens. A manufactured part needs its own structural evidence, including the shape + process. The three pictures are schematic.',
    height: 254, Figure: EvidenceLadder,
  },
  'from-flakes-to-film': {
    title: 'From one continuous sheet to many overlaps',
    caption: 'Transport schematic. The left arrow follows an uninterrupted single sheet. On the right, a continuous route must cross the ringed overlaps between several flakes. Differences in alignment, sliding and contacts affect real manufactured films.',
    height: 236, Figure: FlakesFigure,
  },
  'composite-load-sharing': {
    title: 'Load the phases together or in sequence',
    caption: 'Ideal geometry. The two strips on the left are side by side with common end plates and therefore experience equal strain. Two strips with equal cross-sections on the right form one load path and experience equal stress, so the softer strip stretches more.',
    height: 240, Figure: LoadSharingFigure,
  },
  'photonic-and-metamaterials': {
    title: 'Alternating layers and resonant cells',
    caption: 'Two schematic wave-control designs. On the left, reflected waves from alternating optical layers can reinforce each other. On the right, the split loops show individual resonant cells arranged in an array. Both responses depend on frequency and geometry.',
    height: 248, Figure: PhotonicFigure,
  },
  'growth-patterning-and-films': {
    title: 'Growth creates material and patterning places it',
    caption: 'Process schematic. Growth leaves a continuous film on its support. Patterning defines an area that the removal step exposes. The result has two separated traces. Verify pattern dimensions, film uniformity and adhesion on the processed support.',
    height: 236, Figure: PatterningFigure,
  },
  'nanostructured-energy-storage': {
    title: 'Small structures shorten a local path',
    caption: 'This electrode schematic contrasts transport from an exposed surface into a large region and into a thin wire. Shorter diffusion paths can help the active material. More exposed area introduces additional reaction sites, and the complete electrode and cell still require testing.',
    height: 256, Figure: StorageFigure,
  },
  'evidence-across-production-lots': {
    title: 'Use representative evidence at each step',
    caption: 'Three evidence steps. Measure a property on a coupon, test transfer of load at a joint, then test the assembly with representative supports and service conditions. Sample repeated lots, shown by the dashed outlines, when the decision also concerns production variation.',
    height: 250, Figure: LotsFigure,
  },
};

export default function Illustration({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const { Figure } = diagram;
  return <StaticFigure fitPhone title={diagram.title} caption={diagram.caption} viewBox={`0 0 ${W} ${diagram.height}`}>
    <Figure />
  </StaticFigure>;
}
