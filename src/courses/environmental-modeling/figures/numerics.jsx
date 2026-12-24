import React from 'react';
import { Box, c, Curve, Dimension, FigurePlot, Flow, Frog, Mark, Note, Person, samples, Tank, tone, Wire } from './parts.jsx';

function LevelsOfDetail() {
  return <><Tank x={62} y={132} w={84} h={84} level={0.6} color={tone.water} /><Mark x={62} y={28}>one store</Mark>
    {[[170, 66], [232, 60], [180, 122], [240, 118]].map(([x, y], k) => <ellipse key={k} cx={x} cy={y} rx={k % 2 ? 15 : 20} ry="13" fill={tone.water} fillOpacity=".4" stroke={tone.water} strokeWidth="1.8" />)}<Wire d="M190 66H216M174 80L178 108M200 122H224M234 74L238 104" tone={c.ink} width={2.2} /><Mark x={204} y={28}>linked pools</Mark>
    {[[308, 64], [356, 74], [322, 110], [370, 122], [336, 86]].map(([x, y], k) => <g key={k}><path d={`M${x - 16} ${y + 12}q8 -14 14 -6`} fill="none" stroke={tone.life} strokeWidth="1.6" strokeDasharray="3 3" /><Frog x={x} y={y} scale={0.62} /></g>)}<Mark x={340} y={28}>single animals</Mark>
    <Note x={62} y={156}>How full is it?</Note><Note x={204} y={156}>Which is cut off?</Note><Note x={340} y={156}>Who goes where?</Note></>;
}

/** Numbered step, so that the order can be read without the arrows. */
const step = (x, y, n) => <g><circle cx={x} cy={y} r="10" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Mark x={x} y={y + 5}>{n}</Mark></g>;

function QuestionBackwards() {
  return <><path d="M8 92H56L84 160H300L328 92H392V178H8Z" fill={tone.land} fillOpacity=".22" stroke={tone.land} strokeWidth="1.8" /><path d="M66 116H318L300 160H84Z" fill={tone.store} fillOpacity=".34" /><Wire d="M66 116H318" tone={tone.store} width={2} />
    <path d="M30 88H206" stroke={tone.life} strokeWidth="6" /><Wire d="M92 90V160M142 90V160M192 90V160" tone={tone.life} width={3} /><Person x={52} ground={85} scale={0.82} />
    <rect x="272" y="70" width="14" height="90" fill={c.plot} stroke={tone.water} strokeWidth="2" />{[82, 94, 106, 118, 130, 142].map(y => <path key={y} d={`M272 ${y}h7`} stroke={tone.water} strokeWidth="1.6" />)}<circle cx="279" cy="116" r="4.5" fill={tone.water} />
    {step(90, 48, 1)}<Mark x={106} y={44} anchor="start">decision: close</Mark><Mark x={106} y={61} anchor="start">the boardwalk?</Mark>{step(118, 140, 2)}<Mark x={150} y={145} anchor="start">water stored</Mark>{step(306, 48, 3)}<Mark x={322} y={44} anchor="start">level at</Mark><Mark x={322} y={61} anchor="start">the marker</Mark>
    <Flow x1={118} y1={70} x2={118} y2={124} color={c.ink} width={2.6} /><Flow x1={236} y1={138} x2={268} y2={122} color={c.ink} width={2.6} /><Note x={200} y={198}>Start at 1 and work back to a number you can read.</Note></>;
}

function TwoRasters() {
  const grid = (x, name, cells, color) => <g><Mark x={x + 66} y={22}>{name}</Mark>{cells.map((v, k) => { const [cx, cy] = [x + (k % 3) * 44, 34 + Math.floor(k / 3) * 44]; return <g key={k}><rect x={cx} y={cy} width="44" height="44" fill={v === null ? c.plot : color} fillOpacity={v ? 0.36 : 0.05} stroke={color} strokeWidth="1.4" strokeDasharray={v === null ? '4 3' : undefined} />{v === null && <Mark x={cx + 22} y={cy + 27}>?</Mark>}</g>; })}</g>;
  return <>{grid(36, 'wet ground', [1, 1, 0, 0, 1, 0, 0, 1, null], tone.water)}{grid(232, 'plant cover', [1, 0, 0, 1, 1, 0, 0, 1, 1], tone.life)}<rect x="80" y="78" width="44" height="44" fill="none" stroke={c.ink} strokeWidth="3.4" /><rect x="276" y="78" width="44" height="44" fill="none" stroke={c.ink} strokeWidth="3.4" /><Wire d="M126 100H274" tone={c.ink} dash="5 4" /><Mark x={200} y={92}>same place</Mark><Dimension x1={36} y1={178} x2={80} y2={178} /><Note x={88} y={183} anchor="start">100 m</Note><Note x={298} y={183}>? means not observed</Note></>;
}

