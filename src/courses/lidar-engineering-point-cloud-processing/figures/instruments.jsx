import React from 'react';
import { footprint } from '../labs/scanning-models.js';
import { AngleArc, Area, Arrow, Bar, c, Curve, Dots, FigurePlot, Grid, Guide, Label, Land, Line, Mark, Note, Plane, PlaneBack, Point, samples, Span, spread, tone, Tripod } from './parts.jsx';

function SweepTriangle() {
  return <><PlaneBack x={150} y={36} /><Land points={[[8, 146], [392, 146]]} base={158} /><Guide d="M150 50V146" /><Line d="M150 50L262 146" color={tone.sent} width={2.6} /><path d="M150 50L38 146L262 146Z" fill={tone.sent} fillOpacity=".12" /><AngleArc cx={150} cy={50} r={36} startDeg={41} endDeg={90} color={tone.sent} /><Mark x={172} y={104}>θ</Mark><Mark x={142} y={104} anchor="end">height H</Mark><Mark x={144} y={128} anchor="end">nadir</Mark><Span x1={152} y1={170} x2={260} y2={170} /><Mark x={270} y={175} anchor="start">H × tan θ</Mark><Note x={326} y={64}>swath: the whole</Note><Note x={326} y={81}>lit strip, left to right</Note></>;
}

function LinesAndGaps() {
  return <><rect x="40" y="26" width="210" height="136" fill={tone.ground} fillOpacity=".1" stroke={tone.ground} strokeWidth="1.4" />{[40, 74, 108, 142].map(y => <Dots key={y} points={Array.from({ length: 14 }, (_, k) => [50 + 14.6 * k, y])} r={2.8} color={tone.echo} />)}<path d="M44 57H246" stroke={tone.fault} strokeWidth="9" strokeOpacity=".5" /><Mark x={262} y={62} anchor="start" color={tone.fault}>low bank, missed</Mark><Span x1={262} y1={109} x2={262} y2={141} /><Mark x={272} y={122} anchor="start">along-track gap</Mark><Mark x={272} y={139} anchor="start">set by the flight</Mark><Arrow x1={22} y1={150} x2={22} y2={40} color={tone.frame} width={2.4} /><Note x={145} y={180}>from above: the aircraft flies up the page</Note></>;
}

function FourPatterns() {
  const names = ['to and fro', 'polygon', 'Palmer', 'spinning'];
  return <>{names.map((t, k) => { const x = 14 + 98 * k; return <g key={t}><Mark x={x + 43} y={22}>{t}</Mark><rect x={x} y="32" width="86" height="104" fill="none" stroke={tone.frame} strokeWidth="1.4" />
    {k === 0 && <Line d={'M' + [0, 1, 2, 3, 4, 5, 6].map(i => `${x + (i % 2 ? 80 : 6)} ${130 - 15 * i}`).join('L')} color={tone.echo} width={2} />}
    {k === 1 && [0, 1, 2, 3, 4, 5, 6].map(i => <Arrow key={i} x1={x + 6} y1={128 - 14 * i} x2={x + 80} y2={124 - 14 * i} color={tone.echo} width={1.7} head={6} />)}
    {k === 2 && [0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={x + 43} cy={108 - 12 * i} rx="37" ry="20" fill="none" stroke={tone.echo} strokeWidth="1.8" />)}
    {k === 3 && [10, 19, 28, 38].map(r => <circle key={r} cx={x + 43} cy="84" r={r} fill="none" stroke={tone.echo} strokeWidth="1.8" />)}</g>; })}
    <Note x={57} y={156}>zigzag</Note><Note x={155} y={156}>parallel lines</Note><Note x={253} y={156}>ellipses</Note><Note x={351} y={156}>rings</Note><Note x={200} y={180}>the ground seen from above</Note></>;
}

