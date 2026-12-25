import React from 'react';
import { airyBrightness, fieldOfViewDeg, flatBlockRay, imageHeight } from '../labs/models.js';
import { AngleArc, Arrow, c, Curve, Dot, FigurePlot, Glass, Guide, Leaf, Lens, Line, Mark, Note, Picture, Ray, samples, show, Span, tone } from './parts.jsx';

const radians = degrees => degrees * Math.PI / 180;

function RaysBend() {
  const block = flatBlockRay({ start: [186, 42], rise: 0.52, index: 1.5, left: 252, right: 322, end: 388 });
  return <><Mark x={82} y={20}>light leaves every point</Mark><Leaf x={76} y={150} s={1.1} /><g>{[-60, -30, 0, 30, 60, 100, 140, 180, 220].map(a => <Arrow key={a} x1={76 + 6 * Math.cos(radians(a))} y1={82 - 6 * Math.sin(radians(a))} x2={76 + 46 * Math.cos(radians(a))} y2={82 - 46 * Math.sin(radians(a))} color={tone.light} head={8} />)}</g><Dot x={76} y={82} r={4} color={tone.light} /><Line d="M172 14V170" color={c.grid} width={1.4} />
    <Mark x={286} y={20}>glass bends a ray twice</Mark><Glass x={252} y={36} w={70} h={118} /><Ray points={block} width={3} /><Guide d={`M222 ${block[1][1]}H290M292 ${block[2][1]}H360`} /><Mark x={287} y={146}>glass</Mark><Mark x={200} y={128}>air</Mark><Mark x={362} y={60}>air</Mark></>;
}

function FocusedPoints() {
  const y = 90;
  return <><Line d={`M10 ${y}H390`} color={c.grid} width={1.6} dash="4 5" /><Lens x={186} y={y} h={124} /><Line d="M306 26V154" color={tone.reading} width={4} />{[[50, tone.light, undefined], [-24, tone.second, '6 4']].map(([from, color, dash]) => [from, -imageHeight(from, 150, 120), color, dash]).map(([from, to, color, dash]) => <g key={from}>{[-46, 0, 46].map(edge => <Ray key={edge} points={[[36, y - from], [186, y + edge], [306, y + to]]} color={color} dash={dash} width={2} />)}<Dot x={36} y={y - from} color={color} /><Dot x={306} y={y + to} color={color} /></g>)}<Mark x={46} y={176}>scene points</Mark><Mark x={186} y={176}>lens</Mark><Mark x={306} y={176} color={tone.reading}>detector</Mark><Mark x={320} y={y - 18} anchor="start" color={tone.second}>image of</Mark><Mark x={320} y={y - 1} anchor="start" color={tone.second}>lower point</Mark><Mark x={320} y={y + 40} anchor="start" color={tone.light}>image of</Mark><Mark x={320} y={y + 57} anchor="start" color={tone.light}>upper point</Mark></>;
}

const spot = (cells, scale, gain = 1) => Array.from({ length: cells }, (_, r) => Array.from({ length: cells }, (_, k) => gain * airyBrightness(Math.hypot(r - (cells - 1) / 2, k - (cells - 1) / 2) / scale) ** 0.5));
function OpeningEffects() {
  const row = (y, gap, name, scale) => <g><Mark x={12} y={y - 50} anchor="start">{name}</Mark>{(gap > 20 ? [-1, -0.5, 0, 0.5, 1] : [-0.3, 0, 0.3]).map(k => <Line key={k} d={`M14 ${y + k * 38}H76L228 ${y}`} color={tone.light} width={2} />)}<Lens x={84} y={y} h={82} /><Line d={`M70 ${y - 46}V${y - gap - 2}M70 ${y + gap + 2}V${y + 46}`} width={6} /><Line d={`M230 ${y - 36}v72`} color={tone.reading} width={4} /><Picture x={284} y={y - 45} cell={2.5} rows={spot(37, scale)} max={1} /></g>;
  return <>{row(74, 38.5, 'wide opening: more light', 3)}{row(202, 13, 'a third as wide: a ninth of the light', 9)}<Mark x={330} y={20}>one point,</Mark><Mark x={330} y={142}>enlarged</Mark><Note x={200} y={270}>each spot is brightened so that its shape shows</Note></>;
}