function DegreesNotMetres() {
  const rows = [[0, 111, 30], [30, 96, 70], [60, 56, 110]];
  return <><path d="M112 24A72 72 0 0 1 112 168" fill={tone.water} fillOpacity=".14" stroke={tone.water} strokeWidth="1.8" /><path d="M112 24A34 72 0 0 1 112 168M112 24V168" fill="none" stroke={tone.water} strokeWidth="1.4" />{[0, 30, 60].map(lat => { const y = 96 - 72 * Math.sin(lat * Math.PI / 180); const w = Math.cos(lat * Math.PI / 180); return <g key={lat}><path d={`M${112 + 34 * w} ${y}H${112 + 72 * w}`} stroke={tone.load} strokeWidth="4.4" /><Wire d={`M112 ${y}H${112 + 72 * w}`} tone={tone.water} width={1.2} /><Mark x={104} y={y + 5} anchor="end">{lat === 0 ? 'equator' : `${lat}° north`}</Mark></g>; })}
    {rows.map(([lat, km, y]) => <g key={lat}><rect x="216" y={126 - y + 14} width={km * 1.1} height="16" fill={tone.load} fillOpacity=".36" stroke={tone.load} strokeWidth="1.6" /><Mark x={222 + km * 1.1} y={126 - y + 27} anchor="start">{`${km} km`}</Mark></g>)}<Mark x={216} y={20} anchor="start">one degree east–west</Mark><Note x={216} y={156} anchor="start">Degrees are angles.</Note><Note x={216} y={173} anchor="start">Use metres for area.</Note></>;
}

function EulerSteps() {
  const exact = t => 100 * Math.exp(-0.2 * t);
  const steps = [100]; for (let k = 0; k < 4; k += 1) steps.push(steps[k] * (1 - 0.2 * 2));
  return <FigurePlot x={48} y={32} w={322} h={130} xDomain={[0, 8]} yDomain={[0, 110]} xTicks={[0, 2, 4, 6, 8]} yTicks={[0, 50, 100]} xLabel="Hours" yLabel="Mass (kg)">{(px, py) => <><Curve points={samples(exact, 0, 8)} px={px} py={py} tone={c.ink} width={2.8} /><Curve points={steps.map((m, k) => [k * 2, m])} px={px} py={py} tone={tone.load} width={2.6} dash="7 4" />{steps.map((m, k) => <circle key={k} cx={px(k * 2)} cy={py(m)} r="5" fill={tone.load} />)}<Mark x={px(2.4)} y={py(76)} anchor="start">exact curve</Mark><Mark x={px(0.3)} y={py(20)} anchor="start" color={tone.load}>steps of 2 hours</Mark></>}</FigurePlot>;
}

function TwoArrays() {
  const row = (y, name, values, color) => <g><Mark x={8} y={y + 22} anchor="start">{name}</Mark>{values.map((v, k) => <g key={k}><rect x={112 + k * 96} y={y} width="80" height="34" rx="4" fill={color} fillOpacity=".24" stroke={color} strokeWidth="1.8" /><Mark x={152 + k * 96} y={y + 22}>{v}</Mark></g>)}</g>;
  return <>{row(14, 'old', [8, 4, 2], tone.water)}{row(74, 'changes', ['−2', '+2 − 1', '+1'], tone.load)}{row(134, 'new', [6, 5, 3], tone.water)}<Flow x1={176} y1={66} x2={222} y2={66} color={tone.load} width={2.6} /><Mark x={199} y={62}>2</Mark><Flow x1={272} y1={66} x2={318} y2={66} color={tone.load} width={2.6} /><Mark x={295} y={62}>1</Mark><Note x={248} y={124}>worked out from the old row only</Note><Note x={200} y={190}>14 before and 14 after</Note></>;
}

