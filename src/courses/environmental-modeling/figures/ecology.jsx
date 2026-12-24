import React from 'react';
import { predatorPrey } from '../labs/dynamics-models.js';
import { Arrow, Box, c, Cross, Curve, FigurePlot, Fish, Flow, Frog, Mark, Note, Reeds, Region, samples, Sun, tone, Tree, Wire } from './parts.jsx';

function CountByPlace() {
  return <>
    <Region x={10} y={22} w={250} h={150} label="ecosystem" tone={tone.water} /><Region x={24} y={48} w={222} h={112} label="community" tone={c.ink} /><Region x={38} y={76} w={104} h={72} label="population" tone={tone.life} />
    <Frog x={62} y={106} /><Frog x={92} y={124} /><Frog x={118} y={104} /><Fish x={184} y={104} scale={0.9} /><Fish x={214} y={128} scale={0.9} /><Reeds x={166} y={150} h={24} />
    <path d="M276 128H392" stroke={tone.land} strokeWidth="2" /><path d="M300 128L312 148H352L364 128" fill={tone.water} fillOpacity=".25" stroke={tone.land} strokeWidth="2" /><Mark x={334} y={90}>field ditch</Mark><Mark x={334} y={107}>count: 0</Mark><Note x={135} y={192}>pool: 3 frogs in view</Note><Note x={334} y={192}>none seen here</Note>
  </>;
}

function NearButCutOff() {
  return <>
    <rect x="186" y="10" width="34" height="164" fill={tone.world} fillOpacity=".4" /><Wire d="M203 14V172" tone={c.plot} dash="10 8" width={2.4} /><Tree x={48} y={118} h={62} /><Tree x={88} y={100} h={54} /><Tree x={78} y={150} h={58} /><Mark x={70} y={174}>winter cover</Mark><ellipse cx="318" cy="96" rx="58" ry="34" fill={tone.water} fillOpacity=".34" stroke={tone.water} strokeWidth="2" /><Reeds x={352} y={92} h={22} /><Mark x={312} y={102}>breeding pool</Mark><Mark x={318} y={174}>good habitat</Mark>
    <Frog x={124} y={92} /><Flow x1={140} y1={92} x2={178} y2={92} color={tone.life} width={3} /><Cross x={203} y={92} size={9} /><Mark x={203} y={192}>road</Mark>
  </>;
}

function AddOrMultiply() {
  return <FigurePlot x={48} y={32} w={322} h={130} xDomain={[0, 12]} yDomain={[0, 320]} xTicks={[0, 3, 6, 9, 12]} yTicks={[0, 100, 200, 300]} xLabel="Months" yLabel="Individuals">{(px, py) => <><Curve points={samples(m => 100 * Math.exp(0.09 * m), 0, 12)} px={px} py={py} tone={tone.life} width={3} /><Curve points={samples(m => 100 + 9 * m, 0, 12)} px={px} py={py} tone={tone.water} width={3} dash="8 4" /><Curve points={samples(m => 100 * Math.exp(-0.15 * m), 0, 12)} px={px} py={py} tone={tone.load} width={2.6} dash="3 4" /><Mark x={px(8)} y={py(248)} anchor="end" color={tone.life}>9% of the count each month</Mark><Mark x={px(7.8)} y={py(140)} anchor="start" color={tone.water}>9 each month</Mark><Mark x={px(6.4)} y={py(52)} anchor="start" color={tone.load}>shrinking by 15%</Mark></>}</FigurePlot>;
}

function ZeroLines() {
  return <><FigurePlot x={52} y={32} w={200} h={136} xDomain={[0, 40]} yDomain={[0, 30]} xTicks={[0, 20, 40]} yTicks={[0, 15, 30]} xLabel="Prey" yLabel="Predators">{(px, py) => <>
    <Wire d={`M${px(0)} ${py(15)}H${px(40)}`} tone={tone.life} width={2.6} dash="7 4" /><Wire d={`M${px(20)} ${py(0)}V${py(30)}`} tone={tone.load} width={2.6} /><circle cx={px(20)} cy={py(15)} r="6" fill={c.ink} />{[[31, 9, 1, 1], [31, 21, -1, 1], [9, 21, -1, -1], [9, 9, 1, -1]].map(([x, y, dx, dy]) => <Arrow key={x + '-' + y} x1={px(x) - dx * 14} y1={py(y) + dy * 11} x2={px(x) + dx * 14} y2={py(y) - dy * 11} color={c.ink} width={2.6} />)}
  </>}</FigurePlot><Mark x={262} y={92} anchor="start" color={tone.life}>dashed: prey</Mark><Mark x={262} y={109} anchor="start" color={tone.life}>stay level</Mark><Mark x={262} y={44} anchor="start" color={tone.load}>upright line:</Mark><Mark x={262} y={61} anchor="start" color={tone.load}>predators level</Mark><Mark x={262} y={146} anchor="start">both level only</Mark><Mark x={262} y={163} anchor="start">at the dot</Mark></>;
}