function BounceAndBend() {
  const [x, y] = [190, 100];
  const inside = Math.asin(Math.sin(radians(40)) / 1.5);
  const at = (angle, length, side, down) => [x + side * length * Math.sin(angle), y + down * length * Math.cos(angle)];
  return <><Glass x={10} y={y} w={380} h={92} /><Guide d={`M${x} 16V186`} /><Ray points={[at(radians(40), 108, -1, -1), [x, y]]} width={3} /><Ray points={[[x, y], at(radians(40), 108, 1, -1)]} color={tone.second} dash="6 4" /><Ray points={[[x, y], at(inside, 96, 1, 1)]} width={3} /><AngleArc cx={x} cy={y} r={40} startDeg={-130} endDeg={-90} color={tone.limit} /><AngleArc cx={x} cy={y} r={40} startDeg={-90} endDeg={-50} color={tone.limit} /><AngleArc cx={x} cy={y} r={40} startDeg={90 - inside * 180 / Math.PI} endDeg={90} color={tone.limit} /><Mark x={x - 22} y={y - 48} color={tone.limit}>40°</Mark><Mark x={x + 24} y={y - 48} color={tone.limit}>40°</Mark><Mark x={x - 10} y={y + 58} anchor="end" color={tone.limit}>25.4°</Mark><Mark x={x + 6} y={14} anchor="start">normal</Mark><Mark x={274} y={28} anchor="start" color={tone.second}>reflected</Mark><Mark x={250} y={176} anchor="start">refracted</Mark><Mark x={18} y={90} anchor="start">air, index 1.0</Mark><Mark x={18} y={122} anchor="start">glass, index 1.5</Mark></>;
}

function ThinLens() {
  const [x, y, s] = [286, 88, 1.3];
  const at = mm => x + mm * s;
  const [h, image] = [56, 14];
  return <><Line d={`M8 ${y}H392`} color={c.grid} width={1.6} /><Lens x={x} y={y} h={132} /><Ray points={[[at(-200), y - h], [x, y - h], [at(50), y + image]]} /><Ray points={[[at(-200), y - h], [at(50), y + image]]} color={tone.second} dash="7 4" /><Line d={`M${at(50)} ${y + image}L${at(62)} ${y - h + (h + image) * 62 / 50}`} width={1.6} color={tone.light} /><Arrow x1={at(-200)} y1={y} x2={at(-200)} y2={y - h} color={c.ink} width={3.4} head={10} /><Arrow x1={at(50)} y1={y} x2={at(50)} y2={y + image} color={tone.total} width={3.2} head={8} />
    <Dot x={at(40)} y={y} r={4} color={tone.limit} /><Guide d={`M${at(40)} ${y - 4}V44`} color={tone.limit} /><Mark x={at(40)} y={36} color={tone.limit}>focal point</Mark><Mark x={at(-200) + 12} y={24} anchor="start">object</Mark><Mark x={at(50) + 8} y={y + image + 18} color={tone.total}>image</Mark><Span x1={at(-200)} x2={x} y1={172} y2={172} /><Mark x={at(-100)} y={192}>u = 200 mm</Mark><Span x1={x} x2={at(50)} y1={172} y2={172} /><Mark x={at(25)} y={192}>v = 50 mm</Mark><Note x={200} y={216}>heights are drawn larger than lengths</Note></>;
}

