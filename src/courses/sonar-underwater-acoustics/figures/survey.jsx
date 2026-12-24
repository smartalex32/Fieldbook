import React from 'react';
import { maximumTvu } from '../labs/models.js';
import { Arcs, Area, Arrow, Bar, Bed, Boat, c, Curve, Dots, FigurePlot, Fish, Guide, Hydrophone, Label, Mark, Note, samples, School, Sea, Span, tone, Towfish } from './parts.jsx';

const rad = Math.PI / 180;

function TwoTides() {
  return <>{[[104, 'low tide', 62, '15.4 m'], [296, 'high tide', 40, '17.4 m']].map(([x, t, y, d]) => <g key={t}><Mark x={x + 34} y={20}>{t}</Mark><Sea x1={x - 88} x2={x + 88} y={y} bed={150} base={164} /><Boat x={x - 30} y={y} s={0.8} /><Span x1={x - 30} y1={y + 10} x2={x - 30} y2={148} color={tone.echo} /><Mark x={x - 20} y={128} anchor="start" color={tone.echo}>{d}</Mark></g>)}<Guide d="M16 76H384" color={tone.limit} /><Mark x={136} y={94} color={tone.limit}>chart datum</Mark><Mark x={330} y={94} color={tone.limit}>same datum</Mark><Note x={200} y={186}>the bed has not moved, and only the water has</Note></>;
}

function CrossTheLines() {
  return <><rect x="20" y="20" width="220" height="140" fill={tone.water} fillOpacity=".1" stroke={tone.frame} strokeWidth="1.600" />{[44, 72, 100, 128].map(y => <g key={y}><rect x="28" y={y - 11} width="204" height="22" fill={tone.echo} fillOpacity=".16" /><path d={`M30 ${y}H230`} stroke={tone.echo} strokeWidth="2.2" /></g>)}<path d="M150 26V154" stroke={tone.derived} strokeWidth="2.6" strokeDasharray="7 4" /><Dots points={[44, 72, 100, 128].map(y => [150, y])} color={tone.derived} open /><Mark x={254} y={48} anchor="start" color={tone.echo}>main lines</Mark><Mark x={254} y={80} anchor="start" color={tone.derived}>crossline, dashed</Mark><Mark x={254} y={112} anchor="start">rings: two passes</Mark><Mark x={254} y={130} anchor="start">over one place</Mark><Note x={130} y={182}>seen from above</Note></>;
}

function SignedChain() {
  const items = [['+19.50', 'echo', tone.echo], ['+1.00', 'draft', c.ink], ['+0.15', 'squat', c.ink], ['−0.10', 'heave', tone.fault], ['−0.85', 'tide', tone.water]];
  return <><Sea y={48} bed={160} base={172} x2={228} /><Boat x={64} y={48} s={1.1} /><Guide d="M8 78H228" color={tone.limit} /><Mark x={150} y={93} color={tone.limit}>chart datum</Mark><Span x1={64} y1={60} x2={64} y2={158} color={tone.echo} /><Mark x={74} y={124} anchor="start" color={tone.echo}>echo</Mark><Span x1={118} y1={48} x2={118} y2={78} color={tone.water} width={1.6} /><Mark x={128} y={68} anchor="start" color={tone.water}>tide</Mark><Span x1={204} y1={78} x2={204} y2={158} color={tone.derived} /><Mark x={196} y={146} anchor="end" color={tone.derived}>chart depth</Mark>{items.map(([v, t, color], k) => <g key={t}><Label x={312} y={34 + 24 * k} anchor="end" size={14} mono>{v}</Label><Mark x={324} y={34 + 24 * k} anchor="start" color={color}>{t}</Mark></g>)}<path d="M252 140H380" stroke={c.ink} strokeWidth="1.8" /><Label x={312} y={160} anchor="end" size={14} mono tone={tone.derived}>19.70</Label><Mark x={324} y={160} anchor="start" color={tone.derived}>m</Mark></>;
}

