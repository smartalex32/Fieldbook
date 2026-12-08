import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';

const cyan = 'var(--chart-secondary)';
const green = 'var(--chart-primary)';
const amber = 'var(--chart-warning)';
const muted = 'var(--muted)';
const text = 'var(--text)';

function Line({ d, color = green, dashed = false, width = 2 }) {
  return <path d={d} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dashed ? '5 4' : undefined}
    strokeLinejoin="round" strokeLinecap="round" />;
}

function Fill({ d, color = green, opacity = 0.16 }) {
  return <path d={d} fill={color} fillOpacity={opacity} />;
}

function Label({ x, y, children, center = false }) {
  return <text x={x} y={y} fill={text} stroke="none" fontSize="13" textAnchor={center ? 'middle' : 'start'}>{children}</text>;
}

function Dot({ x, y, color = green }) {
  return <circle cx={x} cy={y} r="3.5" fill={color} stroke="none" />;
}

const figures = {
  'parametric-and-implicit': {
    title: 'Generate points or test a constraint',
    caption: 'The left panel restricts the parameter to a closed segment. The right panel shows a whole circle and a query inside its boundary.',
    Body: () => <>
      <Line d="M25 78H153" color={muted} dashed />
      <Line d="M43 78H129" width={3} /><Dot x={43} y={78} /><Dot x={129} y={78} /><Dot x={86} y={78} color={cyan} />
      <Label x={43} y={65} center>A</Label><Label x={129} y={65} center>B</Label>
      <Label x={43} y={101} center>t = 0</Label><Label x={86} y={101} center>t = ½</Label><Label x={129} y={101} center>t = 1</Label>
      <Fill d="M306 77a48 48 0 1 1-96 0a48 48 0 1 1 96 0" color={cyan} />
      <circle cx="258" cy="77" r="48" fill="none" stroke={cyan} strokeWidth="2" />
      <Line d="M258 77H306" color={muted} dashed /><Dot x={258} y={77} /><Dot x={275} y={53} color={amber} />
      <Label x={255} y={98} center>C</Label><Label x={284} y={99} center>r</Label><Label x={280} y={48}>P</Label>
      <Label x={84} y={150} center>Closed segment</Label><Label x={258} y={150} center>Circle and disk</Label>
    </>,
  },
  'projection-and-closest-points': {
    title: 'Closest point on a finite rail',
    caption: 'The perpendicular foot F lies on the supporting line beyond the rail. Clamping the parameter returns endpoint B.',
    Body: () => <>
      <Line d="M25 129H317" color={muted} dashed /><Line d="M48 129H211" width={4} />
      <Line d="M272 40V129M259 129V116H272" color={muted} dashed />
      <Line d="M272 40L211 129" color={cyan} />
      <Dot x={48} y={129} /><Dot x={211} y={129} /><Dot x={272} y={129} color={muted} /><Dot x={272} y={40} color={cyan} />
      <Label x={48} y={151} center>A</Label><Label x={211} y={151} center>B</Label><Label x={272} y={151} center>F</Label>
      <Label x={279} y={34}>P</Label><Label x={148} y={67} center>Nearest on rail</Label>
    </>,
  },
  'area-volume-barycentrics': {
    title: 'Barycentric weights from three subtriangles',
    caption: 'Each weight is the signed subarea opposite its corresponding vertex divided by the whole signed area.',
    Body: () => <>
      <Fill d="M61 137L274 137L60 24Z" />
      <Fill d="M132 100L274 137L60 24Z" color={cyan} opacity={0.24} />
      <Fill d="M132 100L61 137L274 137Z" color={amber} opacity={0.22} />
      <Line d="M61 137L274 137L60 24Z" />
      <Line d="M132 100L61 137M132 100L60 24M132 100L274 137" color={muted} />
      <Dot x={132} y={100} color={cyan} />
      <Label x={45} y={151}>A</Label><Label x={282} y={141}>B</Label><Label x={44} y={26}>C</Label>
      <Label x={128} y={94}>P</Label><Label x={170} y={89}>Opposite A</Label>
      <Label x={76} y={98}>λB</Label><Label x={144} y={128}>λC</Label>
    </>,
  },
  'clip-and-overlay': {
    title: 'Areas of a two-parcel overlay',
    caption: 'The rectangles overlap in the solid centre face. Union keeps all three bounded faces. Area intersection selects only the centre face.',
    Body: () => <>
      <Fill d="M48 52H209V131H48Z" /><Fill d="M128 27H289V106H128Z" color={cyan} />
      <Fill d="M128 52H209V106H128Z" color={amber} opacity={0.33} />
      <Line d="M48 52H209V131H48Z" /><Line d="M128 27H289V106H128Z" color={cyan} dashed />
      <Label x={85} y={98} center>A only</Label><Label x={169} y={84} center>A ∩ B</Label>
      <Label x={251} y={70} center>B only</Label>
    </>,
  },
  'offset-and-simplify': {
    title: 'Inflate an obstacle by the robot radius',
    caption: 'The solid block and the dashed rounded outline show the original obstacle and the forbidden region for the centre of a circular robot.',
    Body: () => <>
      <Fill d="M106 26H221A24 24 0 0 1 245 50V116A24 24 0 0 1 221 140H106A24 24 0 0 1 82 116V50A24 24 0 0 1 106 26Z" color={cyan} />
      <Line d="M106 26H221A24 24 0 0 1 245 50V116A24 24 0 0 1 221 140H106A24 24 0 0 1 82 116V50A24 24 0 0 1 106 26Z" color={cyan} dashed />
      <Fill d="M106 50H221V116H106Z" /><Line d="M106 50H221V116H106Z" />
      <circle cx="245" cy="82" r="24" fill="none" stroke={amber} strokeWidth="2" />
      <Dot x={245} y={82} color={amber} /><Line d="M245 82H269" color={muted} />
      <Label x={164} y={88} center>Obstacle</Label><Label x={255} y={76}>r</Label>
      <Label x={165} y={158} center>Forbidden centre region</Label>
    </>,
  },
  'spatial-indexes': {
    title: 'Space partitions and object bounds',
    caption: 'The quadtree’s leaf regions divide a square without interior overlap. A hierarchy of primitive bounds can have overlapping sibling boxes.',
    Body: () => <>
      <Line d="M27 23H147V143H27ZM27 83H147M87 23V143M87 53H147M117 23V83" />
      <Dot x={101} y={36} /><Dot x={126} y={66} /><Dot x={131} y={58} /><Dot x={54} y={105} />
      <Fill d="M181 39H262V118H181Z" /><Fill d="M226 62H312V134H226Z" color={cyan} />
      <Line d="M181 39H262V118H181Z" /><Line d="M226 62H312V134H226Z" color={cyan} dashed />
      <Line d="M192 108L223 47L256 109Z" color={muted} />
      <Line d="M234 86L299 70L304 128Z" color={muted} />
      <Label x={87} y={158} center>Quadtree cells</Label><Label x={247} y={158} center>Two object bounds</Label>
    </>,
  },
  'half-edge-and-normals': {
    title: 'Opposite half-edges on a shared diagonal',
    caption: 'The first face follows C to A along the diagonal. The adjacent face follows A to C. The two directed records are twins.',
    Body: () => <>
      <Fill d="M89 137H247V25Z" /><Fill d="M89 137V25H247Z" color={cyan} />
      <Line d="M89 137H247V25H89Z" />
      <Line d="M250 35L94 145L103 132M106 143L94 145" />
      <Line d="M86 128L242 18L232 31M230 20L242 18" color={cyan} />
      <Label x={68} y={150}>A</Label><Label x={257} y={143}>B</Label><Label x={258} y={24}>C</Label><Label x={69} y={25}>D</Label>
      <Label x={121} y={57}>D → A → C</Label><Label x={172} y={124}>A → B → C</Label>
    </>,
  },
  'mesh-generation-and-simplification': {
    title: 'Resolve a narrow element and preserve edges',
    caption: 'The left triangle is wide and nearly flat even with two similar edge lengths. The right panel shows a constrained edge retained between two adjacent faces.',
    Body: () => <>
      <Fill d="M29 112L150 112L83 100Z" /><Line d="M29 112L150 112L83 100Z" />
      <Line d="M64 112Q65 108 63 104" color={amber} /><Label x={43} y={86}>Small angle</Label>
      <Fill d="M194 116L251 35L308 116Z" color={cyan} />
      <Line d="M194 116L251 35L308 116Z" color={cyan} /><Line d="M251 35V116" color={amber} width={3} />
      <Label x={250} y={144} center>Required edge</Label>
    </>,
  },
  'points-to-surfaces': {
    title: 'Samples leave an unobserved gap',
    caption: 'Measured points constrain the two arcs at the sides. The dashed continuation across the missing patch is a model choice.',
    Body: () => <>
      <Line d="M29 122Q69 59 118 54" color={cyan} />
      <Line d="M118 54Q168 39 218 54" color={muted} dashed />
      <Line d="M218 54Q270 60 308 122" color={cyan} />
      {[[30,121],[51,95],[79,73],[103,59],[118,54],[219,54],[245,63],[267,80],[288,101],[308,122]]
        .map(([x,y]) => <Dot key={x} x={x} y={y} color={cyan} />)}
      <Label x={167} y={32} center>No samples</Label><Label x={167} y={147} center>Estimated continuation</Label>
    </>,
  },
  'bezier-splines-and-nurbs': {
    title: 'A quadratic Bézier at its midpoint',
    caption: 'Interpolate the control polygon first. The midpoint between the two intermediate points lies on the Bézier curve at t = 0.5.',
    Body: () => <>
      <Line d="M43 130L170 25L297 130" color={muted} dashed />
      <Line d="M106.5 77.5H233.5" color={cyan} />
      <Line d="M43 130Q170 25 297 130" />
      <Dot x={43} y={130} /><Dot x={170} y={25} /><Dot x={297} y={130} /><Dot x={170} y={77.5} />
      <Dot x={106.5} y={77.5} color={cyan} /><Dot x={233.5} y={77.5} color={cyan} />
      <Label x={43} y={151} center>A</Label><Label x={170} y={17} center>B</Label><Label x={297} y={151} center>C</Label>
      <Label x={170} y={68} center>t = ½</Label>
    </>,
  },
  'marching-squares-and-cubes': {
    title: 'An ambiguous square with two possible pairings',
    caption: 'Alternating signs identify the four crossed edges. The marked midpoints are schematic. The corner magnitudes locate each crossing and determine the bilinear pairing.',
    Body: () => <>
      <Line d="M40 32H130V122H40ZM208 32H298V122H208Z" color={muted} />
      <Line d="M40 77L85 32M85 122L130 77" color={cyan} width={3} />
      <Line d="M208 77L253 122M253 32L298 77" width={3} />
      {[40, 208].map(x => <g key={x}>
        <Label x={x + 9} y={47}>−</Label><Label x={x + 72} y={47}>+</Label>
        <Label x={x + 9} y={110}>+</Label><Label x={x + 72} y={110}>−</Label>
      </g>)}
      <Label x={85} y={148} center>Pair around −</Label><Label x={253} y={148} center>Pair around +</Label>
    </>,
  },
  'robot-navigation': {
    title: 'Route through two free-space portals',
    caption: 'The path enters the middle polygon through the first dashed portal and leaves through the second. Confirm the final path against clearance and motion constraints.',
    Body: () => <>
      <Fill d="M31 45H125L165 67H198L227 32H309V125H227L198 104H165L125 135H31Z" color={cyan} />
      <Line d="M31 45H125L165 67H198L227 32H309V125H227L198 104H165L125 135H31Z" color={cyan} />
      <Line d="M165 67V104M198 67V104" color={muted} dashed />
      <Line d="M64 110L165 91L198 86L276 56" width={3} />
      <Dot x={64} y={110} /><Dot x={276} y={56} />
      <Label x={50} y={127}>Start</Label><Label x={262} y={48}>Goal</Label>
      <Label x={162} y={120} center>P1</Label><Label x={202} y={120} center>P2</Label>
    </>,
  },
};

export default function Illustration({ lesson }) {
  const figure = figures[lesson.id];
  if (!figure) return null;
  const { title, caption, Body } = figure;
  return <StaticFigure title={title} caption={caption} viewBox="0 0 340 170"><Body /></StaticFigure>;
}
