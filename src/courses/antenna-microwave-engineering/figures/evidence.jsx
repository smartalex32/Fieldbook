import React from 'react';
import { calibrationSweep, measure } from '../labs/calibration-models.js';
import { C, polar } from '../labs/complex.js';
import { ringing, ringingSpectrumDb } from '../labs/fdtd-models.js';
import { echoResponse, feedNoise } from '../labs/field-models.js';
import { Arrow, Box, c, Cross, Curve, Dish, Dot, FigurePlot, Fronts, Guide, Line, Mark, Note, samples, show, Span, Tick, tone, Wave } from './parts.jsx';

const outline = points => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

/* Measurement */

function ScreenIsNotPart() {
  return <><Box x={10} y={54} w={78} h={56} lines={['analyser']} tone={c.primary} /><path d="M88 82C112 40 130 124 158 82" fill="none" stroke={tone.frame} strokeWidth="6" /><rect x="156" y="70" width="22" height="24" fill={tone.frame} /><Box x={178} y={54} w={64} h={56} lines={['part']} tone={tone.total} strong /><Mark x={122} y={42}>cable</Mark><Mark x={168} y={130}>connector</Mark><Mark x={210} y={38} color={tone.total}>wanted</Mark><Mark x={126} y={168}>all of this is in the trace</Mark><path d="M10 144V152H242V144" fill="none" stroke={c.ink} strokeWidth="2" />
    <rect x="268" y="40" width="120" height="86" rx="4" fill="none" stroke={tone.frame} strokeWidth="2" /><path d={outline(samples(t => 92 - 22 * Math.cos(2 * Math.PI * t) - 8 * Math.sin(16 * Math.PI * t), 0, 1, 90).map(([t, y]) => [274 + 108 * t, y]))} fill="none" stroke={tone.back} strokeWidth="2.2" /><path d={outline(samples(t => 92 - 22 * Math.cos(2 * Math.PI * t), 0, 1, 40).map(([t, y]) => [274 + 108 * t, y]))} fill="none" stroke={tone.total} strokeWidth="2.6" strokeDasharray="5 4" /><Mark x={328} y={28}>screen</Mark><Mark x={328} y={148} color={tone.total}>dashed: part alone</Mark></>;
}

const scatter = [[-9, 6], [5, -10], [10, 7], [-4, -5], [3, 11], [-12, -3], [12, -4], [-2, 3]];
function TwoErrors() {
  return <>{[[74, 34, 0.35, 'systematic', 'the same each time'], [200, 0, 1.8, 'random', 'different each time'], [326, 0, 0.6, 'after the work', 'small spread left']].map(([x, shift, spread, name, note]) => <g key={name}><circle cx={x} cy="88" r="50" fill="none" stroke={tone.frame} strokeWidth="1.6" /><circle cx={x} cy="88" r="25" fill="none" stroke={tone.frame} strokeWidth="1.2" /><path d={`M${x - 7} 88h14M${x} 81v14`} stroke={c.ink} strokeWidth="2" />{scatter.map(([dx, dy], k) => <circle key={k} cx={x + shift * 0.8 + dx * spread} cy={88 - shift * 0.5 + dy * spread} r="3.4" fill={tone.back} />)}<Mark x={x} y={26}>{name}</Mark><Note x={x} y={158}>{note}</Note></g>)}<Note x={200} y={178}>the cross marks the true value</Note></>;
}

function InsideAnalyser() {
  return <><circle cx="34" cy="78" r="20" fill={c.plot} stroke={c.ink} strokeWidth="2.2" /><Wave x1={23} x2={45} y={78} a={7} cycles={1} color={tone.sent} width={2.2} /><path d="M54 78H258M322 78H386" stroke={tone.frame} strokeWidth="4" /><Box x={258} y={52} w={64} h={52} lines={['part']} tone={tone.total} strong />{[[104, 'a₁', tone.sent, 1], [186, 'b₁', tone.back, -1]].map(([x, name, color, way]) => <g key={name}><rect x={x - 26} y="64" width="52" height="28" rx="4" fill={c.plot} stroke={c.ink} strokeWidth="2" /><Arrow x1={x - way * 16} y1={78} x2={x + way * 16} y2={78} color={color} width={2.6} /><Arrow x1={x} y1={94} x2={x} y2={136} color={color} width={2.4} /><Box x={x - 26} y={138} w={52} h={32} lines={[name]} tone={color} strong /></g>)}<Arrow x1={362} y1={82} x2={362} y2={136} color={tone.sent} width={2.4} /><Box x={336} y={138} w={52} h={32} lines={['b₂']} tone={tone.sent} strong /><Mark x={34} y={46}>source</Mark><Mark x={146} y={46}>couplers</Mark><Mark x={200} y={194}>receivers keep size and phase</Mark><Note x={200} y={214}>S₁₁ = b₁/a₁ and S₂₁ = b₂/a₁</Note></>;
}