function RollMovesBeam() {
  return <>{[[104, 'level', 0], [296, 'rolled 8°', 8]].map(([x, t, a]) => <g key={t}><Mark x={x + 40} y={20}>{t}</Mark><Sea x1={x - 88} x2={x + 88} y={42} bed={150} base={162} /><g transform={`rotate(${-a} ${x} 42)`}><Boat x={x} y={42} /></g><path d={`M${x} 52L${x + 98 * Math.tan(a * rad)} 150`} stroke={tone.sent} strokeWidth="2.6" /><Guide d={`M${x} 52V150`} /><circle cx={x + 98 * Math.tan(a * rad)} cy={150} r="5" fill={tone.derived} /></g>)}<Mark x={318} y={132} anchor="start" color={tone.derived}>moved</Mark><Note x={200} y={184}>8° of tilt moves a 20 m sounding 2.8 m sideways</Note></>;
}

function LateClock() {
  const bed = [[10, 146], [150, 146], [250, 90], [390, 90]]; const shift = d => bed.map(([x, y]) => [Math.max(10, Math.min(390, x + d)), y]);
  return <><Mark x={90} y={22}>sailing this way</Mark><Arrow x1={150} y1={18} x2={196} y2={18} color={tone.echo} /><Mark x={310} y={22}>and back</Mark><Arrow x1={270} y1={18} x2={232} y2={18} color={tone.derived} /><Bed points={bed} base={166} /><path d={'M' + shift(22).map(p => p.join(' ')).join('L')} fill="none" stroke={tone.echo} strokeWidth="2.4" strokeDasharray="7 4" /><path d={'M' + shift(-22).map(p => p.join(' ')).join('L')} fill="none" stroke={tone.derived} strokeWidth="2.4" strokeDasharray="2 4" /><Span x1={178} y1={118} x2={222} y2={118} /><Mark x={104} y={122}>gap from delay</Mark><Note x={200} y={188}>on a slope, a clock error splits the two passes</Note></>;
}

const example = [['speed', 0.04], ['heave', 0.1], ['tide', 0.08], ['draft', 0.03], ['picking', 0.04]];
const combined = Math.sqrt(example.reduce((sum, [, v]) => sum + v ** 2, 0));
function Quadrature() {
  const s = 460;
  return <>{example.map(([t, v], k) => <g key={t}><Bar x={36 + 48 * k} base={132} w={32} h={v * s} color={tone.derived} text={v.toFixed(2)} /><Note x={36 + 48 * k} y={150}>{t}</Note></g>)}<Bar x={292} base={132} w={40} h={combined * s} color={tone.derived} text={combined.toFixed(2)} opacity={0.6} /><Bar x={356} base={132} w={40} h={0.29 * s - 48} color={tone.fault} dash="5 3" opacity={0.08} text="0.29" /><path d="M12 132H384" stroke={tone.frame} strokeWidth="1.8" /><Mark x={292} y={150}>combined</Mark><Mark x={356} y={168} color={tone.fault}>plain sum</Mark><Note x={150} y={186}>standard uncertainties in metres</Note></>;
}

function NinetyFive() {
  const bell = z => Math.exp(-z * z / 2);
  return <FigurePlot x={30} y={26} w={340} h={104} xDomain={[-0.45, 0.45]} yDomain={[0, 1.1]} xTicks={[[-0.281, '−0.281'], [0, '0'], [0.281, '0.281']]} xLabel="Error in depth (m)">{(px, py) => <><Area points={samples(v => bell(v / combined), -0.281, 0.281, 60)} px={px} py={py} tone={tone.derived} opacity={0.3} /><Curve points={samples(v => bell(v / combined), -0.45, 0.45, 100)} px={px} py={py} tone={tone.derived} /><Mark x={px(0)} y={py(0.35)}>95 of 100</Mark><Mark x={px(0.2)} y={py(0.82)} anchor="start">1.96 × 0.143</Mark></>}</FigurePlot>;
}