function SmallSteering() {
  return <>{['tiny mirror', 'two prisms', 'phased array', 'flash'].map((t, k) => <Mark key={t} x={52 + 99 * k} y={18}>{t}</Mark>)}
    <Arrow x1={14} y1={52} x2={48} y2={84} color={tone.sent} /><path d="M34 98L66 78" stroke={tone.frame} strokeWidth="5" /><path d="M32 82L68 94" stroke={tone.frame} strokeWidth="2" strokeDasharray="4 3" /><Arrow x1={49} y1={82} x2={35} y2={37} color={tone.sent} /><Arrow x1={53} y1={87} x2={95} y2={82} color={tone.sent} dashed="5 4" />
    <path d="M124 60H138V108H130ZM150 60H166L158 108H150Z" fill={tone.water} fillOpacity=".3" stroke={tone.frame} strokeWidth="1.8" /><Line d="M106 84H150" color={tone.sent} /><Arrow x1={163} y1={84} x2={200} y2={62} color={tone.sent} />
    {[0, 1, 2, 3, 4].map(k => <g key={k}><rect x={216} y={56 + 13 * k} width="10" height="8" fill={tone.sent} /><path d={`M${230 + 5 * k} ${54 + 13 * k}v12`} stroke={tone.sent} strokeWidth="2" /></g>)}<Line d="M232 52L258 122" color={tone.sent} width={1.6} dash="4 3" /><Arrow x1={256} y1={84} x2={290} y2={70} color={tone.sent} />
    <rect x="312" y="76" width="12" height="16" fill={tone.sent} /><path d="M324 84L356 48V120Z" fill={tone.sent} fillOpacity=".2" stroke={tone.sent} strokeWidth="1.4" /><Grid x={358} y={50} cols={3} rows={6} size={11.5} color={tone.echo} />
    <Note x={52} y={142}>tilts</Note><Note x={151} y={142}>both turn</Note><Note x={250} y={142}>tiny delays aim it</Note><Note x={349} y={142}>all at once</Note></>;
}

function EdgeGaps() {
  const pts = [0, 1, 2, 3, 4, 5].map(i => [i % 2 ? 214 : 24, 150 - 24 * i]);
  return <><Mark x={118} y={18}>zigzag from above</Mark><Line d={'M' + pts.map(p => p.join(' ')).join('L')} color={tone.echo} /><Span x1={226} y1={128} x2={226} y2={78} color={tone.fault} /><Mark x={236} y={98} anchor="start" color={tone.fault}>1.0 m at the edge</Mark><Span x1={119} y1={136} x2={119} y2={116} /><Mark x={236} y={136} anchor="start">0.5 m in the middle</Mark><Note x={236} y={48} anchor="start">flight: 60 m/s</Note><Note x={236} y={65} anchor="start">120 sweeps a second</Note><Note x={200} y={174}>the average gap hides the wide ones at the turns</Note></>;
}

function SwathNumbers() {
  const patch = footprint(1200, 0.25, 20);
  return <><PlaneBack x={132} y={30} /><path d="M132 44L22 146H242Z" fill={tone.sent} fillOpacity=".13" /><Line d="M22 146L132 44L242 146" color={tone.sent} width={1.8} /><Land points={[[8, 146], [256, 146]]} base={156} /><Guide d="M132 44V146" /><Mark x={126} y={112} anchor="end">1200 m</Mark><Mark x={138} y={76} anchor="start" color={tone.sent}>20°</Mark><Span x1={22} y1={168} x2={242} y2={168} /><Mark x={132} y={186}>swath 873.5 m</Mark><Note x={132} y={206}>angle drawn too wide</Note><Mark x={328} y={18}>beam patches</Mark><circle cx="328" cy="60" r="30" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" /><Mark x={328} y={65}>0.30 m</Mark><ellipse cx="328" cy="132" rx={100 * patch.major} ry={100 * patch.minor} fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" /><Mark x={328} y={137}>0.34 m</Mark><Note x={328} y={186}>middle, then edge</Note></>;
}

function PulsesPerArea() {
  return <><rect x="24" y="52" width="250" height="48" fill={tone.echo} fillOpacity=".14" stroke={tone.echo} strokeWidth="1.8" /><Dots points={spread(130, 3).map((v, k) => [28 + 242 * v, 56 + 40 * spread(130, 8)[k]])} r={1.5} /><Span x1={24} y1={116} x2={274} y2={116} /><Mark x={149} y={134}>swath 873.5 m</Mark><Span x1={286} y1={52} x2={286} y2={100} /><Mark x={296} y={72} anchor="start">60 m flown</Mark><Mark x={296} y={89} anchor="start">in 1 second</Mark><Mark x={149} y={36} color={tone.sent}>400,000 pulses in that second</Mark><Label x={200} y={162} size={14} mono>400,000 ÷ 52,412 m² = 7.6 per m²</Label><Note x={200} y={184}>lengths are not drawn to one scale</Note></>;
}