const grain = k => Math.sin(12.9 * k) * 0.6 + Math.sin(41.7 * k + 1) * 0.5;
function NoiseFloor() {
  const filter = f => -62 / (1 + Math.exp(-(f - 5) * 2.4));
  const seen = floor => k => 10 * Math.log10(10 ** (filter(k) / 10) + 10 ** (floor / 10) * (1 + 0.5 * grain(k * 9)));
  return <FigurePlot x={52} y={34} w={330} h={140} xDomain={[0, 10]} yDomain={[-80, 0]} xTicks={[]} yTicks={[-80, -60, -40, -20, 0]} yLabel="Level that gets through (dB)">{(px, py) => <><Curve points={samples(seen(-45), 0, 10, 200)} px={px} py={py} tone={tone.fault} width={2} dash="5 3" /><Curve points={samples(seen(-75), 0, 10, 200)} px={px} py={py} tone={tone.sent} width={2.6} /><Mark x={px(9.8)} y={py(-34)} anchor="end" color={tone.fault}>wide: hides the filter</Mark><Mark x={px(6.6)} y={py(-72)} anchor="end" color={tone.sent}>narrow: shows 62 dB</Mark><Mark x={px(5)} y={py(-80) + 22}>frequency</Mark></>}</FigurePlot>;
}

function EchoesInTime() {
  const setup = { echoes: [{ at: 1, size: 0.25 }, { at: 2.4, size: 0.8 }], spanHz: 2e9, points: 201, speed: 299792458 };
  return <><Line x1={52} x2={380} y={42} gap={20} /><path d="M161 28V56" stroke={tone.limit} strokeWidth="5" /><path d="M314.5 28V56" stroke={tone.fault} strokeWidth="5" /><Mark x={161} y={20}>joint</Mark><Mark x={314} y={20}>open end</Mark><FigurePlot x={52} y={86} w={328} h={92} xDomain={[0, 3]} yDomain={[0, 1]} xTicks={[0, 1, 2, 3]} yTicks={[0, 0.5, 1]} xLabel="Distance along the line (m)" yLabel="Echo size">{(px, py) => <><Curve points={samples(d => echoResponse(setup, d).size, 0, 3, 360)} px={px} py={py} tone={tone.back} width={2.6} /><Guide d={`M${px(1)} 58V${py(0.3)}M${px(2.4)} 58V${py(0.84)}`} /><Mark x={px(1.7)} y={py(0.62)}>each peak is</Mark><Mark x={px(1.7)} y={py(0.44)}>146 mm wide</Mark></>}</FigurePlot></>;
}

function ThreeTerms() {
  return <><Guide d="M208 24V176" color={tone.limit} dash="6 4" width={2.2} /><Mark x={208} y={18} color={tone.limit}>test port</Mark><Arrow x1={20} y1={62} x2={330} y2={62} color={tone.sent} width={3.2} /><rect x="334" y="44" width="50" height="112" rx="5" fill={tone.total} fillOpacity=".2" stroke={tone.total} strokeWidth="2.2" /><Mark x={359} y={105}>part</Mark><Arrow x1={330} y1={134} x2={20} y2={134} color={tone.back} width={3.2} /><path d="M66 66C92 92 92 108 70 126" fill="none" stroke={tone.fault} strokeWidth="2.6" /><Arrow x1={76} y1={120} x2={64} y2={129} color={tone.fault} width={2.6} /><Mark x={96} y={102} anchor="start" color={tone.fault}>1 leak</Mark><path d="M240 130C216 112 216 92 240 74" fill="none" stroke={tone.limit} strokeWidth="2.6" /><Arrow x1={233} y1={80} x2={246} y2={70} color={tone.limit} width={2.6} /><Mark x={238} y={104} anchor="start" color={tone.limit}>3 bounce</Mark><Mark x={130} y={50} color={tone.sent}>2 path out</Mark><Mark x={130} y={158} color={tone.back}>2 path back</Mark><Note x={200} y={198}>1 directivity, 2 tracking, 3 source match</Note></>;
}