function OrderLimits() {
  return <FigurePlot x={52} y={32} w={330} h={112} xDomain={[0, 60]} yDomain={[0, 1]} xTicks={[0, 20, 40, 60]} yTicks={[[0, '0'], [0.5, '0.5'], [1, '1.0']]} xLabel="Depth (m)" yLabel="Largest allowed doubt (m)">{(px, py) => <><Curve points={samples(d => maximumTvu('order1a', d), 0, 60)} px={px} py={py} tone={tone.limit} /><Curve points={samples(d => maximumTvu('special', d), 0, 60)} px={px} py={py} tone={tone.limit} dash="7 4" /><Dots points={[[px(20), py(1.96 * combined)]]} color={tone.derived} /><Mark x={px(33)} y={py(0.74)} anchor="end">Order 1a</Mark><Mark x={px(46)} y={py(0.2)}>Special Order, dashed</Mark><Mark x={px(20) + 4} y={py(0.13)} color={tone.derived}>this survey: 0.281 m</Mark></>}</FigurePlot>;
}

const bedAt = x => 128 - 34 * Math.exp(-(((x - 292) / 16) ** 2)) + 3 * Math.sin(x / 26);
function FlaggedPoints() {
  const xs = Array.from({ length: 32 }, (_, k) => 20 + 11.6 * k);
  return <><rect x="8" y="26" width="384" height="124" fill={tone.water} fillOpacity=".08" /><Dots points={xs.map((x, k) => [x, bedAt(x) + 2 * Math.sin(k * 2.3)])} r={3.4} color={tone.echo} /><Dots points={[[104, 66], [116, 70], [128, 64], [212, 88]]} r={4} color={tone.fault} open /><Mark x={116} y={48} color={tone.fault}>fish: flagged, kept on file</Mark><Mark x={292} y={76}>real shoal: keep</Mark><Mark x={212} y={110} color={tone.fault}>?</Mark><Note x={200} y={174}>dots are soundings, and the shoal shows on several of them</Note></>;
}

function MeanHidesShoal() {
  const v = [18.6, 18.4, 18.5, 15.4, 18.6, 18.5]; const y = d => 34 + (d - 14) * 20;
  return <><rect x="20" y="28" width="196" height="122" fill={tone.water} fillOpacity=".08" stroke={tone.frame} strokeWidth="1.6" /><Dots points={v.map((d, k) => [38 + 32 * k, y(d)])} color={tone.echo} /><path d={`M20 ${y(18)}H216`} stroke={tone.derived} strokeWidth="2.6" strokeDasharray="6 4" /><Mark x={118} y={20}>one grid cell</Mark><Mark x={228} y={y(18) + 5} anchor="start" color={tone.derived}>mean of the cell: 18.0 m</Mark><Mark x={228} y={y(15.4) + 5} anchor="start">least depth: 15.4 m</Mark><Guide d={`M140 ${y(15.4)}H222`} /><Note x={200} y={176}>a ship meets the least depth, not the mean</Note></>;
}

function CrosslineGap() {
  const x = d => 40 + (d - 18.3) * 400;
  return <>{[[44, 'main line', 18.6, tone.echo], [92, 'crossline', 18.82, tone.derived]].map(([y, t, d, color]) => <g key={t}><rect x={x(d - 0.15)} y={y - 9} width={0.3 * 400} height="18" fill={color} fillOpacity=".22" /><path d={`M${x(d - 0.15)} ${y - 13}v26M${x(d + 0.15)} ${y - 13}v26`} stroke={color} strokeWidth="2.2" /><circle cx={x(d)} cy={y} r="5" fill={color} /><Mark x={x(d)} y={y - 16}>{`${t} ${d.toFixed(2)} m`}</Mark></g>)}<Span x1={x(18.6)} y1={124} x2={x(18.82)} y2={124} /><Mark x={x(18.82) + 12} y={129} anchor="start">0.22 m apart</Mark><Note x={200} y={158}>the gap itself is only known to ±0.21 m, so look closer</Note></>;
}