function DensityClasses() {
  const boxes = [['QL3', 0.5], ['QL2', 2], ['this pass', 7.6], ['QL1 and QL0', 8]];
  return <>{boxes.map(([t, d], k) => { const x = 14 + 98 * k; const n = Math.round(d * 4); const side = Math.ceil(Math.sqrt(n)); const ours = k === 2; return <g key={t}><Mark x={x + 40} y={18} color={ours ? tone.echo : tone.limit}>{t}</Mark><rect x={x} y="28" width="80" height="80" fill={tone.ground} fillOpacity=".1" stroke={ours ? tone.echo : tone.limit} strokeWidth="1.8" /><path d={`M${x + 40} 28v80M${x} 68h80`} stroke={tone.frame} strokeWidth="1" /><Dots points={Array.from({ length: n }, (_, i) => [x + 80 * (i % side + 0.5) / side, 28 + 80 * (Math.floor(i / side) + 0.5) / Math.ceil(n / side)])} r={3} /><Label x={x + 40} y={128} size={13} mono>{d + ' /m²'}</Label></g>; })}<Note x={200} y={154}>each square is 2 m wide, with four 1 m cells</Note><Note x={200} y={172}>amber: the least that each level asks for</Note></>;
}

function SpacingGrows() {
  const ox = 28; const at = (deg, x) => 100 - Math.tan(deg / 57.3) * (x - ox);
  return <><Tripod x={ox} y={134} /><Line d="M8 134H392" /><path d="M120 34V134M364 26V134" stroke={tone.frame} strokeWidth="5" />{[-6, -3, 0, 3, 6, 9].map(a => <g key={a}><Line d={`M${ox + 8} ${at(a, ox + 8)}L364 ${at(a, 364)}`} color={tone.sent} width={1.3} /><Dots points={[[120, at(a, 120)], [364, at(a, 364)]]} r={3.4} /></g>)}<Mark x={132} y={52} anchor="start">1.4 cm apart</Mark><Mark x={354} y={34} anchor="end">7.0 cm apart</Mark><Mark x={120} y={154}>20 m away</Mark><Mark x={350} y={154}>100 m away</Mark><Note x={200} y={178}>the same small turn between beams, 0.04°, drawn much wider</Note></>;
}

function OneSidedView() {
  return <><rect x="8" y="78" width="384" height="44" fill={tone.frame} fillOpacity=".12" /><g><rect x="178" y="90" width="44" height="20" rx="5" fill={c.plot} stroke={c.ink} strokeWidth="2" /><circle cx="200" cy="100" r="5" fill={tone.sent} /></g><Arrow x1={228} y1={100} x2={258} y2={100} color={c.ink} />{[60, 170, 300].map((x, k) => <g key={x}><rect x={x} y="28" width={[70, 90, 60][k]} height="34" fill={tone.frame} fillOpacity=".3" stroke={tone.frame} strokeWidth="1.6" /><path d={`M${x} 62h${[70, 90, 60][k]}`} stroke={tone.echo} strokeWidth="5" /></g>)}<path d="M200 96L172 64M200 96L228 64M200 96L130 66M200 96L300 66" stroke={tone.sent} strokeWidth="1.5" strokeDasharray="4 3" /><path d="M60 28H130M170 28H260M300 28H360" stroke={tone.fault} strokeWidth="4" /><circle cx="110" cy="146" r="14" fill={tone.plants} fillOpacity=".3" stroke={tone.plants} strokeWidth="1.8" /><path d="M96 144A14 14 0 0 1 122 138" fill="none" stroke={tone.echo} strokeWidth="5" /><Mark x={200} y={18} color={tone.fault}>backs of the houses: never seen</Mark><Mark x={150} y={152} anchor="start" color={tone.echo}>faces towards the road: scanned</Mark><Note x={200} y={182}>a street from above</Note></>;
}

