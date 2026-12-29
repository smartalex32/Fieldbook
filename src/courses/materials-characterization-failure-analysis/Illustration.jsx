import evidence from './figures/evidence.jsx';
import patterns from './figures/patterns.jsx';
import mechanical from './figures/mechanical.jsx';
import inspection from './figures/inspection.jsx';
import React from 'react';
import StaticFigure from '../../components/StaticFigure.jsx';
import { AngleArc, Arrow, Dimension, HaloLabel, svgColors as c } from '../../components/lab/FigureKit.jsx';

function Label(props) {
  return <HaloLabel size={15} {...props} />;
}

function SpecimenChain() {
  return <>
    <rect x="8" y="36" width="112" height="118" rx="8" fill={c.secondary} fillOpacity=".1" stroke={c.secondary} strokeWidth="2" />
    <path d="M8 54h27l15 15m0 0v45l-18 18H8m112 4H97l-12-18m0 0V48h35" fill="none" stroke={c.secondary} strokeWidth="3" />
    {[[50, 69, 'A'], [85, 118, 'B']].map(([x, y, id]) => <g key={id}>
      <circle cx={x} cy={y} r="15" stroke={id === 'A' ? c.accent : c.secondary} strokeWidth="3" fill={c.plot} />
      <Label x={x} y={y + 5}>{id}</Label>
    </g>)}
    <path d="M28 69h44" stroke={c.accent} strokeWidth="2" strokeDasharray="4 4" />
    <Label x={50} y={24}>Cut at A</Label>
    <Arrow x1={124} y1={95} x2={148} y2={95} color={c.axis} />
    <rect x="152" y="48" width="116" height="94" rx="4" stroke={c.axis} strokeWidth="1.5" fill={c.surfaceMuted} />
    <path d="M152 110h116v16H152Z" fill={c.secondary} fillOpacity=".4" stroke={c.secondary} />
    <path d="M162 110Q191 108 194 81H226Q229 108 258 110Z" fill={c.accent} fillOpacity=".28" stroke={c.accent} strokeWidth="2" />
    <path d="M194 48h32v33h-32Z" stroke={c.primary} strokeWidth="1.5" fill={c.primary} fillOpacity=".2" />
    <rect x="193" y="88" width="34" height="33" stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 3" fill="none" />
    <Arrow x1={272} y1={95} x2={296} y2={95} color={c.axis} />
    <rect x="300" y="36" width="112" height="118" rx="6" fill={c.accent} fillOpacity=".08" stroke={c.axis} strokeWidth="1.6" />
    <path d="M300 116h112v24H300Z" fill={c.secondary} fillOpacity=".3" stroke={c.secondary} />
    <path d="M300 107l13 -3 14 6 23 -3 18 4 15 -8 29 4" fill="none" stroke={c.accent} strokeWidth="2" />
    {[[327, 74, 7], [362, 88, 10], [384, 58, 5]].map(([x, y, r]) =>
      <circle key={x} cx={x} cy={y} r={r} stroke={c.accent} fill={c.plot} strokeWidth="1.6" />)}
    <Label x={64} y={181}>E-17 board</Label>
    <Label x={210} y={181}>E-17-A section</Label>
    <Label x={356} y={181}>Image crop</Label>
  </>;
}