function ThreeQuestions() {
  return <><Mark x={70} y={18}>who calls here?</Mark><Mark x={200} y={18}>how many fish?</Mark><Mark x={330} y={18}>what lies there?</Mark>{[70, 200, 330].map(x => <Sea key={x} x1={x - 60} x2={x + 60} y={44} bed={138} base={150} />)}<Hydrophone x={92} y={96} bed={138} /><Arcs x={36} y={92} radii={[16, 28, 40]} from={-35} to={35} /><Boat x={200} y={44} s={0.7} /><Arrow x1={200} y1={54} x2={200} y2={76} color={tone.sent} /><School x={186} y={96} s={0.9} /><Towfish x={312} y={64} /><path d="M326 70L356 136" stroke={tone.sent} strokeWidth="2" /><path d="M338 138L346 122L364 126L376 138Z" fill={c.ink} fillOpacity=".5" stroke={c.ink} strokeWidth="1.8" /><Note x={70} y={170}>only listen</Note><Note x={200} y={170}>count echoes</Note><Note x={330} y={170}>picture and depth</Note></>;
}

function SameBrightness() {
  const patch = (x, seed) => Array.from({ length: 80 }, (_, k) => <rect key={k} x={x + 12 * (k % 10)} y={34 + 7 * Math.floor(k / 10)} width="12.3" height="7.3" fill={tone.echo} fillOpacity={(0.5 + 0.18 * Math.sin(k * seed)).toFixed(2)} />);
  return <><Mark x={104} y={22}>patch A</Mark><Mark x={296} y={22}>patch B</Mark>{patch(44, 2.3)}{patch(236, 3.1)}<Bed points={[[44, 138], [164, 138]]} base={158} /><Bed points={Array.from({ length: 13 }, (_, k) => [236 + 10 * k, k % 2 ? 132 : 141])} base={158} /><Note x={104} y={178}>smooth and hard</Note><Note x={296} y={178}>rough and soft</Note><Note x={200} y={116}>equally bright, for different reasons</Note></>;
}

function HearingBands() {
  const px = f => 30 + 84 * (Math.log10(f) - 1);
  return <>{[[38, 10, 1000, 'ships', tone.fault], [78, 15, 8000, 'calls of large baleen whales', tone.sent], [118, 5000, 150000, 'dolphin and porpoise clicks', tone.derived]].map(([y, a, b, t, color]) => <g key={t}><rect x={px(a)} y={y} width={px(b) - px(a)} height="16" rx="8" fill={color} fillOpacity=".3" stroke={color} strokeWidth="1.8" /><Mark x={t.startsWith('dolphin') ? 300 : (px(a) + px(b)) / 2} y={y - 6}>{t}</Mark></g>)}<path d="M30 150H384" stroke={tone.frame} strokeWidth="1.8" />{[[10, '10'], [100, '100'], [1000, '1000'], [10000, '10,000'], [100000, '100,000']].map(([f, t]) => <g key={t}><path d={`M${px(f)} 145v10`} stroke={tone.frame} strokeWidth="1.8" /><Label x={Math.min(364, px(f))} y={172} size={13} mono weight={500} tone={c.muted}>{t}</Label></g>)}<Mark x={200} y={192}>Frequency (Hz)</Mark></>;
}

function RangeHalves() {
  return <>{[[112, 66, 'quiet: 5.0 km', false], [300, 33, 'noise up 6 dB: 2.5 km', true]].map(([x, r, t, loud]) => <g key={t}><Mark x={x} y={18}>{t}</Mark><circle cx={x} cy="98" r="66" fill="none" stroke={tone.frame} strokeWidth="1.4" strokeDasharray="4 4" /><circle cx={x} cy="98" r={r} fill={tone.echo} fillOpacity=".22" stroke={tone.echo} strokeWidth="2.2" /><Hydrophone x={x} y={98} /><circle cx={x + 40} cy="66" r="5" fill={tone.sent} />{loud && <Boat x={x - 66} y={164} s={0.6} />}</g>)}<Mark x={166} y={52} anchor="start" color={tone.sent}>call</Mark><Mark x={354} y={52} anchor="start" color={tone.sent}>missed</Mark><Note x={200} y={192}>seen from above: a silent record does not mean an empty bay</Note></>;
}