function FourFlows() {
  return <><rect x="140" y="54" width="120" height="84" rx="8" fill={tone.life} fillOpacity=".2" stroke={tone.life} strokeWidth="2" /><Frog x={172} y={80} /><Frog x={226} y={84} /><Mark x={200} y={120}>100 frogs</Mark>
    <Flow x1={200} y1={12} x2={200} y2={50} color={tone.life} width={3.6} /><Mark x={212} y={32} anchor="start">births +20</Mark><Flow x1={200} y1={142} x2={200} y2={180} color={tone.load} width={3.6} /><Mark x={212} y={170} anchor="start">deaths −12</Mark><Flow x1={68} y1={96} x2={136} y2={96} color={tone.life} width={3.6} /><Mark x={8} y={82} anchor="start">immigrants +5</Mark><Flow x1={264} y1={96} x2={332} y2={96} color={tone.load} width={3.6} /><Mark x={392} y={82} anchor="end">emigrants −9</Mark><Note x={200} y={204}>100 + 20 + 5 − 12 − 9 = 104</Note></>;
}

function CrowdedPond() {
  const pond = (x, n, title, note) => <g><ellipse cx={x} cy="88" rx="56" ry="42" fill={tone.water} fillOpacity=".22" stroke={tone.water} strokeWidth="1.8" />{Array.from({ length: n }, (_, k) => { const a = k * 2.4; const r = Math.sqrt((k + 0.5) / n); return <Frog key={k} x={x + 42 * r * Math.cos(a)} y={88 + 29 * r * Math.sin(a)} scale={0.62} />; })}<Mark x={x} y={26}>{title}</Mark><Mark x={x} y={150}>{note}</Mark></g>;
  return <>{pond(66, 3, 'few', '+26% a month')}{pond(200, 10, 'half full', '+15% a month')}{pond(334, 20, 'full', '0% a month')}<Note x={200} y={176}>The gain per frog shrinks as the pond fills.</Note></>;
}

function SCurve() {
  const n = m => 120 / (1 + 11 * Math.exp(-0.3 * m));
  return <FigurePlot x={48} y={32} w={322} h={128} xDomain={[0, 24]} yDomain={[0, 140]} xTicks={[0, 6, 12, 18, 24]} yTicks={[0, 60, 120]} xLabel="Months" yLabel="Frogs">{(px, py) => <><Wire d={`M${px(0)} ${py(120)}H${px(24)}`} dash="6 4" tone={tone.load} width={2.2} /><Curve points={samples(n, 0, 24)} px={px} py={py} tone={tone.life} width={3.2} /><circle cx={px(8)} cy={py(60)} r="5" fill={tone.life} /><Mark x={px(0.4)} y={py(120) - 7} anchor="start" color={tone.load}>carrying capacity 120</Mark><Mark x={px(8) + 10} y={py(56)} anchor="start">fastest at half: 9 a month</Mark><Mark x={px(5.6)} y={py(12)} anchor="start">slow start: few parents</Mark></>}</FigurePlot>;
}

function NumberLine() {
  const x = n => 40 + n * 1.75;
  return <><Wire d="M30 80H382" tone={c.axis} width={2.6} />{[0, 60, 120, 180].map(n => <g key={n}><path d={`M${x(n)} 74v12`} stroke={c.axis} strokeWidth="2" /><Note x={x(n)} y={106}>{n}</Note></g>)}<circle cx={x(0)} cy="80" r="8" fill={c.plot} stroke={tone.load} strokeWidth="3" /><circle cx={x(120)} cy="80" r="8" fill={tone.life} />{[[14, 40], [52, 92], [101, 111]].map(([a, b]) => <Flow key={a} x1={x(a)} y1={58} x2={x(b)} y2={58} color={tone.life} width={3.2} />)}<Flow x1={x(186)} y1={58} x2={x(134)} y2={58} color={tone.load} width={3.2} /><Mark x={x(0) - 26} y={34} anchor="start">leaves zero</Mark><Mark x={x(120)} y={34}>settles here</Mark><Mark x={x(160)} y={128}>too many: shrinks</Mark><Mark x={x(52)} y={128}>room left: grows</Mark></>;
}