function TracksFromSpace() {
  const pair = [60, 172, 284];
  return <><rect x="24" y="30" width="300" height="112" fill={tone.ground} fillOpacity=".12" stroke={tone.ground} strokeWidth="1.4" />{pair.map(x => <g key={x}><path d={`M${x} 142L${x + 14} 30M${x + 12} 142L${x + 26} 30`} stroke={tone.echo} strokeWidth="2.4" strokeDasharray="1.500 5" strokeLinecap="round" /></g>)}<Mark x={128} y={90}>no data</Mark><Mark x={240} y={90}>no data</Mark><Mark x={174} y={20}>six tracks in three pairs</Mark><circle cx="362" cy="74" r="20" fill={tone.echo} fillOpacity=".25" stroke={tone.echo} strokeWidth="2" /><Mark x={362} y={78}>25 m</Mark><Note x={362} y={110}>GEDI</Note><Note x={362} y={127}>patch</Note><Note x={200} y={166}>samples along lines, blank land between them</Note></>;
}

const axes = (x, y, r, color, names, turn = 0) => { const at = a => [x + r * Math.cos((a + turn) / 57.3), y - r * Math.sin((a + turn) / 57.3)]; const [ux, uy] = at(0); const [vx, vy] = at(90); return <g><Arrow x1={x} y1={y} x2={ux} y2={uy} color={color} /><Arrow x1={x} y1={y} x2={vx} y2={vy} color={color} /><circle cx={x} cy={y} r="3.500" fill={color} /><Mark x={ux + 11 * Math.cos(turn / 57.3)} y={uy + 5 - 11 * Math.sin(turn / 57.3)} color={color}>{names[0]}</Mark><Mark x={vx - 11 * Math.sin(turn / 57.3)} y={vy + 4 - 11 * Math.cos(turn / 57.3)} color={color}>{names[1]}</Mark></g>; };
function ThreeFrames() {
  return <><Land points={[[8, 164], [392, 164]]} base={176} /><PlaneBack x={250} y={72} s={1.1} roll={-14} />{axes(250, 72, 54, tone.frame, ['x', 'z'], 14)}{axes(253, 82, 30, tone.sent, ['', ''], -24)}{axes(40, 150, 50, tone.ground, ['east', 'up'])}<Mark x={48} y={76} color={tone.ground}>map frame</Mark><Mark x={222} y={28} anchor="end">aircraft frame</Mark><Mark x={292} y={112} anchor="start" color={tone.sent}>scanner frame</Mark><Guide d="M288 106L268 92" color={tone.sent} /><Note x={200} y={198}>three sets of axes, each with its own zero point</Note></>;
}

function LeverAndBoresight() {
  return <><Mark x={104} y={18}>lever arm: how far</Mark><Mark x={304} y={18}>boresight: which way</Mark><rect x="28" y="46" width="152" height="54" rx="18" fill={tone.frame} fillOpacity=".15" stroke={tone.frame} strokeWidth="1.8" /><rect x="52" y="58" width="18" height="14" fill={tone.ground} stroke={tone.ground} /><Mark x={61} y={91} color={tone.ground}>IMU</Mark><rect x="136" y="94" width="18" height="14" fill={tone.sent} /><Arrow x1={66} y1={66} x2={142} y2={99} color={c.ink} width={2.4} /><Mark x={145} y={126} color={tone.sent}>scanner</Mark>
    <rect x="252" y="46" width="104" height="26" rx="8" fill={tone.frame} fillOpacity=".15" stroke={tone.frame} strokeWidth="1.8" /><rect x="295" y="72" width="18" height="12" fill={tone.sent} transform="rotate(8 304 78)" /><Guide d="M304 84V140" /><Arrow x1={304} y1={84} x2={294} y2={142} color={tone.sent} width={2.4} /><Mark x={314} y={128} anchor="start">true down</Mark><Mark x={286} y={128} anchor="end" color={tone.sent}>its “down”</Mark><Note x={200} y={166}>both are fixed once bolted in, then measured</Note></>;
}