const shown = { e00: polar(0.16, 0.9), e11: polar(0.22, -1.2), tracking: polar(0.78, 0.45) };
function ThreeStandards() {
  const [y, r] = [98, 62]; const place = (x, [a, b]) => [x + r * a, y - r * b];
  return <>{[[82, 'what they truly are', g => g], [298, 'what the analyser reads', g => measure(shown, g)]].map(([x, name, read]) => <g key={name}><circle cx={x} cy={y} r={r} fill="none" stroke={tone.frame} strokeWidth="1.8" /><path d={`M${x - r} ${y}h${2 * r}M${x} ${y - r}v${2 * r}`} stroke={tone.frame} strokeWidth="1" />{[[-1, 'short', 7, 21, 'middle'], [1, 'open', 10, -4, 'start'], [0, 'load', 9, -5, 'start']].map(([g, label, dx, dy, anchor]) => { const [px, py] = place(x, read(C(g))); return <g key={label}><Dot x={px} y={py} color={x > 200 ? tone.back : tone.total} />{x > 200 ? <Mark x={px + dx} y={py + dy} anchor={anchor}>{label}</Mark> : <Mark x={px - 8 * g + (g ? 0 : 8)} y={py + (g ? -8 : 16)} anchor={g === 1 ? 'end' : 'start'}>{label}</Mark>}</g>; })}<Mark x={x} y={22}>{name}</Mark></g>)}<Arrow x1={160} y1={98} x2={216} y2={98} color={c.ink} width={2.6} /><Note x={200} y={186}>three known parts are enough to find three errors</Note></>;
}

function WhatIsLeft() {
  const { rows } = calibrationSweep({ deviceReturnLossDb: 20, directivityDb: -30, sourceMatchDb: -20, loadReturnLossDb: 40, points: 121 });
  const line = key => rows.map(row => [row.phaseDeg, row[key]]);
  return <FigurePlot x={48} y={34} w={334} h={136} xDomain={[0, 360]} yDomain={[16, 26]} xTicks={[[0, '0°'], [90, '90°'], [180, '180°'], [270, '270°'], [360, '360°']]} yTicks={[16, 18, 20, 22, 24, 26]} xLabel="Phase of the part’s reflection" yLabel="Return loss (dB)">{(px, py) => <><Curve points={line('trueDb')} px={px} py={py} tone={c.ink} width={1.8} /><Curve points={line('rawDb')} px={px} py={py} tone={tone.fault} dash="6 4" /><Curve points={line('correctedDb')} px={px} py={py} tone={tone.sent} width={2.8} /><Mark x={px(352)} y={py(24.7)} anchor="end" color={tone.fault}>dashed: before</Mark><Mark x={px(352)} y={py(16.7)} anchor="end" color={tone.sent}>solid: after</Mark></>}</FigurePlot>;
}

function RangeTypes() {
  const cone = (x, y, h) => <path key={`${x} ${y}`} d={`M${x} ${y}l6 ${h}l6 ${-h}Z`} fill={tone.limit} fillOpacity=".5" />;
  return <><rect x="14" y="36" width="172" height="106" fill="none" stroke={tone.frame} strokeWidth="4" />{Array.from({ length: 13 }, (_, k) => cone(19 + 12.6 * k, 39, 12))}{Array.from({ length: 13 }, (_, k) => cone(19 + 12.6 * k, 139, -12))}<Dish x={40} y={89} r={14} /><Fronts x={54} y={89} radii={[26, 50, 74]} from={-20} to={20} /><Dish x={164} y={89} r={14} flip /><Mark x={100} y={24}>chamber, direct</Mark><Mark x={100} y={166}>foam soaks up echoes</Mark><Note x={100} y={184}>fronts are still curved</Note>
    <rect x="212" y="36" width="174" height="106" fill="none" stroke={tone.frame} strokeWidth="4" /><path d="M368 46Q388 86 368 130" fill="none" stroke={c.ink} strokeWidth="5" /><path d="M318 132L372 58M318 132L376 98" stroke={tone.back} strokeWidth="1.8" strokeDasharray="4 3" /><circle cx="318" cy="132" r="5" fill={tone.current} />{[300, 318, 336].map(x => <path key={x} d={`M${x} 52V104`} stroke={tone.sent} strokeWidth="2.2" />)}<Arrow x1={294} y1={78} x2={264} y2={78} color={tone.sent} /><Dish x={238} y={78} r={16} /><Mark x={299} y={24}>compact range</Mark><Mark x={299} y={166}>a mirror flattens them</Mark><Note x={299} y={184}>quiet zone at the antenna</Note></>;
}