function Encounters() {
  const field = (x, prey, hunters, title) => { const at = (k, n, px) => [x + px, 38 + (k + 0.5) * 108 / n]; return <g><Mark x={x + 84} y={18}>{title}</Mark>{Array.from({ length: prey }, (_, i) => Array.from({ length: hunters }, (_, j) => { const [ax, ay] = at(i, prey, 28); const [bx, by] = at(j, hunters, 140); return <Wire key={`${i}-${j}`} d={`M${ax + 14} ${ay}L${bx - 12} ${by}`} tone={tone.land} width={1.2} />; }))}{Array.from({ length: prey }, (_, k) => { const [a, b] = at(k, prey, 28); return <Frog key={k} x={a} y={b} scale={0.66} />; })}{Array.from({ length: hunters }, (_, k) => { const [a, b] = at(k, hunters, 140); return <path key={k} d={`M${a - 10} ${b + 8}L${a} ${b - 9}L${a + 10} ${b + 8}Z`} fill={tone.load} />; })}</g>; };
  return <>{field(12, 3, 2, '3 prey, 2 hunters')}{field(214, 6, 4, '6 prey, 4 hunters')}<Mark x={96} y={168}>6 possible meetings</Mark><Mark x={298} y={168}>24 possible meetings</Mark><Note x={200} y={190}>Twice as many of both means four times the meetings.</Note></>;
}

function SharedSpace() {
  const px = n => 40 + n * 2.9;
  return <><Mark x={40} y={22} anchor="start">Space that species 1 can use: 100</Mark><rect x={px(0)} y="34" width="290" height="40" fill="none" stroke={c.ink} strokeWidth="2" /><rect x={px(0)} y="34" width={px(40) - px(0)} height="40" fill={tone.life} fillOpacity=".4" /><rect x={px(40)} y="34" width={px(70) - px(40)} height="40" fill={tone.load} fillOpacity=".34" /><Mark x={px(20)} y={59}>own: 40</Mark><Mark x={px(55)} y={59}>other: 30</Mark><Mark x={px(85)} y={59}>free: 30</Mark>
    <rect x={px(0)} y="112" width={px(60) - px(0)} height="30" fill={tone.load} fillOpacity=".14" stroke={tone.load} strokeWidth="1.6" /><Mark x={px(30)} y={132}>60 of species 2</Mark><Wire d={`M${px(0)} 110L${px(40)} 76M${px(60)} 110L${px(70)} 76`} tone={tone.load} dash="4 3" width={1.6} /><Mark x={px(63)} y={132} anchor="start">each counts as half</Mark><Note x={200} y={166}>Species 1 still grows, but at 30% of its free rate.</Note></>;
}

function InvadeWhenRare() {
  const side = (x, title, used, text, color) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><rect x="22" y="34" width="140" height="28" fill="none" stroke={c.ink} strokeWidth="2" /><rect x="22" y="34" width={140 * Math.min(1, used)} height="28" fill={color === tone.life ? tone.water : tone.load} fillOpacity=".32" /><Mark x={92} y={53}>{`${used * 100}% taken`}</Mark><Frog x={32} y={104} scale={0.9} /><Flow x1={52} y1={104} x2={92} y2={color === tone.life ? 84 : 122} color={color} width={3.2} /><Mark x={100} y={108} anchor="start">{text}</Mark></g>;
  return <>{side(6, 'weak rival, at capacity', 0.6, 'can grow', tone.life)}{side(208, 'strong rival', 1.2, 'dies out', tone.load)}<Note x={200} y={152}>Both species can live together only if each one</Note><Note x={200} y={169}>can grow while it is still rare.</Note></>;
}

function CycleLoop() {
  const run = predatorPrey({ initialPrey: 40, initialPredators: 15, months: 38.3 });
  return <><FigurePlot x={52} y={32} w={196} h={138} xDomain={[0, 50]} yDomain={[0, 35]} xTicks={[0, 20, 40]} yTicks={[0, 15, 30]} xLabel="Prey" yLabel="Predators">{(px, py) => <><Curve points={run.map(p => [p.prey, p.predators])} px={px} py={py} tone={tone.life} width={3} /><circle cx={px(20)} cy={py(15)} r="5.5" fill={c.ink} /><circle cx={px(40)} cy={py(15)} r="6" fill={tone.life} />{[60, 330].map(k => { const [a, b] = [run[k], run[k + 6]]; return <Arrow key={k} x1={px(a.prey)} y1={py(a.predators)} x2={px(b.prey)} y2={py(b.predators)} color={tone.life} width={3} />; })}</>}</FigurePlot><Mark x={262} y={48} anchor="start">Much prey feeds</Mark><Mark x={262} y={65} anchor="start">more predators.</Mark><Mark x={262} y={93} anchor="start">They eat it down,</Mark><Mark x={262} y={110} anchor="start">then starve.</Mark><Mark x={262} y={138} anchor="start">The prey recovers</Mark><Mark x={262} y={155} anchor="start">and it repeats.</Mark></>;
}