function CloserObject() {
  const [x, s] = [280, 1.28];
  const at = mm => x + mm * s;
  const row = (y, u, v, name) => { const half = 34; const blur = half * Math.abs(1 - 50 / v); return <g><Mark x={12} y={y - 48} anchor="start">{name}</Mark><Line d={`M10 ${y}H390`} color={c.grid} width={1.4} /><Lens x={x} y={y} h={80} />{[-half, half].map(e => <g key={e}><Ray points={[[at(-u), y], [x, y + e]]} width={2} /><Line d={`M${x} ${y + e}L${at(Math.max(v, 50))} ${y + e * (1 - Math.max(v, 50) / v)}`} color={tone.light} /></g>)}<Dot x={at(-u)} y={y} color={c.ink} /><Line d={`M${at(50)} ${y - 40}V${y + 40}`} color={tone.reading} width={3} dash="7 4" />{blur > 1 && <Line d={`M${at(50)} ${y - blur}V${y + blur}`} color={tone.fault} width={6} />}<Dot x={at(v)} y={y} r={4.5} color={tone.total} /></g>; };
  return <>{row(70, 200, 50, 'card at 200 mm: sharp')}{row(194, 100, 200 / 3, 'card at 100 mm: blurred')}<Mark x={at(50)} y={16} color={tone.reading}>sensor</Mark><Mark x={392} y={226} anchor="end" color={tone.total}>66.7 mm</Mark><Mark x={at(50) - 8} y={260} color={tone.fault}>thick bar: blur</Mark><Note x={130} y={260}>the sensor stays at 50 mm</Note></>;
}

function VirtualImage() {
  const [x, y, s] = [226, 118, 2.4];
  const at = mm => x + mm * s;
  const h = 34;
  const m = 8 / 3;
  return <><Line d={`M8 ${y}H392`} color={c.grid} width={1.6} /><Lens x={x} y={y} h={176} /><Ray points={[[at(-25), y - h], [x, y - h], [at(56), y - h + h * 56 / 40]]} /><Ray points={[[at(-25), y - h], [x, y], [at(56), y + h * 56 / 25]]} color={tone.second} dash="7 4" /><Guide d={`M${x} ${y - h}L${at(-200 / 3)} ${y - h * m}M${at(-25)} ${y - h}L${at(-200 / 3)} ${y - h * m}`} color={tone.total} dash="3 5" /><Arrow x1={at(-25)} y1={y} x2={at(-25)} y2={y - h} color={c.ink} width={3.4} head={10} /><Arrow x1={at(-200 / 3)} y1={y} x2={at(-200 / 3)} y2={y - h * m} color={tone.total} width={3} head={10} dashed="6 4" />{[-40, 40].map(mm => <Dot key={mm} x={at(mm)} y={y} r={4} color={tone.limit} />)}<Mark x={at(-40)} y={y + 22} color={tone.limit}>focus</Mark><Mark x={at(-24)} y={y + 40}>object</Mark><Mark x={at(-200 / 3) + 12} y={24} anchor="start" color={tone.total}>virtual image</Mark><Mark x={318} y={70}>rays spread</Mark><Mark x={318} y={88}>apart</Mark></>;
}

function FieldOfView() {
  const row = (y, focal, name) => { const [lens, s] = [104, 1.9]; const reach = 230; const half = reach * 4 / focal; return <g><path d={`M${lens} ${y}L${lens + reach} ${y - half}V${y + half}Z`} fill={tone.light} fillOpacity=".2" stroke={tone.light} strokeWidth="1.8" /><path d={`M${lens} ${y}L${lens - focal * s} ${y - 4 * s}M${lens} ${y}L${lens - focal * s} ${y + 4 * s}`} stroke={tone.light} strokeWidth="1.8" /><Line d={`M${lens - focal * s} ${y - 4 * s}V${y + 4 * s}`} color={tone.reading} width={5} /><Lens x={lens} y={y} h={44} /><Line d={`M${lens + reach} ${y - 56}V${y + 56}`} width={5} /><Line d={`M${lens + reach} ${y - half}V${y + half}`} color={tone.light} width={5} /><Mark x={lens + 100} y={y + 5} color={tone.light}>{show(fieldOfViewDeg(8, focal), 1, '°')}</Mark><Mark x={12} y={y - 44} anchor="start">{name}</Mark></g>; };
  return <>{row(74, 40, '40 mm lens')}{row(202, 20, '20 mm lens')}<Mark x={12} y={112} anchor="start" color={tone.reading}>8 mm sensor</Mark><Mark x={346} y={142} anchor="start">bench</Mark></>;
}