function SwapAntenna() {
  return <>{[[50, 'known horn', -40], [140, 'antenna on test', -37]].map(([y, name, level], k) => <g key={name}><Dish x={36} y={y} r={20} /><Fronts x={52} y={y} radii={[26, 48, 70]} from={-20} to={20} />{k ? <Dish x={232} y={y} r={24} flip /> : <path d={`M250 ${y - 7}H234L214 ${y - 20}V${y + 20}L234 ${y + 7}H250Z`} fill={c.plot} stroke={c.ink} strokeWidth="2.4" />}<Mark x={220} y={y - 32}>{name}</Mark><Box x={272} y={y - 18} w={112} h={36} lines={[show(level, 0, 'dBm')]} tone={tone.back} strong /></g>)}<Mark x={328} y={99} color={tone.total}>3 dB more</Mark><Note x={200} y={196}>same place, same wave: the test antenna has 3 dB more gain</Note></>;
}

function ReflectionRipple() {
  return <><circle cx="40" cy="56" r="7" fill={tone.current} /><Dish x={208} y={56} r={18} flip /><Arrow x1={52} y1={56} x2={182} y2={56} color={tone.sent} width={3} /><path d="M46 62L120 116L186 68" fill="none" stroke={tone.fault} strokeWidth="2.4" strokeDasharray="6 4" /><path d="M16 118H232" stroke={tone.frame} strokeWidth="4" /><Mark x={116} y={42}>direct wave</Mark><Mark x={124} y={140} color={tone.fault}>floor echo, 30 dB lower</Mark>
    <FigurePlot x={288} y={36} w={94} h={82} xDomain={[0, 2]} yDomain={[-0.4, 0.4]} xTicks={[]} yTicks={[[-0.28, '−0.28'], [0, '0'], [0.27, '+0.27']]}>{(px, py) => <Curve points={samples(t => 20 * Math.log10(Math.hypot(1 + 0.0316 * Math.cos(2 * Math.PI * t), 0.0316 * Math.sin(2 * Math.PI * t))), 0, 2, 80)} px={px} py={py} tone={tone.back} width={2.6} />}</FigurePlot><Mark x={334} y={22}>level (dB)</Mark><Mark x={334} y={140}>as it moves</Mark></>;
}

function NoiseTemperature() {
  return <>{[[82, 30, 'cold sky', '30 K'], [298, 290, 'warm cable', '290 K']].map(([x, kelvin, name, text]) => { const a = 24 * Math.sqrt(kelvin / 290); return <g key={name}><rect x={x - 76} y="44" width="152" height="66" fill={kelvin > 100 ? tone.fault : tone.back} fillOpacity=".1" /><path d={outline(Array.from({ length: 77 }, (_, k) => [x - 76 + 2 * k, 77 + a * grain(k * 1.7 + (kelvin > 100 ? 3 : 0))]))} fill="none" stroke={kelvin > 100 ? tone.fault : tone.back} strokeWidth="1.8" strokeLinejoin="round" /><Mark x={x} y={26}>{name}</Mark><Mark x={x} y={134} mono>{text}</Mark></g>; })}<Note x={200} y={158}>a warmer source gives more noise power</Note></>;
}

function NoiseAtOnePlane() {
  const n = feedNoise({ antennaK: 30, lossDb: 0.5, cableK: 290, amplifierK: 50 }); const w = 368 / 130;
  const parts = [['antenna', n.antenna, tone.back], ['cable', n.cable, tone.fault], ['amplifier', n.amplifier, tone.total]];
  return <><Dish x={42} y={60} r={24} /><path d="M66 60H190" stroke={tone.fault} strokeWidth="7" /><path d="M190 38L232 60L190 82Z" fill={tone.total} fillOpacity=".25" stroke={tone.total} strokeWidth="2.2" /><path d="M232 60H290" stroke={tone.frame} strokeWidth="4" /><Mark x={40} y={104}>30 K</Mark><Mark x={130} y={46}>0.5 dB at 290 K</Mark><Mark x={208} y={104}>50 K</Mark><Guide d="M78 32V128" color={tone.limit} dash="6 4" width={2.4} /><Mark x={90} y={24} anchor="start" color={tone.limit}>count everything here</Mark>{parts.map(([name, value, color], k) => { const from = parts.slice(0, k).reduce((sum, p) => sum + p[1], 0); return <g key={name}><rect x={16 + w * from} y="138" width={w * value} height="30" fill={color} fillOpacity=".32" stroke={color} strokeWidth="1.8" /><Mark x={16 + w * (from + value / 2)} y={158}>{show(value, 0, 'K')}</Mark><Mark x={16 + w * (from + value / 2)} y={188} color={color}>{name}</Mark></g>; })}<Mark x={16 + w * 121 / 2} y={214}>{`total ${show(n.total, 0, 'K')}`}</Mark></>;
}