function FoodWeb() {
  const node = (x, y, text, color, w = 84) => <Box x={x - w / 2} y={y - 16} w={w} h={32} lines={[text]} tone={color} size={13} />;
  return <><Sun x={36} y={176} r={11} /><Wire d="M58 176H94" tone={c.warning} dash="5 4" /><Arrow x1={84} y1={176} x2={100} y2={176} color={c.warning} width={2.4} />
    <Flow x1={134} y1={158} x2={112} y2={120} color={tone.life} /><Flow x1={160} y1={158} x2={204} y2={120} color={tone.life} /><Flow x1={106} y1={86} x2={140} y2={48} color={tone.life} /><Flow x1={212} y1={86} x2={182} y2={48} color={tone.life} /><Flow x1={206} y1={34} x2={304} y2={84} color={tone.land} dash="5 4" /><Flow x1={258} y1={104} x2={284} y2={104} color={tone.land} dash="5 4" /><Flow x1={192} y1={170} x2={292} y2={122} color={tone.land} dash="5 4" /><Flow x1={334} y1={122} x2={334} y2={160} color={tone.store} /><Flow x1={288} y1={178} x2={196} y2={180} color={tone.store} />
    {node(160, 32, 'fish', tone.water)}{node(100, 104, 'tadpoles', tone.life)}{node(216, 104, 'snails', tone.life)}{node(148, 176, 'algae', tone.life)}{node(334, 104, 'decomposers', tone.land, 96)}{node(334, 178, 'nutrients', tone.store)}<Mark x={278} y={48} anchor="start">dead matter</Mark><Note x={8} y={150} anchor="start">sunlight</Note></>;
}

function DilutedNotRemoved() {
  const side = (x, title, w, dots, conc) => <g transform={`translate(${x} 0)`}><Mark x={92} y={18}>{title}</Mark><rect x="6" y={84 - w / 2} width="172" height={w} fill={tone.water} fillOpacity=".25" stroke={tone.water} strokeWidth="1.6" />{Array.from({ length: dots }, (_, k) => <circle key={k} cx={16 + ((k + 0.5) / dots) * 152} cy={84 + (((k * 0.57 + 0.2) % 1) - 0.5) * (w - 12)} r="3.6" fill={tone.load} />)}<Mark x={92} y={146}>{conc}</Mark><Mark x={92} y={164}>20 g pass each second</Mark></g>;
  return <>{side(6, 'inlet, before rain water', 30, 20, '40 mg/L in 0.5 m³/s')}{side(208, 'outlet, after rain water', 84, 20, '10 mg/L in 2 m³/s')}<Note x={200} y={190}>The sample looks cleaner, yet nothing was removed.</Note></>;
}

function CarbonMonth() {
  return <><rect x="70" y="58" width="260" height="118" rx="10" fill="none" stroke={c.ink} strokeWidth="2" strokeDasharray="7 5" /><Box x={92} y={82} w={92} h={64} lines={['plants', '+3']} tone={tone.life} size={13} /><Box x={228} y={82} w={84} h={64} lines={['sediment', '+5']} tone={tone.land} size={13} /><Flow x1={187} y1={114} x2={225} y2={114} color={tone.life} width={3} /><Mark x={206} y={104}>5</Mark><Flow x1={116} y1={14} x2={116} y2={78} color={tone.life} width={5} /><Mark x={106} y={36} anchor="end">30 taken in</Mark><Flow x1={162} y1={78} x2={162} y2={16} color={tone.heat} width={3.6} /><Mark x={174} y={36} anchor="start">18 breathed out</Mark><Flow x1={138} y1={148} x2={138} y2={196} color={tone.water} width={2.4} /><Mark x={148} y={194} anchor="start">4 washed away</Mark><Note x={388} y={194} anchor="end">+8 kg of carbon</Note></>;
}