function PupilAndLight() {
  const row = (y, half, name, share) => <g><Mark x={12} y={y - 52} anchor="start">{name}</Mark><path d={`M16 ${y - half}H92L212 ${y}L92 ${y + half}H16Z`} fill={tone.light} fillOpacity=".25" stroke={tone.light} strokeWidth="1.8" /><Lens x={92} y={y} h={92} bulge={9} /><Line d={`M80 ${y - 48}V${y - half}M80 ${y + half}V${y + 48}`} width={6} /><Line d={`M214 ${y - 30}v60`} color={tone.reading} width={5} /><rect x="250" y={y - 13} width={120} height="26" fill="none" stroke={c.axis} strokeWidth="1.6" /><rect x="250" y={y - 13} width={120 * share} height="26" fill={tone.light} fillOpacity=".5" /><Mark x={310} y={y + 32}>{share === 1 ? 'full light' : 'a quarter of the light'}</Mark></g>;
  return <>{row(74, 30, '20 mm opening, 40 mm lens: f/2', 1)}{row(200, 15, '10 mm opening, 40 mm lens: f/4', 0.25)}</>;
}

function Etendue() {
  const patch = (x, y, h, angle, reach) => { const t = Math.tan(radians(angle)); return <g><path d={`M${x} ${y - h / 2}L${x + reach} ${y - h / 2 - reach * t}V${y + h / 2 + reach * t}L${x} ${y + h / 2}Z`} fill={tone.light} fillOpacity=".2" />{[-1, 1].map(side => <Arrow key={side} x1={x} y1={y + side * h / 2} x2={x + reach} y2={y + side * (h / 2 + reach * t)} color={tone.light} head={9} />)}<Line d={`M${x} ${y - h / 2}V${y + h / 2}`} color={tone.reading} width={6} /></g>; };
  return <>{patch(52, 86, 16, 28, 96)}{patch(236, 86, 64, 6.7, 96)}<Mark x={100} y={20}>small area, wide cone</Mark><Mark x={284} y={20}>large area, narrow cone</Mark><Mark x={100} y={176} color={tone.total}>1 × 16</Mark><Mark x={192} y={176}>=</Mark><Mark x={284} y={176} color={tone.total}>16 × 1</Mark><Note x={200} y={200}>area × solid angle stays the same through a lossless system</Note></>;
}

function FocusTolerance() {
  const row = (y, half, name) => { const [x, reach] = [210, 150]; const allowed = 7; const depth = allowed * reach / half; return <g><Mark x={12} y={y - 48} anchor="start">{name}</Mark><rect x={x - depth} y={y - 38} width={2 * depth} height={76} fill={tone.reading} fillOpacity=".22" /><Line d={`M${x - reach} ${y - half}L${x + reach} ${y + half}M${x - reach} ${y + half}L${x + reach} ${y - half}`} color={tone.light} width={2.4} /><Line d={`M${x - reach} ${y - allowed}H${x + reach}M${x - reach} ${y + allowed}H${x + reach}`} color={tone.limit} width={1.6} dash="5 4" /><Dot x={x} y={y} r={4} color={tone.total} /></g>; };
  return <>{row(70, 38, 'wide cone: little room for error')}{row(190, 19, 'half as wide: twice the room')}<Mark x={12} y={256} anchor="start" color={tone.limit}>dashed: blur allowed</Mark><Mark x={388} y={256} anchor="end" color={tone.reading}>shaded: in focus</Mark></>;
}