function Microscopy() {
  return <>
    <Label x={103} y={22}>Surface height</Label>
    <Label x={313} y={22}>Through the section</Label>
    <path d="M210 12V201" stroke={c.axis} strokeDasharray="5 5" />
    <rect x="14" y="134" width="180" height="34" fill={c.surfaceMuted} stroke={c.axis} strokeWidth="1.6" />
    <path d="M14 134V120H88V93H194V134Z" stroke={c.primary} fill={c.primary} fillOpacity=".16" strokeWidth="2.2" />
    <path d="M16 102H77Q82 102 82 92V77Q82 73 90 73H115" fill="none" stroke={c.accent} strokeDasharray="5 4" strokeWidth="2" />
    <path d="M126 59h24l-12 33Z" stroke={c.accent} strokeWidth="2" fill={c.accent} fillOpacity=".18" />
    <path d="M122 55h72" stroke={c.axis} strokeWidth="6" />
    <Arrow x1={27} y1={52} x2={106} y2={52} color={c.accent} />
    <Label x={101} y={194}>Film on support</Label>
    <rect x="230" y="85" width="166" height="29" fill={c.primary} fillOpacity=".14" stroke={c.primary} strokeWidth="1.8" />
    <ellipse cx="311" cy="98" rx="20" ry="8" fill={c.violet} fillOpacity=".65" stroke={c.violet} strokeWidth="1.6" />
    {[251, 281, 311, 341, 371].map(x => <g key={x}>
      <Arrow x1={x} y1={42} x2={x} y2={151} color={c.accent} width={2} />
      <rect x={x - 14} y="157" width="28" height="12" fill={c.violet} fillOpacity={x === 311 ? 0.9 : 0.2} stroke={c.axis} />
    </g>)}
    <Label x={311} y={194}>Projected signal</Label>
  </>;
}

function CrystalPaths() {
  return <>
    {[94, 162].map(y => <g key={y}>
      <path d={`M50 ${y}H400`} stroke={c.axis} strokeWidth="1.5" />
      {Array.from({ length: 15 }, (_, i) => <circle key={i} cx={62 + i * 24} cy={y} r="5" stroke={c.axis} fill={c.surfaceMuted} />)}
    </g>)}
    <Dimension x1={50} y1={94} x2={50} y2={162} offset={18} size={16} label="d" />
    <path d="M210 94l120 69.28M180.56 145L210 94l29.44 51" stroke={c.muted} fill="none" strokeDasharray="4 4" strokeWidth="1.5" />
    {[94, 162].map((y, i) => <g key={y}>
      <Arrow x1={90} y1={y - 69.28} x2={210} y2={y} color={i ? c.secondary : c.primary} width={2.7} head={10} />
      <Arrow x1={210} y1={y} x2={330} y2={y - 69.28} color={i ? c.secondary : c.primary} width={2.7} head={10} />
    </g>)}
    <path d="M180.56 145L210 162l29.44 -17" stroke={c.accent} fill="none" strokeWidth="5" />
    <AngleArc cx={210} cy={94} r={48} startDeg={180} endDeg={210} label="θ" labelRadius={78} color={c.ink} size={16} />
    <AngleArc cx={210} cy={94} r={68} startDeg={-30} endDeg={30} label="2θ" labelRadius={89} color={c.ink} size={16} />
    <Label x={210} y={193} fill={c.accent}>Extra path · 2d sin θ</Label>
    <Label x={98} y={20} anchor="end" fill={c.primary}>Ray 1</Label>
    <Label x={76} y={78} anchor="end" fill={c.secondary}>Ray 2</Label>
  </>;
}

function Crack() {
  return <>
    <path d="M80 43H340V179H80V119L164 111L80 103Z" fill={c.primary} fillOpacity=".10" stroke={c.axis} strokeWidth="2" />
    {[107, 158, 209, 260, 311].map(x => <g key={x}>
      <Arrow x1={x} y1={40} x2={x} y2={8} color={c.secondary} head={10} width={2.5} />
      <Arrow x1={x} y1={182} x2={x} y2={214} color={c.secondary} head={10} width={2.5} />
    </g>)}
    <path d="M80 103L164 111L80 119" fill="none" stroke={c.accent} strokeWidth="3" />
    {[10, 17, 24].map(r => <circle key={r} cx="164" cy="111" r={r} fill={c.accent} fillOpacity=".1" stroke={c.accent} strokeOpacity=".4" />)}
    <path d="M164 111L203 86H226" fill="none" stroke={c.ink} strokeWidth="1.5" />
    <Label x={231} y={91} anchor="start">Crack tip</Label>
    <Dimension x1={80} y1={123} x2={164} y2={123} offset={34} label="a" size={16} />
    <Dimension x1={80} y1={43} x2={340} y2={43} offset={24} label="Width W" size={15} />
    <Label x={349} y={31} anchor="start" fill={c.secondary}>σ</Label>
    <Label x={349} y={202} anchor="start" fill={c.secondary}>σ</Label>
  </>;
}