function FalseSpread() {
  const run = n => { let a = Array.from({ length: n }, (_, k) => (k >= n * 0.1 && k < n * 0.2 ? 1 : 0)); const steps = Math.round(n * 0.55 / 0.5); for (let s = 0; s < steps; s += 1) a = a.map((v, k) => v - 0.5 * v + 0.5 * (a[k - 1] ?? 0)); return a; };
  const outline = a => a.flatMap((v, k) => [[k / a.length, v], [(k + 1) / a.length, v]]);
  return <FigurePlot x={46} y={32} w={328} h={128} xDomain={[0, 1]} yDomain={[0, 1.15]} xTicks={[[0, 'start'], [1, 'outlet']]} yTicks={[0, 0.5, 1]} yLabel="Concentration">{(px, py) => <><Curve points={[[0.65, 0], [0.65, 1], [0.75, 1], [0.75, 0]]} px={px} py={py} tone={c.ink} width={2.4} dash="5 4" /><Curve points={outline(run(20))} px={px} py={py} tone={tone.load} width={2.6} /><Curve points={outline(run(160))} px={px} py={py} tone={tone.water} width={2.6} /><Mark x={px(0.62)} y={py(1.02)} anchor="end">true: no mixing at all</Mark><Mark x={px(0.36)} y={py(0.42)} color={tone.load}>20 cells</Mark><Mark x={px(0.79)} y={py(0.78)} anchor="start" color={tone.water}>160 cells</Mark></>}</FigurePlot>;
}

function TwoLoops() {
  const b = (x, y, w, lines, color) => <Box x={x} y={y} w={w} h={38} lines={lines} tone={color} size={13} />;
  return <>{b(140, 14, 120, ['plants'], tone.life)}{b(12, 104, 110, ['slower water'], tone.water)}{b(278, 104, 110, ['deeper water'], tone.water)}<Flow x1={138} y1={44} x2={76} y2={100} color={tone.life} width={3} /><Flow x1={106} y1={102} x2={164} y2={56} color={tone.life} width={3} /><Mark x={60} y={64}>more</Mark><Mark x={156} y={92}>more</Mark><Flow x1={262} y1={44} x2={324} y2={100} color={tone.load} width={3} /><Flow x1={292} y1={102} x2={236} y2={56} color={tone.load} width={3} /><Mark x={340} y={64}>more</Mark><Mark x={244} y={92}>fewer</Mark><Mark x={96} y={166}>reinforcing: builds up</Mark><Mark x={304} y={166}>balancing: holds back</Mark></>;
}

function TwoWalkers() {
  return <><rect x="14" y="26" width="236" height="130" rx="6" fill={tone.life} fillOpacity=".1" stroke={tone.life} strokeWidth="1.6" /><ellipse cx="212" cy="54" rx="24" ry="16" fill={tone.water} fillOpacity=".4" /><ellipse cx="62" cy="56" rx="24" ry="16" fill={tone.water} fillOpacity=".4" /><Wire d="M128 134L136 116L128 96L156 88L172 70L190 62" tone={tone.store} dash="5 3" width={2.4} /><Wire d="M104 134L96 122L102 100L80 90L72 70" tone={tone.heat} dash="5 3" width={2.4} /><Frog x={104} y={140} scale={0.8} color={tone.heat} /><Frog x={128} y={140} scale={0.8} color={tone.store} /><Mark x={206} y={90} anchor="start">home</Mark><Mark x={46} y={90}>home</Mark>
    <Mark x={262} y={52} anchor="start">Same start, same</Mark><Mark x={262} y={69} anchor="start">map, same rules.</Mark><Mark x={262} y={100} anchor="start">Each remembers</Mark><Mark x={262} y={117} anchor="start">its own pool, so</Mark><Mark x={262} y={134} anchor="start">they part ways.</Mark></>;
}

function NeighbourSpread() {
  const rows = [[2], [1, 2, 3], [0, 1, 2, 3, 4]];
  return <>{rows.map((on, j) => <g key={j}><Mark x={16} y={44 + j * 48} anchor="start">{['start', 'step 1', 'step 2'][j]}</Mark>{[0, 1, 2, 3, 4].map(k => <rect key={k} x={84 + k * 46} y={20 + j * 48} width="42" height="38" rx="4" fill={on.includes(k) ? tone.life : tone.water} fillOpacity={on.includes(k) ? 0.6 : 0.12} stroke={on.includes(k) ? tone.life : tone.water} strokeWidth="1.6" />)}<Mark x={326} y={44 + j * 48} anchor="start">{`${on.length} taken`}</Mark></g>)}<Note x={200} y={184}>Every cell looks at the row above it, never at the new row.</Note></>;
}