function LensErrors() {
  const grid = Array.from({ length: 5 }, (_, k) => k / 2 - 1);
  const bend = (u, v) => { const r2 = u * u + v * v; const f = 42 * (1 - 0.13 * r2); return [334 + u * f, 82 + v * f]; };
  const line = fn => 'M' + samples(fn, -1, 1, 16).map(([, p]) => p.map(q => q.toFixed(1)).join(' ')).join('L');
  return <><Lens x={24} y={82} h={92} bulge={7} />{[[-38, 74], [-18, 106], [18, 106], [38, 74]].map(([dy, f]) => <Line key={dy} d={`M24 ${82 + dy}L122 ${82 + dy * (1 - 98 / f)}`} color={Math.abs(dy) > 30 ? tone.light : tone.second} width={2} dash={Math.abs(dy) > 30 ? undefined : '6 4'} />)}<Mark x={70} y={156}>edge rays focus</Mark><Mark x={70} y={173}>too soon</Mark>
    {[0, 1, 2, 3, 4, 5].map(k => <circle key={k} cx={172 + 11 * k} cy={82} r={2 + 3.4 * k} fill={tone.light} fillOpacity={0.4 - 0.05 * k} stroke={tone.light} strokeWidth="1.4" />)}<Mark x={202} y={156}>a point smears</Mark><Mark x={202} y={173}>near the edge</Mark>
    {grid.map(v => <g key={v}><path d={line(u => bend(u, v))} fill="none" stroke={tone.second} strokeWidth="1.8" /><path d={line(u => bend(v, u))} fill="none" stroke={tone.second} strokeWidth="1.8" /></g>)}<Mark x={334} y={156}>straight lines</Mark><Mark x={334} y={173}>bow</Mark></>;
}

function WavesAdd() {
  const strips = Array.from({ length: 12 }, (_, k) => (k + 0.5) / 6 - 1).map(at => [Math.sqrt(1 - at * at), at]);
  const chain = (x, y, s, cycles) => { let [a, b] = [0, 0]; const steps = strips.map(([size, at]) => { const turn = Math.PI * cycles * at; const from = [a, b]; a += s * size * Math.cos(turn); b -= s * size * Math.sin(turn); return [from, [a, b]]; }); const ends = steps.flat(); const middle = axis => (Math.min(...ends.map(p => p[axis])) + Math.max(...ends.map(p => p[axis]))) / 2; const parts = steps.map(pair => pair.map(p => [p[0] - middle(0) + x, p[1] - middle(1) + y])); return <g>{parts.map(([p, q], k) => <Arrow key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} color={k % 2 ? tone.second : tone.light} width={2.4} head={7} />)}</g>; };
  const row = (y, target, name) => <g><Lens x={30} y={y} h={58} bulge={6} /><Line d={`M30 ${y - 42}V${y - 30}M30 ${y + 30}V${y + 42}`} width={6} />{[-24, -12, 0, 12, 24].map(dy => <Line key={dy} d={`M30 ${y + dy}L150 ${y + target}`} color={tone.light} width={1.6} />)}{[-24, -12, 0, 12, 24].map(dy => <Dot key={dy} x={30} y={y + dy} r={3} color={tone.light} />)}<Line d={`M152 ${y - 40}v80`} color={tone.reading} width={3} /><Dot x={152} y={y + target} r={5} color={tone.total} /><Mark x={16} y={y - 50} anchor="start">{name}</Mark></g>;
  return <>{row(76, 0, 'centre: waves arrive in step')}{chain(292, 76, 19, 0)}<Mark x={292} y={106} color={tone.total}>arrows line up: bright</Mark>{row(204, -28, 'first dark ring: out of step')}{chain(292, 196, 17, 1.22)}<Mark x={292} y={258} color={tone.total}>arrows close up: dark</Mark></>;
}

const ring = 1.22 * 0.55 * 4;
const airyRows = Array.from({ length: 45 }, (_, r) => Array.from({ length: 45 }, (_, k) => airyBrightness(Math.hypot(r - 22, k - 22) / 7) ** 0.35));
function AirySpot() {
  return <><Mark x={82} y={20}>one point, seen face on</Mark><Picture x={14} y={32} cell={3} rows={airyRows} max={1} /><circle cx={81.5} cy={99.5} r={1.22 * 7 * 3} fill="none" stroke={tone.limit} strokeWidth="2" strokeDasharray="4 4" /><Note x={82} y={190}>rings brightened to show</Note>
    <FigurePlot x={194} y={44} w={188} h={114} xDomain={[-7, 7]} yDomain={[0, 1.05]} xTicks={[[-2.68, '−2.68'], 0, [2.68, '2.68']]} yTicks={[]} xLabel="Distance on the sensor (µm)">{(px, py) => <><Curve points={samples(v => airyBrightness(1.22 * v / ring), -7, 7, 160)} px={px} py={py} tone={tone.light} /><Guide d={`M${px(-2.68)} ${py(0)}V${py(0.55)}M${px(2.68)} ${py(0)}V${py(0.55)}`} color={tone.limit} width={2} /><Mark x={px(2.9)} y={py(0.62)} anchor="start" color={tone.limit}>dark ring</Mark></>}</FigurePlot><Mark x={288} y={20}>brightness across it</Mark></>;
}