function Radiography() {
  return [false, true].map(angled => <g key={String(angled)} transform={`translate(${angled ? 210 : 0} 0)`}>
    <Label x={105} y={22}>{angled ? 'View 2 · Separate bands' : 'View 1 · Same band'}</Label>
    <path d="M26 63H153V166H26V124H56V104H26Z" fill={c.primary} fillOpacity=".1" stroke={c.axis} strokeWidth="2" />
    <ellipse cx="118" cy="114" rx="13" ry="10" stroke={c.axis} strokeWidth="2" fill={c.plot} />
    <path d="M190 40V167" stroke={c.axis} strokeWidth="4" />
    <Arrow x1={8} x2={188} y1={angled ? 121.2 : 114} y2={angled ? 49.2 : 114} color={c.primary} width={3} />
    <Arrow x1={8} x2={188} y1={angled ? 158 : 114} y2={angled ? 86 : 114} color={c.accent} dashed="6 5" width={2.3} />
    <path className="detector-band" d={angled ? 'M190 38v32' : 'M190 104v20'} stroke={c.primary} strokeWidth="8" />
    <path className="detector-band" d={angled ? 'M190 74v23' : 'M190 104v20'} stroke={c.accent} strokeWidth="8" strokeDasharray="5 3" />
    {!angled && <>
      <Label x={118} y={95}>Void</Label>
      <Label x={66} y={149}>Wall step</Label>
    </>}
    <Label x={190} y={192} anchor="end">Detector</Label>
  </g>);
}

function MappedArea() {
  return <>
    {[0, 1].map(i => <g key={i} transform={`translate(${i * 142} 0)`}>
      <rect x="8" y="31" width="122" height="125" rx="6" fill={c.surfaceMuted} stroke={c.axis} strokeWidth="1.6" />
      {Array.from({ length: 5 }, (_, n) => <path key={n} d={`M${29 + n * 20} 32v123M9 ${53 + n * 20}h120`} stroke={c.grid} />)}
      <circle cx="40" cy="61" r="13" fill={c.plot} stroke={c.primary} strokeWidth="2" />
      <path d="M40 41V81M20 61H60" stroke={c.primary} strokeWidth="1.6" />
      <ellipse cx="78" cy="99" rx={i ? 40 : 25} ry={i ? 26 : 16} fill={c.accent} fillOpacity=".24" stroke={c.accent} strokeWidth="2.5" />
      <Label x={69} y={182}>{i ? 'After load' : 'Before load'}</Label>
    </g>)}
    <path d="M154 99H269" stroke={c.secondary} strokeWidth="2.5" strokeDasharray="6 4" />
    <Arrow x1={274} y1={99} x2={295} y2={99} color={c.secondary} />
    <rect x="298" y="62" width="115" height="74" fill={c.primary} fillOpacity=".1" stroke={c.axis} strokeWidth="2" />
    <path d="M298 80H413M298 99H413M298 118H413" stroke={c.axis} strokeWidth="1.6" />
    <path d="M317 99Q350 73 391 99Z" fill={c.plot} stroke={c.accent} strokeWidth="2.5" />
    <Label x={355} y={182}>Cut section</Label>
    <Label x={139} y={21} fill={c.primary}>Insert datum</Label>
  </>;
}