function RightMoment() {
  return <><Line d="M20 60H380" dash="6 5" /><Plane x={130} y={60} /><g opacity=".7"><Plane x={236} y={60} /></g><Mark x={130} y={34}>at the flash</Mark><Mark x={236} y={34}>10 ms later</Mark><Land points={[[8, 146], [392, 146]]} base={158} /><Line d="M130 70V142" color={tone.sent} /><Guide d="M236 70V142" color={tone.fault} width={2} /><Point x={130} y={142} r={6} kind="triangle" color={tone.ground} /><Point x={236} y={142} r={6} kind="triangle" color={tone.fault} open /><Span x1={138} y1={112} x2={229} y2={112} color={tone.fault} /><Mark x={183} y={102} color={tone.fault}>0.6 m</Mark><Mark x={252} y={118} anchor="start" color={tone.fault}>wrong pose,</Mark><Mark x={252} y={135} anchor="start" color={tone.fault}>wrong place</Mark><Note x={200} y={180}>60 m/s for 0.010 s, not to scale</Note></>;
}

function WorkedGeoreference() {
  const [ox, oy, s] = [60, 128, 62];
  return <><Mark x={104} y={18}>from above</Mark><Arrow x1={ox} y1={oy} x2={ox + 110} y2={oy} color={tone.ground} width={1.6} /><Arrow x1={ox} y1={oy} x2={ox} y2={oy - 96} color={tone.ground} width={1.6} /><Mark x={ox + 118} y={oy + 18} color={tone.ground}>east</Mark><Mark x={ox - 10} y={oy - 82} anchor="end" color={tone.ground}>north</Mark><circle cx={ox} cy={oy} r="5" fill={c.ink} /><Arrow x1={ox} y1={oy} x2={ox + s} y2={oy} color={tone.sent} width={3} /><Arrow x1={ox} y1={oy} x2={ox} y2={oy - s} color={tone.echo} width={3} /><AngleArc cx={ox} cy={oy} r={34} startDeg={-84} endDeg={-6} color={c.ink} /><Mark x={ox + 42} y={oy - 32} anchor="start">turn 90°</Mark><Mark x={ox + s} y={oy - 8} anchor="start" color={tone.sent}>1 m</Mark><Note x={ox + 22} y={oy + 34}>reference point</Note>
    {[['return', '(0, 0, −79)'], ['+ lever arm', '(1, 0, −1)'], ['= in the aircraft', '(1, 0, −80)'], ['after the turn', '(0, 1, −80)'], ['+ aircraft at', '(100, 200, 80)'], ['= on the map', '(100, 201, 0)']].map(([t, v], k) => <g key={t}><Mark x={206} y={32 + 25 * k} anchor="start" color={k === 5 ? tone.echo : c.ink}>{t}</Mark><Label x={394} y={32 + 25 * k} anchor="end" size={13} mono tone={k === 5 ? tone.echo : undefined}>{v.replace(/, /g, ',')}</Label></g>)}</>;
}

function BeamAsVector() {
  return <><rect x="70" y="20" width="16" height="12" fill={tone.sent} /><Guide d="M78 32V150" /><Line d="M78 32L146 150" color={tone.sent} width={3} /><Point x={146} y={150} r={6} kind="triangle" color={tone.ground} /><AngleArc cx={78} cy={32} r={44} startDeg={60} endDeg={90} color={tone.sent} /><Mark x={92} y={92}>30°</Mark><Mark x={124} y={88} anchor="start" color={tone.sent}>range R</Mark><Arrow x1={78} y1={164} x2={146} y2={164} color={c.ink} /><Mark x={112} y={183}>x</Mark><Arrow x1={56} y1={32} x2={56} y2={150} color={c.ink} /><Mark x={40} y={96}>z</Mark><Label x={226} y={74} anchor="start" size={14} mono>x = R sin 30°</Label><Label x={226} y={100} anchor="start" size={14} mono>z = −R cos 30°</Label><Note x={226} y={126} anchor="start">minus: z points up</Note></>;
}