function CountFromEcho() {
  return <><Mark x={96} y={20}>all echoes from 1 m³</Mark><Bar x={96} base={132} w={64} h={24} color={tone.echo} /><Mark x={96} y={152} mono>0.00001</Mark><Mark x={246} y={20}>one fish</Mark><Fish x={246} y={92} s={2.2} /><Mark x={246} y={152} mono>0.0001</Mark><Label x={174} y={122} size={22}>÷</Label><Label x={306} y={122} size={22}>=</Label><Mark x={352} y={96} color={tone.derived}>0.10 fish</Mark><Mark x={352} y={114} color={tone.derived}>in 1 m³</Mark><Note x={200} y={180}>one fish in every 10 m³, if they are all this size</Note></>;
}

function AddThenLog() {
  return <>{[[94, 'wrong: average the dB', [10, 20], 'mean 15 dB', tone.fault, 20], [306, 'right: average the power', [10, 100], 'mean 55, so 17.4 dB', tone.derived, 100]].map(([x, t, pair, out, color, full]) => <g key={t}><Mark x={x} y={14}>{t}</Mark>{pair.map((v, k) => <Bar key={v} x={x - 34 + 50 * k} base={134} w={36} h={96 * v / full} color={tone.echo} text={full === 20 ? `${v} dB` : `${v}`} />)}<path d={`M${x - 62} ${134 - 48 * (pair[0] + pair[1]) / full}H${x + 50}`} stroke={color} strokeWidth="2.6" strokeDasharray="6 4" /><path d={`M${x - 62} 134H${x + 50}`} stroke={tone.frame} strokeWidth="1.8" /><Mark x={x} y={156} color={color}>{out}</Mark></g>)}</>;
}

function KnownSphere() {
  return <><Sea y={34} bed={156} base={168} x2={214} /><Boat x={110} y={34} /><path d="M104 46L88 118M116 46L132 118" stroke={tone.sent} strokeWidth="1.8" /><circle cx="110" cy="100" r="8" fill={c.ink} fillOpacity=".5" stroke={c.ink} strokeWidth="2" /><path d="M86 38L108 93M134 38L112 93" stroke={c.muted} strokeWidth="1" /><Arrow x1={110} y1={88} x2={110} y2={52} color={tone.echo} /><Mark x={128} y={105} anchor="start">metal ball</Mark><Bar x={272} base={136} w={44} h={78} color={tone.limit} /><Bar x={340} base={136} w={44} h={62} color={tone.echo} /><path d="M236 136H380" stroke={tone.frame} strokeWidth="1.8" /><Mark x={272} y={154}>known</Mark><Mark x={340} y={154}>recorded</Mark><Mark x={340} y={66} color={tone.fault}>reads low</Mark><Note x={306} y={182}>correct by the gap</Note></>;
}

function ManyFrequencies() {
  return <>{[[72, 'fish', [58, 52, 48, 46]], [200, 'plankton', [10, 24, 46, 62]], [328, 'bubbles', [66, 44, 26, 14]]].map(([x, t, list]) => <g key={t}><Mark x={x} y={22}>{t}</Mark>{list.map((h, k) => <rect key={k} x={x - 44 + 23 * k} y={118 - h} width="17" height={h} fill={tone.echo} fillOpacity={0.3 + 0.12 * k} stroke={tone.echo} strokeWidth="1.6" />)}<path d={`M${x - 50} 118H${x + 52}`} stroke={tone.frame} strokeWidth="1.8" /><Note x={x} y={138}>low to high pitch</Note></g>)}<Note x={200} y={166}>made-up examples: the pattern of heights is the clue</Note></>;
}