function SameRichness() {
  const kinds = [tone.life, tone.water, tone.store, tone.land];
  const pool = (x, counts, name) => { let k = 0; return <g><ellipse cx={x} cy="86" rx="88" ry="54" fill={tone.water} fillOpacity=".14" stroke={tone.water} strokeWidth="1.8" />{counts.flatMap((n, s) => Array.from({ length: n }, () => { const a = k * 2.4; const r = Math.sqrt((k + 0.5) / 20); k += 1; return <g key={k} transform={`translate(${x + 72 * r * Math.cos(a)} ${86 + 40 * r * Math.sin(a)})`}>{s === 0 ? <circle r="6" fill={kinds[0]} /> : s === 1 ? <rect x="-5.5" y="-5.5" width="11" height="11" fill={kinds[1]} /> : s === 2 ? <path d="M0 -7L7 6H-7Z" fill={kinds[2]} /> : <path d="M0 -7L7 0L0 7L-7 0Z" fill={kinds[3]} />}</g>; }))}<Mark x={x} y={22}>{name}</Mark><Mark x={x} y={162}>4 species, 20 animals</Mark></g>; };
  return <>{pool(100, [5, 5, 5, 5], 'shared evenly')}{pool(300, [17, 1, 1, 1], 'one species rules')}<Note x={200} y={186}>The number of species is the same. The pools are not.</Note></>;
}

function SuitableNotReached() {
  const score = [[0.2, 0.3, 0.1, 0.4, 0.5], [0.3, 0.7, 0.1, 0.6, 0.8], [0.2, 0.6, 0.1, 0.5, 0.7]];
  return <>{score.flatMap((row, j) => row.map((v, k) => <g key={`${j}-${k}`}><rect x={16 + k * 48} y={20 + j * 44} width="47" height="43" fill={k === 2 ? tone.world : tone.life} fillOpacity={k === 2 ? 0.45 : v * 0.6} />{k !== 2 && <Mark x={39.5 + k * 48} y={38 + j * 44}>{v}</Mark>}</g>))}<Mark x={135} y={91}>road</Mark><Frog x={84} y={92} scale={0.8} /><Frog x={96} y={136} scale={0.7} />
    <Mark x={270} y={40} anchor="start">0.8 means the place</Mark><Mark x={270} y={57} anchor="start">fits the rules.</Mark><Mark x={270} y={92} anchor="start">It does not mean</Mark><Mark x={270} y={109} anchor="start">an 80% chance that</Mark><Mark x={270} y={126} anchor="start">frogs live there.</Mark><Note x={135} y={172}>suitability score of each cell</Note></>;
}

function BeforeAfter() {
  return <FigurePlot x={50} y={32} w={320} h={128} xDomain={[0, 6]} yDomain={[0, 40]} xTicks={[[1.5, 'before'], [4.5, 'after']]} yTicks={[0, 20, 40]} yLabel="Frogs counted">{(px, py) => <><Wire d={`M${px(3)} ${py(0)}V${py(40)}`} dash="5 4" tone={c.ink} /><Curve points={[[0.5, 24], [1.5, 26], [2.5, 25], [3.5, 19], [4.5, 18], [5.5, 17]]} px={px} py={py} tone={tone.world} width={3} dash="7 4" /><Curve points={[[0.5, 14], [1.5, 16], [2.5, 15], [3.5, 17], [4.5, 21], [5.5, 25]]} px={px} py={py} tone={tone.life} width={3.2} /><Mark x={px(1.5)} y={py(31)}>reference pool</Mark><Mark x={px(1.5)} y={py(6)} color={tone.life}>restored pool</Mark><Mark x={px(4.5)} y={py(33)}>gained while the</Mark><Mark x={px(4.5)} y={py(33) + 17}>other fell</Mark></>}</FigurePlot>;
}

export default {
  'count-by-place': [202, CountByPlace], 'near-but-cut-off': [202, NearButCutOff], 'add-or-multiply': [208, AddOrMultiply], 'zero-lines': [216, ZeroLines],
  'four-flows': [214, FourFlows], 'crowded-pond': [186, CrowdedPond], 's-curve': [206, SCurve], 'number-line-signs': [140, NumberLine],
  'encounters': [200, Encounters], 'shared-space': [176, SharedSpace], 'invade-when-rare': [180, InvadeWhenRare], 'cycle-loop': [218, CycleLoop],
  'ecosystem-cycles': [204, FoodWeb], 'diluted-not-removed': [200, DilutedNotRemoved], 'carbon-month': [206, CarbonMonth],
  'same-richness': [196, SameRichness], 'suitable-not-reached': [182, SuitableNotReached], 'before-after-reference': [190, BeforeAfter],
};