function BetweenPoses() {
  const path = x => 88 - 26 * Math.sin((x - 40) / 62); const knots = [40, 120, 200, 280, 360];
  return <><Curve points={samples(path, 40, 360, 60)} px={v => v} py={v => v} tone={tone.ground} />{knots.map((x, k) => <g key={x}><circle cx={x} cy={path(x)} r="6" fill={tone.ground} /><Label x={x} y={path(x) - 13} size={13} mono>{['0.0', '0.1', '0.2', '0.3', '0.4'][k]}</Label></g>)}<circle cx="232" cy={path(232)} r="7" fill={c.plot} stroke={tone.echo} strokeWidth="2.6" /><Guide d={`M232 ${path(232) + 9}V136`} color={tone.echo} /><Mark x={232} y={152} color={tone.echo}>pulse at 0.24 s: 40% of the way</Mark><Mark x={14} y={24} anchor="start" color={tone.ground}>known poses, times in seconds</Mark><Note x={200} y={176}>a real solution fills in with the motion sensor, not a straight line</Note></>;
}

function OffsetAndScatter() {
  const v = [0.4, 1.5, 2.1, 2.6, 3.0, 3.3, 3.9, 4.6, 5.6]; const x = q => 104 + 34 * q; const mean = v.reduce((a, b) => a + b, 0) / v.length;
  return <><Line d="M20 96H380" /><path d={`M${x(0)} 42V112`} stroke={tone.ground} strokeWidth="3" /><Mark x={x(0)} y={130} color={tone.ground}>true height</Mark><Dots points={v.map(q => [x(q), 96])} r={5} /><path d={`M${x(mean)} 52V112`} stroke={tone.echo} strokeWidth="2.4" strokeDasharray="6 4" /><Mark x={x(mean)} y={130} color={tone.echo}>mean</Mark><Span x1={x(0) + 2} y1={58} x2={x(mean) - 2} y2={58} color={tone.fault} /><Mark x={x(mean / 2)} y={48} color={tone.fault}>bias</Mark><Span x1={x(mean - 1.5)} y1={78} x2={x(mean + 1.5)} y2={78} /><Mark x={x(mean + 1.7)} y={74} anchor="start">scatter</Mark><Label x={200} y={160} size={14} mono>RMSE² = bias² + scatter²</Label></>;
}

function ThreeFourFive() {
  return <><path d="M60 132H172V48Z" fill={tone.echo} fillOpacity=".12" stroke="none" /><Line d="M60 132H172" color={tone.sent} width={4} /><Line d="M172 132V48" color={tone.ground} width={4} /><Line d="M60 132L172 48" color={tone.echo} width={4} /><path d="M162 132V122H172" fill="none" stroke={tone.frame} strokeWidth="1.6" /><Mark x={116} y={152}>4 cm</Mark><Mark x={182} y={96} anchor="start">3 cm</Mark><Mark x={106} y={80} anchor="end" color={tone.echo}>5 cm</Mark><Label x={236} y={64} anchor="start" size={14} mono>√(3² + 4²) = 5</Label><Note x={236} y={90} anchor="start">not 7, because the two</Note><Note x={236} y={107} anchor="start">rarely peak together</Note><Note x={200} y={176}>independent errors add like the sides of a right triangle</Note></>;
}

function NinetyFive() {
  const f = z => Math.exp(-z * z / 2);
  return <FigurePlot x={24} y={26} w={352} h={104} xDomain={[-3.4, 3.4]} yDomain={[0, 1.1]} xTicks={[[-1.96, '−1.96'], [0, '0'], [1.96, '+1.96']]} xLabel="Error, in standard deviations">{(px, py) => <><Area points={samples(f, -1.96, 1.96)} px={px} py={py} tone={tone.echo} opacity={0.3} /><Area points={samples(f, -3.4, -1.96, 30)} px={px} py={py} tone={tone.fault} opacity={0.6} /><Area points={samples(f, 1.96, 3.4, 30)} px={px} py={py} tone={tone.fault} opacity={0.6} /><Curve points={samples(f, -3.4, 3.4, 100)} px={px} py={py} tone={tone.echo} /><Mark x={px(0)} y={py(0.4)}>95 of 100</Mark><Mark x={px(2.75)} y={py(0.26)} color={tone.fault}>2 or 3</Mark><Mark x={px(-2.75)} y={py(0.26)} color={tone.fault}>2 or 3</Mark></>}</FigurePlot>;
}