/* Simulation */

function WhatGoesIn() {
  return <>{['shapes', 'materials', 'sources', 'boundaries'].map((name, k) => <g key={name}><Box x={10} y={24 + 40 * k} w={98} h={32} lines={[name]} tone={c.primary} /><Arrow x1={110} y1={40 + 40 * k} x2={144} y2={76 + 16 * k} color={c.ink} width={1.8} /></g>)}<rect x="148" y="42" width="114" height="114" fill={tone.total} fillOpacity=".08" stroke={tone.total} strokeWidth="2.2" /><path d={Array.from({ length: 5 }, (_, k) => `M${167 + 19 * k} 42v114M148 ${61 + 19 * k}h114`).join('')} stroke={tone.total} strokeWidth="1" /><path d="M186 137V80M224 137V80" stroke={c.ink} strokeWidth="4" /><Mark x={205} y={28}>field in each cell</Mark><Mark x={205} y={178}>Maxwell’s equations</Mark><Arrow x1={266} y1={99} x2={292} y2={99} color={c.ink} width={2.4} />{['S-parameters', 'pattern', 'currents'].map((name, k) => <Box key={name} x={294} y={42 + 42 * k} w={98} h={32} lines={[name]} tone={tone.sent} size={13} />)}</>;
}

function ThreeFamilies() {
  const r = 34; const y = 88;
  const ring = Array.from({ length: 12 }, (_, k) => k * Math.PI / 6);
  return <><path d={Array.from({ length: 9 }, (_, k) => `M${22 + 13 * k} ${y - 52}v104M22 ${y - 52 + 13 * k}h104`).join('')} stroke={tone.frame} strokeWidth="1" /><path d={outline([[-26, -26], [-13, -26], [-13, -39], [13, -39], [13, -26], [26, -26], [26, -13], [39, -13], [39, 13], [26, 13], [26, 26], [13, 26], [13, 39], [-13, 39], [-13, 26], [-26, 26], [-26, 13], [-39, 13], [-39, -13], [-26, -13]].map(([a, b]) => [74 + a, y + b])) + 'Z'} fill={tone.current} fillOpacity=".4" stroke={tone.current} strokeWidth="2" />
    <path d={ring.map((t, k) => { const u = ring[(k + 1) % 12]; const p = (q, s, half = 0) => `${(200 + s * Math.cos(q + half)).toFixed(1)} ${(y + s * Math.sin(q + half)).toFixed(1)}`; return `M${p(t, r)}L${p(t, 52, Math.PI / 12)}L${p(u, r)}M${p(t, 52, Math.PI / 12)}L${p(u, 52, Math.PI / 12)}M200 ${y}L${p(t, r)}`; }).join('')} fill="none" stroke={tone.frame} strokeWidth="1.2" /><circle cx="200" cy={y} r={r} fill={tone.current} fillOpacity=".3" stroke={tone.current} strokeWidth="2.4" />
    <circle cx="326" cy={y} r={r} fill="none" stroke={tone.current} strokeWidth="5" />{ring.map(t => <path key={t} d={`M${326 + (r - 7) * Math.cos(t)} ${y + (r - 7) * Math.sin(t)}L${326 + (r + 7) * Math.cos(t)} ${y + (r + 7) * Math.sin(t)}`} stroke={c.ink} strokeWidth="2" />)}{[[74, 'FDTD', 'small boxes'], [200, 'FEM', 'tetrahedra'], [326, 'MoM', 'metal pieces']].map(([x, name, note]) => <g key={name}><Mark x={x} y={22}>{name}</Mark><Note x={x} y={162}>{note}</Note></g>)}<Note x={200} y={182}>the same round post in each method</Note></>;
}

function CellsPerWave() {
  return <>{[[58, 6], [160, 20]].map(([y, n]) => { const w = 330 / (1.5 * n); return <g key={n}><Mark x={34} y={y - 36} anchor="start">{`${n} cells per wavelength`}</Mark>{Array.from({ length: Math.round(1.5 * n) }, (_, k) => { const v = 26 * Math.sin(2 * Math.PI * (k + 0.5) / n); return <rect key={k} x={34 + w * k} y={y - Math.max(v, 0)} width={w} height={Math.max(1, Math.abs(v))} fill={tone.total} fillOpacity=".3" stroke={tone.total} strokeWidth="1" />; })}<Wave x1={34} x2={364} y={y} a={26} cycles={1.5} color={tone.sent} width={2.6} /></g>; })}<Note x={200} y={106}>steps miss the shape of the wave</Note><Note x={200} y={208}>steps follow it closely</Note></>;
}