function FractureFace() {
  return <>
    <path d="M20 41L377 32L403 138L364 161L24 149L18 107Q40 94 17 82Z"
      fill={c.primary} fillOpacity=".10" stroke={c.axis} strokeWidth="2" />
    <path d="M18 107Q40 94 17 82" fill="none" stroke={c.accent} strokeWidth="5" />
    {[49, 84, 124, 165, 207, 250].map((x, i) =>
      <path key={x} d={`M${x} ${47 - i}q${44 + i * 8} 44 0 ${94 + 3 * i}`}
        stroke={c.primary} strokeWidth="2.6" fill="none" />)}
    {Array.from({ length: 7 }, (_, row) => Array.from({ length: 5 }, (_, col) => {
      const x = 290 + col * 17 + (row % 2) * 7 - (row - 3) ** 2 * 1.7;
      return <circle key={row + '-' + col} cx={x} cy={50 + row * 15} r={3 + (row + col) % 3}
        stroke={c.secondary} strokeWidth="1.7" fill={c.secondary} fillOpacity=".14" />;
    }))}
    <Arrow x1={92} y1={21} x2={240} y2={21} color={c.primary} width={2.4} />
    <path d="M30 95L66 164" stroke={c.accent} strokeWidth="1.6" strokeDasharray="4 3" />
    <Label x={72} y={185} fill={c.accent}>Candidate origin</Label>
    <Label x={199} y={185} fill={c.primary}>Bands</Label>
    <Label x={337} y={185} fill={c.secondary}>Final ligament</Label>
  </>;
}

const diagrams = {
  'specimens-and-controls': [
    'Follow the specimen and its image',
    'Original schematic. The intact E-17 board has two tagged joints. A perpendicular section from A supplies a raw image. Keep B for a matched comparison and retain the relationship from the image to the board, including any later crop.',
    SpecimenChain,
  ],
  'transmission-and-force-microscopy': [
    'Top surface height and thickness projection',
    'Original schematic with exaggerated thickness. A tip follows a step on the intact supported film. Transmitted electrons pass through a separately prepared thin region. The tip samples local height and the electron image includes everything down the relevant path.',
    Microscopy,
  ],
  'crystal-planes-and-wave-paths': [
    'Two paths across crystal planes',
    'Original Bragg geometry schematic. The lower ray adds two equal path segments compared with the upper ray. The distance between planes is perpendicular to them. The angle between an incident ray’s straight continuation and the outgoing ray is twice its angle to the plane.',
    CrystalPaths,
  ],
  'fracture-toughness': [
    'An edge crack under opening load',
    'Original schematic, not to scale. Opposing tensile loads open the faces of a crack extending a distance a from the free edge. The small-edge-crack geometry factor is applicable only over a restricted range of crack-to-width ratios.',
    Crack,
  ],
  'radiographic-inspection': [
    'One projection combines two possible paths',
    'Original schematic with parallel rays. A void and a notch in the entry face remove material from the X-ray paths. In view 1 both features project to the same detector band. The angled view projects the wall step and void to separate bands, shown by the solid and dashed rays. Compare the angled view with the known wall shape.',
    Radiography,
  ],
  'compare-delamination-evidence': [
    'Register the same region before and after load',
    'Original schematic. The smaller pre-load ultrasound indication and larger post-load indication share the same insert datum. A section through the selected line intersects a separation. The mapped areas and cut answer different questions.',
    MappedArea,
  ],
  'fractography-and-failure-surfaces': [
    'Trace regions to a candidate origin',
    'Original fracture-face schematic with exaggerated features. A candidate origin at a pitted edge leads into curved bands. The dotted final ligament represents a dimpled region. Compare the matching face and service load record before assigning the origin or mechanism.',
    FractureFace,
  ],
};

function Previous({ lesson }) {
  const diagram = diagrams[lesson.id];
  if (!diagram) return null;
  const [title, caption, Drawing] = diagram;
  return <StaticFigure fitPhone title={title} caption={caption} viewBox="0 0 420 222">
    <Drawing />
  </StaticFigure>;
}

const figures={...evidence, ...patterns, ...mechanical, ...inspection};
export default function Illustration({lesson,figure=lesson.figureId}){
if(!figure)return <Previous lesson={lesson}/>;
const {title,caption,viewBox,body}=figures[figure];
 return <StaticFigure fitPhone title={title} caption={caption} viewBox={viewBox}>{body()}</StaticFigure>;
}