function RollTilt() {
  return <><PlaneBack x={200} y={30} /><path d="M200 42L62 128M200 42L338 128" stroke={tone.sent} strokeWidth="1.8" /><Line d="M40 128H360" color={tone.ground} width={3} /><Line d="M62 146L338 110" color={tone.echo} width={2.8} dash="8 5" /><Mark x={12} y={66} anchor="start">−20°</Mark><Mark x={388} y={66} anchor="end">+20°</Mark><Mark x={14} y={164} anchor="start" color={tone.echo}>7.3 cm low</Mark><Mark x={386} y={102} anchor="end" color={tone.echo}>7.3 cm high</Mark><Mark x={200} y={120}>no change</Mark><Note x={250} y={170}>solid: flat road, dashed: as measured</Note><Note x={200} y={190}>1000 m up, scanner rolled by 0.2 mrad, tilt drawn too large</Note></>;
}

function CrossingPasses() {
  return <><rect x="20" y="28" width="210" height="116" fill={tone.ground} fillOpacity=".1" stroke={tone.ground} strokeWidth="1.4" /><path d="M20 62H230M20 108H230" stroke={tone.echo} strokeWidth="20" strokeOpacity=".22" /><Arrow x1={26} y1={62} x2={224} y2={62} color={tone.echo} /><Arrow x1={224} y1={108} x2={26} y2={108} color={tone.echo} /><path d="M126 28V144" stroke={tone.sent} strokeWidth="20" strokeOpacity=".22" /><Arrow x1={126} y1={140} x2={126} y2={32} color={tone.sent} />{[[70, 86], [182, 40]].map(([x, y]) => <Point key={x} x={x} y={y} r={6} kind="triangle" color={tone.ground} />)}<Mark x={244} y={54} anchor="start" color={tone.echo}>there and back:</Mark><Mark x={244} y={71} anchor="start" color={tone.echo}>a roll error flips</Mark><Mark x={244} y={98} anchor="start" color={tone.sent}>across: ties them</Mark><Mark x={244} y={125} anchor="start" color={tone.ground}>triangles: targets</Mark><Mark x={244} y={142} anchor="start" color={tone.ground}>kept for checking</Mark><Note x={200} y={170}>flight plan from above</Note></>;
}

function ResidualPatterns() {
  const angles = Array.from({ length: 15 }, (_, k) => -21 + 3 * k); const noise = spread(15, 5).map(v => v - 0.5); const tilt = angles.map(a => a / 21); const rms = v => Math.sqrt(v.reduce((s, q) => s + q * q, 0) / v.length); const scatter = noise.map(v => v * rms(tilt) / rms(noise));
  return <>{[['only scatter', scatter, 40], ['a hidden tilt', tilt, 236]].map(([t, values, x]) => <g key={t}><Mark x={x + 74} y={18}>{t}</Mark><FigurePlot x={x} y={30} w={148} h={92} xDomain={[-23, 23]} yDomain={[-2, 2]} xTicks={[[-20, '−20°'], [0, '0'], [20, '20°']]}>{(px, py) => <><Guide d={`M${px(-23)} ${py(0)}H${px(23)}`} /><Dots points={values.map((v, k) => [px(angles[k]), py(v)])} r={3.6} /></>}</FigurePlot></g>)}<Mark x={200} y={162}>both have the same RMSD</Mark><Note x={200} y={182}>height difference between passes, against scan angle</Note></>;
}

function LongerStick() {
  const a = 9 / 57.3; const tip = r => [30 + r * Math.cos(a), 108 - r * Math.sin(a)];
  return <><Line d="M30 108H372" color={tone.sent} width={2.4} /><Line d={`M30 108L${tip(342).join(' ')}`} color={tone.fault} width={2} dash="6 4" /><Dots points={[[150, 108], [370, 108]]} color={tone.ground} r={5} /><Span x1={150} y1={105} x2={150} y2={90} color={tone.fault} width={1.4} /><Span x1={368} y1={104} x2={368} y2={56} color={tone.fault} /><Mark x={162} y={78} color={tone.fault}>0.1 m</Mark><Mark x={360} y={84} anchor="end" color={tone.fault}>0.3 m</Mark><Mark x={150} y={130}>500 m</Mark><Mark x={366} y={130}>1500 m</Mark><Mark x={14} y={40} anchor="start">pointing off by 0.2 mrad</Mark><Note x={200} y={158}>the same small angle misses by more, further away</Note></>;
}