function TwoBands() {
  const [s, x, y] = [1.72, 104, 118];
  const cell = 12 * s;
  return <><g stroke={c.grid} strokeWidth="1.4">{Array.from({ length: 10 }, (_, k) => <path key={k} d={`M${x - 4.5 * cell + k * cell} ${y - 4.5 * cell}v${9 * cell}M${x - 4.5 * cell} ${y - 4.5 * cell + k * cell}h${9 * cell}`} />)}</g><circle cx={x} cy={y} r={48.8 * s} fill={tone.light} fillOpacity=".2" stroke={tone.light} strokeWidth="2.4" /><circle cx={x} cy={y} r={2.68 * s} fill={tone.second} stroke={tone.second} strokeWidth="2" />
    <Mark x={214} y={48} anchor="start" color={tone.light}>10 µm light:</Mark><Mark x={214} y={66} anchor="start" color={tone.light}>97.6 µm across,</Mark><Mark x={214} y={84} anchor="start" color={tone.light}>about 8 pixels</Mark><Guide d={`M206 122H${x + 9}`} color={tone.second} /><Mark x={214} y={118} anchor="start" color={tone.second}>0.55 µm light:</Mark><Mark x={214} y={136} anchor="start" color={tone.second}>5.4 µm across,</Mark><Mark x={214} y={154} anchor="start" color={tone.second}>inside one pixel</Mark><Mark x={214} y={194} anchor="start">squares: 12 µm pixels</Mark></>;
}

function TwoPoints() {
  const cases = [[0.7, 'merged'], [1.22, 'just resolved'], [2.2, 'clear']];
  return <>{cases.map(([gap, name], k) => { const x = 14 + 128 * k; const one = v => airyBrightness(v - gap / 2); const two = v => airyBrightness(v + gap / 2); return <g key={name}><Mark x={x + 58} y={20}>{name}</Mark><FigurePlot x={x} y={32} w={116} h={96} xDomain={[-3, 3]} yDomain={[0, 2]}>{(px, py) => <><Curve points={samples(one, -3, 3, 80)} px={px} py={py} tone={tone.light} width={1.8} dash="5 3" /><Curve points={samples(two, -3, 3, 80)} px={px} py={py} tone={tone.second} width={1.8} dash="5 3" /><Curve points={samples(v => one(v) + two(v), -3, 3, 100)} px={px} py={py} tone={tone.total} width={2.8} /></>}</FigurePlot><Picture x={x + 1} y={138} cell={2} rows={Array.from({ length: 14 }, (_, r) => Array.from({ length: 57 }, (_, q) => { const u = (q - 28) * 6 / 57; const v = (r - 6.5) * 6 / 57; return airyBrightness(Math.hypot(u - gap / 2, v)) + airyBrightness(Math.hypot(u + gap / 2, v)); }))} max={1.2} /></g>; })}<Note x={200} y={190}>dashed: each point alone. solid: their sum</Note></>;
}

export default {
  'rays-bend': [180, RaysBend],
  'what-a-lens-does': [190, FocusedPoints],
  'opening-effects': [282, OpeningEffects],
  'bounce-and-bend': [200, BounceAndBend],
  'rays-and-focus': [228, ThinLens],
  'closer-object': [272, CloserObject],
  'virtual-image': [222, VirtualImage],
  'field-of-view': [266, FieldOfView],
  'apertures-and-field': [256, PupilAndLight],
  'etendue': [212, Etendue],
  'focus-tolerance': [268, FocusTolerance],
  'lens-errors': [184, LensErrors],
  'waves-add': [276, WavesAdd],
  'optical-diffraction': [206, AirySpot],
  'two-bands': [222, TwoBands],
  'two-points': [202, TwoPoints],
};