function AveragedCodes() {
  const cell = (x, y, s, text, color) => <g><rect x={x} y={y} width={s} height={s} fill={color} fillOpacity=".35" stroke={color} strokeWidth="1.8" /><Mark x={x + s / 2} y={y + s / 2 + 5}>{text}</Mark></g>;
  return <>{cell(20, 40, 46, '1', tone.water)}{cell(66, 40, 46, '3', tone.life)}{cell(20, 86, 46, '3', tone.life)}{cell(66, 86, 46, '1', tone.water)}<Mark x={66} y={28}>four small cells</Mark><Flow x1={122} y1={74} x2={170} y2={60} color={tone.load} /><Flow x1={122} y1={98} x2={170} y2={126} color={tone.life} />{cell(180, 28, 54, '2', tone.land)}{cell(180, 102, 54, '1 or 3', tone.life)}<Mark x={246} y={52} anchor="start">averaged: code 2</Mark><Mark x={246} y={69} anchor="start">means farmland,</Mark><Mark x={246} y={86} anchor="start">seen nowhere</Mark><Mark x={246} y={126} anchor="start">Keep a real class, or</Mark><Mark x={246} y={143} anchor="start">store the shares.</Mark><Note x={200} y={178}>1 water, 2 farmland, 3 reeds</Note></>;
}

function CostOfAPath() {
  const p = { a: [44, 96], b: [146, 44], d: [256, 44], e: [356, 96] };
  const edge = (from, to, cost, on) => { const [x1, y1] = p[from]; const [x2, y2] = p[to]; return <g key={from + to}><path d={`M${x1} ${y1}L${x2} ${y2}`} stroke={on ? tone.life : tone.world} strokeWidth={on ? 5 : 2.4} strokeDasharray={on ? undefined : '6 5'} /><circle cx={(x1 + x2) / 2} cy={(y1 + y2) / 2} r="13" fill={c.plot} stroke={on ? tone.life : tone.world} strokeWidth="1.8" /><Mark x={(x1 + x2) / 2} y={(y1 + y2) / 2 + 5}>{cost}</Mark></g>; };
  return <>{edge('a', 'e', 10, false)}{edge('a', 'b', 2, true)}{edge('b', 'd', 1, true)}{edge('d', 'e', 3, true)}{Object.entries(p).map(([k, [x, y]]) => <circle key={k} cx={x} cy={y} r="8" fill={c.plot} stroke={c.ink} strokeWidth="2.4" />)}<Mark x={44} y={124}>pool</Mark><Mark x={356} y={124}>pool</Mark><Mark x={146} y={24}>hedge</Mark><Mark x={256} y={24}>ditch</Mark><Mark x={200} y={126}>over the road</Mark><Note x={200} y={154}>Three easy steps cost 2 + 1 + 3 = 6. The short way costs 10.</Note></>;
}

function TracksAndRoute() {
  return <><rect x="14" y="20" width="240" height="140" rx="6" fill={tone.life} fillOpacity=".1" stroke={tone.life} strokeWidth="1.6" /><Wire d="M36 132L84 100L126 64L178 56L232 40" tone={tone.life} width={5} />{[[44, 120], [60, 124], [92, 88], [80, 108], [112, 82], [150, 116], [166, 122], [190, 110], [206, 88], [222, 60]].map(([x, y], k) => <circle key={k} cx={x} cy={y} r="4.4" fill={tone.store} />)}<Mark x={266} y={56} anchor="start" color={tone.life}>line: model route</Mark><Mark x={266} y={92} anchor="start" color={tone.store}>dots: frogs found</Mark><Mark x={266} y={124} anchor="start">Half of them took</Mark><Mark x={266} y={141} anchor="start">another way.</Mark></>;
}

export default {
  'levels-of-detail': [168, LevelsOfDetail], 'question-backwards': [208, QuestionBackwards], 'grids-and-coordinates-bridge': [194, TwoRasters], 'degrees-not-metres': [184, DegreesNotMetres],
  'euler-steps': [210, EulerSteps], 'two-arrays': [200, TwoArrays], 'false-spread': [190, FalseSpread],
  'two-loops': [178, TwoLoops], 'two-walkers': [166, TwoWalkers], 'neighbour-spread': [196, NeighbourSpread],
  'averaged-codes': [190, AveragedCodes], 'cost-of-a-path': [166, CostOfAPath], 'tracks-and-route': [170, TracksAndRoute],
};