function BothSides() {
  return <>{[[104, 'pass from the left', 1], [296, 'pass from the right', -1]].map(([x, t, d]) => <g key={t}><Mark x={x} y={18}>{t}</Mark><rect x={x - 88} y="28" width="176" height="100" fill={tone.water} fillOpacity=".1" /><Bed points={[[x - 88, 128], [x + 88, 128]]} base={142} /><Towfish x={x - 62 * d} y={50} /><path d={`M${x - 62 * d} 56L${x + 60 * d} 128`} stroke={tone.sent} strokeWidth="2" /><path d={`M${x} 128L${x + 60 * d} 128L${x} 93Z`} fill={tone.fault} fillOpacity=".28" /><path d={`M${x - 14} 128V104L${x} 93L${x + 14} 104V128Z`} fill={c.plot} /><path d={`M${x - 14} 128V104L${x} 93L${x + 14} 104V128Z`} fill={c.ink} fillOpacity=".35" stroke={c.ink} strokeWidth="1.8" /></g>)}<Note x={200} y={164}>each pass hides the ground behind the wreck</Note><Note x={200} y={182}>together they show both sides</Note></>;
}

function CableStates() {
  return <>{[[72, 'lying on the bed', 112, 'side-scan sees it'], [200, 'washed out below', 108, 'depth map sees it'], [328, 'buried', 138, 'neither sees it']].map(([x, t, y, n], k) => <g key={t}><Mark x={x} y={20}>{t}</Mark><rect x={x - 58} y="30" width="116" height="90" fill={tone.water} fillOpacity=".1" /><Bed points={k === 1 ? [[x - 58, 120], [x - 34, 120], [x, 138], [x + 34, 120], [x + 58, 120]] : [[x - 58, 120], [x + 58, 120]]} base={156} /><circle cx={x} cy={y} r="7" fill={c.plot} stroke={k === 2 ? tone.fault : c.ink} strokeWidth="3" strokeDasharray={k === 2 ? '3 2' : undefined} /><Arrow x1={x} y1={48} x2={x} y2={k === 2 ? 114 : 94} color={tone.sent} /><Note x={x} y={176}>{n}</Note></g>)}</>;
}

function GapBelowTowfish() {
  return <><rect x="20" y="34" width="360" height="94" fill={tone.echo} fillOpacity=".3" stroke={tone.frame} strokeWidth="1.6" /><rect x="176" y="34" width="48" height="94" fill={c.plot} /><rect x="176" y="34" width="48" height="94" fill={tone.fault} fillOpacity=".18" /><path d="M200 34V128" stroke={c.ink} strokeWidth="1.6" strokeDasharray="4 4" /><Mark x={98} y={104}>no cable seen</Mark><Mark x={302} y={64}>no cable seen</Mark><Mark x={200} y={22} color={tone.fault}>weak strip under the towfish</Mark><Label x={200} y={88} size={18} tone={tone.fault}>?</Label><Note x={200} y={152}>seen from above. Report the strip as not searched,</Note><Note x={200} y={170}>and cover it from a line to one side</Note></>;
}

export default {
  'corrections-and-uncertainty-introduction': [194, TwoTides], 'cross-the-lines': [190, CrossTheLines],
  'reducing-soundings-to-a-datum': [180, SignedChain], 'roll-moves-the-beam': [192, RollMovesBeam], 'late-clock-on-a-slope': [196, LateClock],
  'uncertainty-and-survey-standards': [194, Quadrature], 'ninety-five-in-a-hundred': [176, NinetyFive], 'order-limits': [190, OrderLimits],
  'from-soundings-to-bathymetry': [182, FlaggedPoints], 'mean-hides-the-shoal': [184, MeanHidesShoal], 'crossline-gap': [166, CrosslineGap],
  'ocean-applications-introduction': [178, ThreeQuestions], 'same-brightness': [186, SameBrightness],
  'listening-to-marine-life': [200, HearingBands], 'listening-range-halves': [200, RangeHalves],
  'fisheries-and-water-column-acoustics': [188, CountFromEcho], 'add-before-the-log': [166, AddThenLog], 'known-sphere': [190, KnownSphere], 'many-frequencies': [174, ManyFrequencies],
  'archaeology-and-infrastructure-surveys': [190, BothSides], 'cable-states': [184, CableStates], 'gap-below-the-towfish': [178, GapBelowTowfish],
};