function StaggeredGrid() {
  const xs = [0, 1, 2, 3, 4]; const x = k => 44 + 74 * k; const rows = [[56, 'now'], [124, 'one step on']];
  return <>{rows.map(([y, name]) => <g key={name}><path d={`M${x(0) - 24} ${y}H${x(4) + 24}`} stroke={tone.frame} strokeWidth="1.6" />{xs.map(k => <circle key={k} cx={x(k)} cy={y} r="9" fill={tone.sent} />)}</g>)}{xs.slice(0, -1).map(k => <rect key={k} x={x(k) + 29} y={82} width="16" height="16" fill={tone.current} />)}<Arrow x1={x(1) + 6} y1={65} x2={x(1) + 28} y2={82} color={c.ink} width={1.8} /><Arrow x1={x(2) - 6} y1={65} x2={x(1) + 46} y2={82} color={c.ink} width={1.8} /><Arrow x1={x(1) + 45} y1={98} x2={x(2) - 8} y2={115} color={c.ink} width={1.8} /><Arrow x1={x(2) + 29} y1={98} x2={x(2) + 8} y2={115} color={c.ink} width={1.8} /><Arrow x1={x(2)} y1={67} x2={x(2)} y2={112} color={c.ink} width={1.8} /><Mark x={20} y={32} anchor="start" color={tone.sent}>round: electric field</Mark><Mark x={380} y={32} anchor="end" color={tone.current}>square: magnetic</Mark><Span x1={x(3)} y1={150} x2={x(4)} y2={150} /><Mark x={x(3) + 37} y={170}>Δx</Mark><Span x1={384} y1={56} x2={384} y2={124} /><Mark x={376} y={95} anchor="end">Δt</Mark><Note x={150} y={170}>each new value uses its neighbours</Note></>;
}

function CostOfHalving() {
  const cube = (x, y, s, n) => { const d = s * 0.36; return <g><path d={`M${x} ${y}h${s}v${s}h${-s}ZM${x} ${y}l${d} ${-d}h${s}l${-d} ${d}M${x + s} ${y + s}l${d} ${-d}v${-s}`} fill={tone.sent} fillOpacity=".12" stroke={tone.sent} strokeWidth="2.2" strokeLinejoin="round" />{n === 2 && <path d={`M${x + s / 2} ${y}v${s}M${x} ${y + s / 2}h${s}l${d} ${-d}M${x + s / 2} ${y}l${d} ${-d}M${x + d / 2} ${y - d / 2}h${s}v${s}`} fill="none" stroke={tone.sent} strokeWidth="1.8" />}</g>; };
  return <>{cube(30, 62, 70, 1)}{cube(166, 62, 70, 2)}<Mark x={78} y={156}>1 cell</Mark><Mark x={214} y={156}>8 cells</Mark><Arrow x1={134} y1={92} x2={158} y2={92} color={c.ink} width={2.4} />{[0, 1].map(k => <path key={k} d={`M${288 + 46 * k} 82a18 18 0 1 1 -0.1 0ZM${288 + 46 * k} 100V88M${288 + 46 * k} 100h8`} fill="none" stroke={tone.total} strokeWidth="2.4" />)}<Mark x={312} y={156}>twice the steps</Mark><Mark x={200} y={184}>8 × 2 = 16 times the work</Mark><Note x={214} y={24}>half the edge length</Note></>;
}

function PulseAndBand() {
  const sigma = 56.9; const plots = [[42, 'pulse in time', [-250, 250], [[-200, '−200'], [0, '0'], [200, '200']], 'Time (ps)', t => Math.exp(-(t ** 2) / (2 * sigma ** 2))], [246, 'its spectrum', [0, 10], [0, 3, 6, 9], 'Frequency (GHz)', f => Math.exp(-((2 * Math.PI * f * sigma / 1000) ** 2) / 2)]];
  return <>{plots.map(([x, name, domain, ticks, label, at], k) => <g key={name}><FigurePlot x={x} y={38} w={140} h={92} xDomain={domain} yDomain={[0, 1]} xTicks={ticks} yTicks={[0, 0.5, 1]} xLabel={label}>{(px, py) => <><Curve points={samples(at, ...domain, 100)} px={px} py={py} tone={k ? tone.total : tone.sent} width={2.8} />{k === 1 && <><Guide d={`M${px(6)} ${py(1)}V${py(0)}`} color={tone.limit} width={2.2} /><Dot x={px(6)} y={py(0.1)} color={tone.limit} /></>}</>}</FigurePlot><Mark x={x + 70} y={22}>{name}</Mark></g>)}<Mark x={336} y={88} anchor="start" color={tone.limit}>0.1 at</Mark><Mark x={336} y={105} anchor="start" color={tone.limit}>6 GHz</Mark></>;
}

