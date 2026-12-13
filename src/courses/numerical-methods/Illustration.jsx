import React, { useId } from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { Arrow, Dimension, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

const W = 400;

function Label({ x, y, children, anchor = 'middle', tone = c.ink, size = 15, weight = 600, mono = false }) {
  return <HaloLabel x={x} y={y} anchor={anchor} fill={tone} size={size} weight={weight} mono={mono}>{children}</HaloLabel>;
}

function Diamond({ x, y, tone, size = 7 }) {
  return <path d={`M${x} ${y - size}L${x + size} ${y}L${x} ${y + size}L${x - size} ${y}Z`} fill={tone} stroke={c.plot} strokeWidth="1.5" />;
}

function FloatSpacing() {
  const x = value => 34 + (value - 1) * 166;
  const values = [1, 1.25, 1.5, 1.75, 2, 2.5, 3];
  return <StaticFigure fitPhone viewBox={`0 0 ${W} 214`} title="Binary spacing doubles at a power of two"
    caption="With three significand bits, the gap is 0.25 below 2 and 0.5 above 2. Diamonds indicate representable values in this illustrative format. Any real value between two diamonds must round to one of them.">
    <Label x={12} y={22} anchor="start" size={13} weight={650} tone={c.muted} mono>3 SIGNIFICAND BITS · ILLUSTRATIVE</Label>
    <rect x={x(1)} y={58} width={x(2) - x(1)} height={10} rx="2" fill={c.primary} fillOpacity=".18" />
    <rect x={x(2)} y={58} width={x(3) - x(2)} height={10} rx="2" fill={c.accent} fillOpacity=".18" />
    <Label x={(x(1) + x(2)) / 2} y={50} tone={c.primary}>binade [1, 2)</Label>
    <Label x={(x(2) + x(3)) / 2} y={50} tone={c.accent}>binade [2, 4)</Label>
    <line x1={x(2)} x2={x(2)} y1={56} y2={150} stroke={c.muted} strokeWidth="1.4" strokeDasharray="4 3" />
    <line x1={x(1) - 16} x2={x(3) + 16} y1={130} y2={130} stroke={c.axis} strokeWidth="2" />
    <Dimension x1={x(1.25)} y1={112} x2={x(1.5)} y2={112} offset={-8} label="0.25" color={c.primary} size={13.5} />
    <Dimension x1={x(2.5)} y1={112} x2={x(3)} y2={112} offset={-8} label="0.5" color={c.accent} size={13.5} />
    {values.map(value => <g key={value}>
      <Diamond x={x(value)} y={130} tone={value < 2 ? c.primary : c.accent} />
      <Label x={x(value)} y={160} size={14} weight={550} mono>{value}</Label>
    </g>)}
    <Label x={x(2)} y={194} size={13.5} weight={550} tone={c.muted}>power of two: gap doubles</Label>
  </StaticFigure>;
}

function Bracket() {
  const x = depth => 54 + (depth - 1) * 300;
  const y = residual => 122 - residual * 38;
  const curve = Array.from({ length: 41 }, (_, i) => {
    const depth = 1 + i / 40;
    return `${x(depth).toFixed(1)},${y(depth * depth - 2).toFixed(1)}`;
  }).join(' ');
  return <StaticFigure fitPhone viewBox={`0 0 ${W} 262`} title="Keep the half that preserves the sign change"
    caption="The point at 1.5 m has positive residual, so the next bracket runs from 1 to 1.5 m. The midpoint of that retained interval, 1.25 m, is the next query.">
    <Label x={12} y={22} anchor="start" size={13} weight={650} tone={c.muted} mono>RESIDUAL f = x² − 2 (m³/s)</Label>
    <rect x={x(1)} y={34} width={x(1.5) - x(1)} height={y(-1.2) - 34} fill={c.primary} fillOpacity=".1" />
    <line x1={x(1) - 14} x2={x(2) + 14} y1={y(0)} y2={y(0)} stroke={c.axis} strokeWidth="1.6" />
    <Label x={x(2) + 12} y={y(0) + 20} anchor="end" size={13} weight={550} tone={c.muted}>f = 0</Label>
    <polyline points={curve} fill="none" stroke={c.ink} strokeWidth="2.6" />
    <line x1={x(1.25)} x2={x(1.25)} y1={y(0) - 8} y2={y(0) + 8} stroke={c.accent} strokeWidth="2.4" />
    <Label x={x(1.25) + 6} y={y(0) + 24} anchor="start" size={13.5} tone={c.accent}>next 1.25</Label>
    {[[1, 'f < 0', 'start', 10, 18], [1.5, 'f > 0', 'end', -10, -12], [2, 'f > 0', 'end', -10, 8]].map(([depth, text, anchor, dx, dy]) => {
      const residual = depth * depth - 2;
      return <g key={depth}>
        <line x1={x(depth)} x2={x(depth)} y1={y(0)} y2={y(residual)} stroke={c.muted} strokeWidth="1.2" strokeDasharray="3 3" />
        <circle cx={x(depth)} cy={y(residual)} r="6" fill={depth === 1.5 ? c.secondary : c.ink} stroke={c.plot} strokeWidth="1.5" />
        <Label x={x(depth) + dx} y={y(residual) + dy} anchor={anchor} size={14} mono>{text}</Label>
      </g>;
    })}
    <line x1={x(1)} x2={x(1.5)} y1={200} y2={200} stroke={c.primary} strokeWidth="6" />
    <line x1={x(1.5)} x2={x(2)} y1={200} y2={200} stroke={c.muted} strokeWidth="2.4" strokeDasharray="6 5" />
    {[1, 1.5, 2].map(depth => <g key={depth}>
      <line x1={x(depth)} x2={x(depth)} y1={192} y2={208} stroke={c.ink} strokeWidth="1.6" />
      <Label x={x(depth)} y={228} size={14} weight={550} mono>{depth.toFixed(1)} m</Label>
    </g>)}
    <Label x={(x(1) + x(1.5)) / 2} y={252} tone={c.primary}>retain</Label>
    <Label x={(x(1.5) + x(2)) / 2} y={252} tone={c.muted} weight={550}>discard</Label>
  </StaticFigure>;
}

// StaticFigure mounts a second copy in the zoom dialog. Each drawing needs
// its own pattern so its fill resolves within the same SVG.
function Trapezoid({ a, b, base, qa, qb }) {
  const hatch = useId();
  return <>
    <defs>
      <pattern id={hatch} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="7" height="7" fill={c.accent} fillOpacity=".18" />
        <line x1="0" y1="0" x2="0" y2="7" stroke={c.accent} strokeWidth="2.2" />
      </pattern>
    </defs>
    <path d={`M${a} ${base}V${qa}L${b} ${qb}V${base}Z`} fill={c.primary} fillOpacity=".16" />
    <path d={`M${a} ${qa}L${b} ${qb}Q${a + 175} ${qa + 22} ${a} ${qa}Z`} fill={`url(#${hatch})`} />
  </>;
}

function Quadrature() {
  const a = 70;
  const b = 330;
  const base = 196;
  const qa = 150;
  const qb = 52;
  const curve = `M${a} ${qa}Q${a + 175} ${qa + 22} ${b} ${qb}`;
  return <StaticFigure fitPhone viewBox={`0 0 ${W} 256`} title="Trapezoid area comes from the straight line between readings"
    caption="The shaded trapezoid is the panel width times the average endpoint flow. The dashed curve is one possible true flow inside the interval. The hatched gap between the straight line and the curve is the quadrature error, here an overestimate.">
    <Trapezoid a={a} b={b} base={base} qa={qa} qb={qb} />
    <path d={`M44 34V${base}H${b + 40}`} fill="none" stroke={c.axis} strokeWidth="2" />
    <path d={`M${a} ${qa}L${b} ${qb}`} stroke={c.primary} strokeWidth="3" />
    <path d={curve} fill="none" stroke={c.secondary} strokeWidth="3" strokeDasharray="8 5" />
    {[[a, qa], [b, qb]].map(([px, py]) => <g key={px}>
      <line x1={px} x2={px} y1={py} y2={base} stroke={c.muted} strokeWidth="1.2" strokeDasharray="3 3" />
      <circle cx={px} cy={py} r="6" fill={c.ink} stroke={c.plot} strokeWidth="1.5" />
    </g>)}
    <Label x={a - 10} y={qa - 12} anchor="start" size={14} mono>q(a)</Label>
    <Label x={b - 10} y={qb - 4} anchor="end" size={14} mono>q(b)</Label>
    <Label x={182} y={82} anchor="end" size={14} tone={c.primary}>straight line</Label>
    <Label x={258} y={163} size={14} tone={c.secondary}>true flow (one possibility)</Label>
    <line x1={206} x2={236} y1={44} y2={100} stroke={c.ink} strokeWidth="1.2" />
    <Label x={196} y={38} size={14} tone={c.accent}>gap = error</Label>
    <Label x={140} y={186} size={14} tone={c.primary}>trapezoid area</Label>
    <Dimension x1={a} y1={base + 10} x2={b} y2={base + 10} offset={0} label="" color={c.muted} />
    <Label x={(a + b) / 2} y={base + 32} size={13.5} weight={550} tone={c.muted} mono>panel width h</Label>
    <Label x={14} y={26} anchor="start" size={14} weight={650} tone={c.muted}>Flow q</Label>
    <Label x={b + 40} y={base - 8} anchor="end" size={14} weight={650} tone={c.muted}>Time t</Label>
  </StaticFigure>;
}

function Discretizations() {
  const nodes = [200, 248, 296, 344, 392].map(value => value - 8);
  const rows = [42, 136, 230];
  return <StaticFigure fitPhone viewBox={`0 0 ${W} 312`} title="Point values, element basis functions and cell balances"
    caption="The finite difference stencil uses three neighbouring points. The finite element sketch shows one piecewise linear basis function. In finite volume the arrow is a shared interface flux in the balance of both cells.">
    {rows.map((top, index) => <g key={top}>
      {index > 0 && <line x1={12} x2={W - 12} y1={top - 22} y2={top - 22} stroke={c.grid} strokeWidth="1.2" />}
      <Label x={12} y={top + 14} anchor="start" size={15}>{['Finite difference', 'Finite element', 'Finite volume'][index]}</Label>
      <Label x={12} y={top + 34} anchor="start" size={13.5} weight={500} tone={c.muted}>{['point values', 'basis functions', 'cell averages'][index]}</Label>
      <line x1={nodes[0] - 10} x2={nodes[4] + 10} y1={top + 50} y2={top + 50} stroke={c.axis} strokeWidth="1.8" />
    </g>)}
    {/* Finite difference: three-point stencil at node i. */}
    <path d={`M${nodes[1]} ${rows[0] + 50}Q${nodes[2] - 24} ${rows[0] + 22} ${nodes[2]} ${rows[0] + 50}Q${nodes[2] + 24} ${rows[0] + 22} ${nodes[3]} ${rows[0] + 50}`}
      fill="none" stroke={c.primary} strokeWidth="1.8" />
    {nodes.map((px, index) => <circle key={px} cx={px} cy={rows[0] + 50} r={index >= 1 && index <= 3 ? 6.5 : 4.5}
      fill={index >= 1 && index <= 3 ? c.primary : c.plot} stroke={index >= 1 && index <= 3 ? c.plot : c.muted} strokeWidth="1.6" />)}
    {['i−1', 'i', 'i+1'].map((name, index) => <Label key={name} x={nodes[index + 1]} y={rows[0] + 74} size={14} mono>{name}</Label>)}
    {/* Finite element: hat function at node i with neighbouring hats faint. */}
    {[1, 2, 3].map(index => <path key={index} d={`M${nodes[index - 1]} ${rows[1] + 50}L${nodes[index]} ${rows[1] + 8}L${nodes[index + 1]} ${rows[1] + 50}`}
      fill={index === 2 ? c.primary : 'none'} fillOpacity={index === 2 ? 0.14 : 0}
      stroke={index === 2 ? c.primary : c.muted} strokeWidth={index === 2 ? 2.6 : 1.4} strokeDasharray={index === 2 ? undefined : '4 3'} />)}
    {nodes.map(px => <circle key={px} cx={px} cy={rows[1] + 50} r="4" fill={c.ink} />)}
    <Label x={nodes[2] + 10} y={rows[1] + 12} anchor="start" size={14} tone={c.primary} mono>φᵢ</Label>
    <Label x={nodes[2]} y={rows[1] + 74} size={13.5} weight={500} tone={c.muted}>element</Label>
    {/* Finite volume: two cells sharing a face flux. */}
    {[0, 1, 2, 3].map(index => <rect key={index} x={nodes[index]} y={rows[2] + 20} width={nodes[index + 1] - nodes[index]} height={30}
      fill={index === 1 || index === 2 ? c.secondary : c.surfaceMuted} fillOpacity={index === 1 || index === 2 ? 0.16 : 0.5}
      stroke={index === 1 || index === 2 ? c.secondary : c.muted} strokeWidth="1.6" />)}
    <Arrow x1={nodes[2] - 20} y1={rows[2] + 35} x2={nodes[2] + 22} y2={rows[2] + 35} color={c.accent} width={3} head={9} />
    <Label x={nodes[2]} y={rows[2] + 74} size={14} tone={c.accent} mono>shared flux F</Label>
  </StaticFigure>;
}

const figures = {
  'binary-floating-point': FloatSpacing,
  'bracketed-roots': Bracket,
  'numerical-quadrature': Quadrature,
  'partial-differential-equations': Discretizations,
};

export default function Illustration({ lesson }) {
  const Figure = figures[lesson.id];
  return Figure ? <Figure /> : null;
}