function ErrorSquares() {
  const parts = [['range', 0.0188], ['pointing', 0.0728], ['position', 0.03]]; let at = 150; const k = 120 / 0.00655;
  return <>{parts.map(([t, v], i) => <g key={t}><Bar x={48 + 66 * i} base={150} w={42} h={v * 1300} color={tone.echo} text={(100 * v).toFixed(1)} /><Mark x={48 + 66 * i} y={170}>{t}</Mark></g>)}<Line d="M16 150H214" /><Mark x={114} y={18}>height error of each, cm</Mark><Mark x={312} y={18}>their squares, stacked</Mark>{parts.map(([t, v], i) => { const h = v * v * k; at -= h; return <g key={t}><rect x="252" y={at} width="60" height={h} fill={tone.echo} fillOpacity={[0.55, 0.3, 0.12][i]} stroke={tone.echo} strokeWidth="1.6" /></g>; })}<Mark x={322} y={96} anchor="start">pointing</Mark><Mark x={322} y={46} anchor="start">position</Mark><Mark x={322} y={150} anchor="start">range</Mark><Mark x={290} y={170} color={tone.echo}>√ gives 8.1 cm</Mark></>;
}

function SidewaysOnASlope() {
  return <><Land points={[[20, 140], [90, 140], [250, 50], [380, 50]]} base={152} /><Dots points={[[150, 106.2]]} r={6} color={tone.ground} /><Dots points={[[196, 106.2]]} r={6} color={tone.fault} open /><Span x1={157} y1={106} x2={189} y2={106} color={tone.fault} width={1.6} /><Span x1={196} y1={99} x2={196} y2={83} color={tone.fault} width={1.6} /><Mark x={222} y={132} anchor="start" color={tone.fault}>shifted sideways</Mark><Mark x={186} y={62} anchor="end" color={tone.fault}>looks too low</Mark><Guide d="M210 120L200 112" color={tone.fault} /><Mark x={318} y={40}>on the flat: no harm</Mark><Dots points={[[300, 50]]} r={6} color={tone.ground} /><Dots points={[[346, 50]]} r={6} color={tone.fault} open /><Note x={200} y={176}>solid dot: true place. Ring: where the map puts it</Note></>;
}

export default {
  'how-scanners-sweep': [186, SweepTriangle], 'lines-and-gaps': [190, LinesAndGaps],
  'mechanical-and-solid-state-scanners': [190, FourPatterns], 'small-steering': [152, SmallSteering], 'edge-gaps': [184, EdgeGaps],
  'airborne-footprint-and-density': [214, SwathNumbers], 'pulses-per-area': [194, PulsesPerArea], 'density-classes': [182, DensityClasses],
  'terrestrial-mobile-and-space': [188, SpacingGrows], 'one-sided-view': [192, OneSidedView], 'tracks-from-space': [176, TracksFromSpace],
  'from-range-to-map-coordinates': [208, ThreeFrames], 'lever-and-boresight': [176, LeverAndBoresight], 'right-moment': [190, RightMoment],
  'direct-georeferencing': [178, WorkedGeoreference], 'beam-as-vector': [192, BeamAsVector], 'between-poses': [186, BetweenPoses],
  'statistics-for-error-budgets': [172, OffsetAndScatter], 'three-four-five': [186, ThreeFourFive], 'ninety-five': [178, NinetyFive],
  'boresight-and-strip-adjustment': [200, RollTilt], 'crossing-passes': [180, CrossingPasses], 'residual-patterns': [192, ResidualPatterns],
  'error-budgets-and-uncertainty': [180, ErrorSquares], 'longer-stick': [168, LongerStick], 'sideways-on-a-slope': [186, SidewaysOnASlope],
};