function OpenBoundary() {
  return <>{[[102, 'absorbs, at least λ/4 away', true], [300, 'a wall sends it back', false]].map(([x, name, good]) => <g key={name}>{good && <rect x={x - 88} y="36" width="176" height="126" fill={tone.back} fillOpacity=".3" />}<rect x={x - 76} y="48" width="152" height="102" fill={c.plot} stroke={good ? tone.back : tone.frame} strokeWidth={good ? 1.6 : 5} /><path d={`M${x} 82V116`} stroke={c.ink} strokeWidth="5" strokeLinecap="round" /><Fronts x={x} y={99} radii={[36]} from={-50} to={50} /><Fronts x={x} y={99} radii={[36]} from={130} to={230} />{!good && [1, -1].map(s => <Arrow key={s} x1={x + s * 72} y1={74} x2={x + s * 36} y2={60} color={tone.fault} width={2.6} />)}{good && <Span x1={x + 3} y1={138} x2={x + 74} y2={138} />}<Mark x={x} y={22}>{name}</Mark></g>)}<Note x={300} y={182}>looks like a false resonance</Note><Note x={102} y={182}>like open space</Note></>;
}

function StopTooEarly() {
  const stop = 3; const spectrum = end => samples(f => ringingSpectrumDb(f, end), 0.5, 1.5, 200);
  return <><FigurePlot x={36} y={38} w={142} h={104} xDomain={[0, 12]} yDomain={[-1, 1]} xTicks={[]} yTicks={[-1, 0, 1]}>{(px, py) => <><Curve points={samples(ringing.at, 0, 12, 300)} px={px} py={py} tone={tone.sent} width={1.8} /><Guide d={`M${px(stop)} ${py(1)}V${py(-1)}`} color={tone.fault} width={2.6} dash="6 4" /></>}</FigurePlot><Mark x={107} y={22}>field at a port</Mark><Mark x={76} y={162} color={tone.fault}>stopped here</Mark><FigurePlot x={234} y={38} w={150} h={104} xDomain={[0.5, 1.5]} yDomain={[-36, 0]} xTicks={[]} yTicks={[-30, -20, -10, 0]}>{(px, py) => <><Curve points={spectrum(Infinity)} px={px} py={py} tone={tone.sent} width={2.8} /><Curve points={spectrum(stop)} px={px} py={py} tone={tone.fault} width={2.2} dash="5 3" /></>}</FigurePlot><Mark x={304} y={22}>its spectrum (dB)</Mark><Mark x={304} y={162} color={tone.fault}>dashed: stopped early</Mark><Note x={304} y={180}>solid: left to die away</Note></>;
}

function TwoQuestions() {
  return <>{[[72, 'equations'], [200, 'computer answer'], [328, 'real device']].map(([x, name], k) => <Box key={name} x={x - 58} y={64} w={116} h={46} lines={[name]} tone={[c.primary, tone.total, tone.back][k]} strong size={13} />)}<path d="M72 118V140H196V118" fill="none" stroke={tone.sent} strokeWidth="2.6" /><path d="M204 118V140H328V118" fill="none" stroke={tone.limit} strokeWidth="2.6" /><Mark x={134} y={164} color={tone.sent}>verification</Mark><Mark x={266} y={164} color={tone.limit}>validation</Mark><Note x={110} y={184}>solved correctly?</Note><Note x={296} y={184}>describes the real thing?</Note><Mark x={200} y={34}>two gaps, two separate questions</Mark></>;
}

function Settling() {
  return <FigurePlot x={58} y={34} w={324} h={136} xDomain={[0, 3.3]} yDomain={[2.44, 2.53]} xTicks={[[0, '0'], [0.75, '0.75'], [1.5, '1.5'], [3, '3.0']]} yTicks={[[2.451, '2.451'], [2.47, '2.470'], [2.52, '2.520']]} xLabel="Mesh edge (mm)" yLabel="Resonance (GHz)">{(px, py) => { const p = Math.log2(50 / 14); const end = 2.456 - 0.014 / (2 ** p - 1); const k = (2.456 - end) / 0.75 ** p; return <><Curve points={samples(h => end + k * h ** p, 0, 3)} px={px} py={py} tone={tone.back} dash="6 4" />{[[3, 2.52], [1.5, 2.47], [0.75, 2.456]].map(([h, f]) => <Dot key={h} x={px(h)} y={py(f)} color={tone.sent} r={6} />)}<Dot x={px(0)} y={py(end)} color={tone.total} open r={6} /><Mark x={px(2.86)} y={py(2.5235)} anchor="end">coarse</Mark><Mark x={px(1.5) + 10} y={py(2.4625)} anchor="start">finer</Mark><Mark x={px(0.12)} y={py(2.485)} anchor="start" color={tone.total}>where it is heading</Mark></>; }}</FigurePlot>;
}

function InputUncertainty() {
  return <><FigurePlot x={48} y={34} w={334} h={132} xDomain={[-10, 10]} yDomain={[-6, 6]} xTicks={[[-10, '−10%'], [-5, '−5%'], [0, '0'], [5, '+5%'], [10, '+10%']]} yTicks={[[-2.5, '−2.5%'], [0, '0'], [2.5, '+2.5%']]} xLabel="Error in the effective permittivity" yLabel="Shift in resonance">{(px, py) => <><rect x={px(-5)} y={py(6)} width={px(5) - px(-5)} height={py(-6) - py(6)} fill={tone.fault} fillOpacity=".1" /><rect x={px(-10)} y={py(2.6)} width={px(10) - px(-10)} height={py(-2.4) - py(2.6)} fill={tone.total} fillOpacity=".14" /><Curve points={samples(e => 100 * ((1 + e / 100) ** -0.5 - 1), -10, 10)} px={px} py={py} tone={tone.sent} width={2.8} />{[-5, 5].map(e => <Dot key={e} x={px(e)} y={py(100 * ((1 + e / 100) ** -0.5 - 1))} />)}<Mark x={px(0.6)} y={py(4.4)} anchor="start">±5% in</Mark><Mark x={px(9.7)} y={py(0.6)} anchor="end">±2.5% out</Mark></>}</FigurePlot></>;
}

function TwoDrives() {
  return <>{[[52, 'port 1 alone', 0.72], [142, 'both ports together', 1.44]].map(([y, name, out]) => { const w = 170; return <g key={name}><Mark x={16} y={y - 12} anchor="start">{name}</Mark><rect x="60" y={y} width={w} height="20" fill={tone.sent} fillOpacity=".32" stroke={tone.sent} strokeWidth="1.8" /><rect x="60" y={y + 26} width={w * out} height="20" fill={out > 1 ? tone.fault : tone.back} fillOpacity=".35" stroke={out > 1 ? tone.fault : tone.back} strokeWidth="1.8" /><Mark x={52} y={y + 15} anchor="end">in</Mark><Mark x={52} y={y + 41} anchor="end">out</Mark><Mark x={60 + w + 8} y={y + 15} anchor="start">1 W</Mark><Mark x={60 + w * out + 8} y={y + 41} anchor="start">{show(out, 2, 'W')}</Mark>{out > 1 ? <Cross x={376} y={y + 36} /> : <Tick x={376} y={y + 36} />}</g>; })}<Guide d="M230 136V196" color={c.ink} width={2} /><Note x={200} y={220}>every S-parameter has size 0.6</Note></>;
}

export default {
  'how-a-number-earns-trust': [180, ScreenIsNotPart],
  'two-kinds-of-error': [188, TwoErrors],
  'network-analyser-measurements': [224, InsideAnalyser],
  'noise-floor-and-bandwidth': [206, NoiseFloor],
  'echoes-in-time': [226, EchoesInTime],
  'calibration-and-error-correction': [208, ThreeTerms],
  'three-standards': [196, ThreeStandards],
  'what-is-left': [218, WhatIsLeft],
  'antenna-ranges-and-pattern-tests': [194, RangeTypes],
  'swap-the-antenna': [206, SwapAntenna],
  'reflection-ripple': [152, ReflectionRipple],
  'noise-as-temperature': [168, NoiseTemperature],
  'receive-noise-and-feed-loss': [224, NoiseAtOnePlane],
  'what-a-solver-computes': [190, WhatGoesIn],
  'three-ways-to-divide': [192, ThreeFamilies],
  'cells-per-wavelength': [218, CellsPerWave],
  'meshes-grids-and-resolution': [180, StaggeredGrid],
  'cost-of-halving': [194, CostOfHalving],
  'sources-ports-and-boundaries': [178, PulseAndBand],
  'open-boundary': [192, OpenBoundary],
  'stop-too-early': [190, StopTooEarly],
  'two-questions': [194, TwoQuestions],
  'is-the-simulation-credible': [218, Settling],
  'input-uncertainty': [212, InputUncertainty],
  'two-drives': [228, TwoDrives],
};
